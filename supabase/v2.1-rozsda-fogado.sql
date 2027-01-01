-- =====================================================================
-- Matek-kaland v2.1 – Rozsdátlanító, Csorba Kupa + Hirdetőfal, egyéni bepótlás, tanári jelzések,
-- a Kapitány próbája 1–8 feladattal
-- Futtatás: Supabase → SQL Editor → New query → az egész fájl → Run. A FÁJLOK FELTÖLTÉSE ELŐTT!
-- Többször is lefuttatható, adatot nem töröl. A régi (v2.0) app is működik tovább vele.
-- A napi időkorlát, a matekórák ideje és az éjszakai csend az osztály beállításai közt van (classes.config), ahhoz nem kell SQL.
-- =====================================================================

-- 1) EGYÉNI BEPÓTLÁS: melyik lezárt sziget van nyitva ennek az egy diáknak, pl. {"2": true}
--    XP és arany jár, jegy nem: a trial_start a lezárt sziget altémáit továbbra is visszautasítja.
alter table public.students add column if not exists catchup jsonb not null default '{}'::jsonb;
grant select (catchup) on public.students to authenticated;

create or replace function public.teacher_catchup(p_student uuid, p_island text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  if p_island !~ '^[0-9]{1,2}$' then raise exception 'bad_island'; end if;
  update public.students
     set catchup = case when p_on then catchup || jsonb_build_object(p_island, true) else catchup - p_island end
   where id = p_student returning catchup into r;
  return r;
end $$;

-- 2) KAPITÁNY PRÓBÁJA: a feladatok száma (1–8) a megnyitásnál választható
alter table public.cap_tests add column if not exists tasks int not null default 8;
do $$ begin
  if not exists(select 1 from pg_constraint where conname = 'cap_tests_tasks_chk') then
    alter table public.cap_tests add constraint cap_tests_tasks_chk check (tasks between 1 and 8);
  end if;
end $$;

create or replace function public.mk_cap_state(p_class uuid, p_sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'open', public.mk_cap_open(p_class) is not null,
    'minutes', (select t.minutes from public.cap_tests t where t.id = public.mk_cap_open(p_class)),
    'tasks', (select t.tasks from public.cap_tests t where t.id = public.mk_cap_open(p_class)),
    'me', (select jsonb_build_object('id', a.id, 'seed', a.seed, 'started_at', a.started_at, 'finished_at', a.finished_at,
                                     'score', a.score, 'max', a.maxp, 'minutes', t.minutes, 'tasks', t.tasks, 'answers', a.answers, 'now', now())
             from public.cap_attempts a join public.cap_tests t on t.id = a.test_id where a.student_id = p_sid))
$$;

create or replace function public.teacher_cap_state(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'test', (select jsonb_build_object('id', t.id, 'minutes', t.minutes, 'tasks', t.tasks, 'opened_at', t.opened_at, 'closes_at', t.closes_at,
                                       'closed_at', t.closed_at, 'open', (t.id = public.mk_cap_open(p_class)) is true)
               from public.cap_tests t where t.class_id = p_class order by t.opened_at desc limit 1),
    'now', now(),
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', st.id, 'nick', st.nick,
        'attempt', (select jsonb_build_object('started_at', a.started_at, 'finished_at', a.finished_at, 'score', a.score,
                                              'max', a.maxp, 'late', a.late, 'answers', a.answers, 'seed', a.seed)
                      from public.cap_attempts a where a.student_id = st.id)) order by lower(st.nick))
      from public.students st where st.class_id = p_class and st.active and st.in_stats), '[]'::jsonb));
end $$;

-- a régi, háromparaméteres változat helyett (a régi tanári felület hívása is ezt találja meg)
drop function if exists public.teacher_cap_open(uuid, int, int);
create or replace function public.teacher_cap_open(p_class uuid, p_minutes int default 25, p_window int default 45, p_tasks int default 8) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  update public.cap_tests set closed_at = now() where class_id = p_class and closed_at is null;
  insert into public.cap_tests(class_id, minutes, tasks, closes_at)
  values (p_class, greatest(5, least(90, coalesce(p_minutes, 25))), greatest(1, least(8, coalesce(p_tasks, 8))),
          now() + greatest(5, least(600, coalesce(p_window, 45))) * interval '1 minute');
  return public.teacher_cap_state(p_class);
end $$;

-- 3) HIRDETŐFAL: a Mester hírei, dolgozat-időpontok, a diákok hírei (tanári jóváhagyással)
create table if not exists public.class_news(
  id bigserial primary key,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid references public.students(id) on delete cascade,      -- csak a diákhírnél
  kind text not null check (kind in ('mester', 'dolgozat', 'diak')),
  body text not null check (char_length(body) between 1 and 400),
  day date,                                                             -- dolgozat: mikor lesz
  until date,                                                           -- a Mester híre: meddig látszik (üres = két hét)
  status text not null default 'ok' check (status in ('pending', 'ok', 'no')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists class_news_idx on public.class_news(class_id, created_at desc);
alter table public.class_news enable row level security;
revoke all on public.class_news from anon, authenticated;

create or replace function public.mk_week_start() returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('week', now() at time zone 'Europe/Budapest') at time zone 'Europe/Budapest'
$$;

-- a fal: név szerint csak pozitív hír van rajta
create or replace function public.mk_board(p_class uuid, p_sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with ev as (
    select e.student_id, e.ts, e.status, e.mode
      from public.events e join public.students st on st.id = e.student_id
     where st.class_id = p_class and st.active and st.in_stats
       and e.ts >= public.mk_week_start() - interval '14 days'
       and e.mode in ('practice', 'arena', 'gate', 'trial', 'rozsda')
  ), per as (
    select student_id,
           count(*) filter (where ts >= public.mk_week_start()) as n1,
           avg((status = 'correct')::int) filter (where ts >= public.mk_week_start()) as p1,
           count(*) filter (where ts < public.mk_week_start()) as n0,
           avg((status = 'correct')::int) filter (where ts < public.mk_week_start()) as p0
      from ev group by student_id
  )
  select jsonb_build_object(
    'news', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'body', w.body) order by w.created_at desc)
        from (select * from public.class_news n where n.class_id = p_class and n.kind = 'mester'
                 and public.mk_today() <= coalesce(n.until, (n.created_at at time zone 'Europe/Budapest')::date + 14)
               order by n.created_at desc limit 5) w), '[]'::jsonb),
    'tests', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'body', n.body, 'day', n.day) order by n.day)
        from public.class_news n where n.class_id = p_class and n.kind = 'dolgozat' and n.day >= public.mk_today()), '[]'::jsonb),
    'kids', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'body', w.body, 'nick', w.nick) order by w.created_at desc)
        from (select n.id, n.body, n.created_at, st.nick from public.class_news n join public.students st on st.id = n.student_id
               where n.class_id = p_class and n.kind = 'diak' and n.status = 'ok' and st.active and n.reviewed_at > now() - interval '10 days'
               order by n.created_at desc limit 6) w), '[]'::jsonb),
    'week', (select jsonb_build_object('heroes', count(distinct student_id), 'tasks', count(*),
                                       'pct', round(100 * avg((status = 'correct')::int)))
               from ev where ts >= public.mk_week_start()),
    -- lendületben: ezen a héten pontosabb, mint az előző kettőben; több jelölt közül naponta más
    'up', (select st.nick from per join public.students st on st.id = per.student_id
            where per.n1 >= 15 and per.n0 >= 15 and per.p1 >= per.p0 + 0.08
            order by md5(per.student_id::text || public.mk_today()::text) limit 1),
    'mine', (select jsonb_build_object('week', count(*) filter (where n.created_at >= public.mk_week_start()),
                                       'pending', count(*) filter (where n.status = 'pending'))
               from public.class_news n where n.student_id = p_sid and n.kind = 'diak'))
$$;

-- 4) CSORBA KUPA: ki pihen bent. Időpont nem megy ki, csak a sorrend – nem látszik, ki mióta nem gyakorolt.
create or replace function public.student_inn(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c uuid;
begin
  select class_id into c from public.students where id = sid;
  return jsonb_build_object(
    'heroes', coalesce((select jsonb_agg(jsonb_build_object('nick', x.nick, 'clvl', x.clvl, 'cls', x.cls, 'g', x.g) order by x.goal desc, x.last desc)
      from (select st.nick, greatest(1, public.mk_jnum(st.state, 'clvl')::int) as clvl, st.state->>'cls' as cls, coalesce(st.state->>'gender', 'f') as g,
                   e.last, e.days >= 3 as goal
              from public.students st
              join lateral (select max(ev.ts) as last,
                                   count(distinct (ev.ts at time zone 'Europe/Budapest')::date) filter (where ev.ts >= public.mk_week_start()) as days
                              from public.events ev where ev.student_id = st.id and ev.ts > now() - interval '14 days') e on e.last is not null
             where st.class_id = c and st.id <> sid and st.active and st.in_stats and st.state->>'cls' in ('harcos', 'magus', 'gyogyito')
               and e.last < now() - interval '5 minutes'
             order by goal desc, e.last desc limit 20) x), '[]'::jsonb),
    'board', public.mk_board(c, sid));
end $$;

create or replace function public.student_news_add(p_token uuid, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c uuid; b text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g'));
begin
  if char_length(b) < 5 then raise exception 'news_short'; end if;
  if char_length(b) > 160 then raise exception 'news_long'; end if;
  select class_id into c from public.students where id = sid for update;      -- két gyors kattintás se léphesse át a korlátot
  if (select count(*) from public.class_news n where n.student_id = sid and n.kind = 'diak' and n.created_at >= public.mk_week_start()) >= 3 then
    raise exception 'news_limit'; end if;
  insert into public.class_news(class_id, student_id, kind, body, status) values (c, sid, 'diak', b, 'pending');
  return public.mk_board(c, sid);
end $$;

create or replace function public.teacher_news_list(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return jsonb_build_object('board', public.mk_board(p_class, null),
    'items', coalesce((select jsonb_agg(to_jsonb(w) order by w.created_at desc) from
      (select n.id, n.kind, n.body, n.day, n.until, n.status, n.created_at, st.nick
         from public.class_news n left join public.students st on st.id = n.student_id
        where n.class_id = p_class order by (n.status = 'pending') desc, n.created_at desc limit 200) w), '[]'::jsonb));
end $$;

create or replace function public.teacher_news_add(p_class uuid, p_kind text, p_body text, p_day date default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b text := btrim(coalesce(p_body, ''));
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  if p_kind not in ('mester', 'dolgozat') then raise exception 'bad_kind'; end if;
  if char_length(b) < 1 or char_length(b) > 400 then raise exception 'bad_body'; end if;
  if p_kind = 'dolgozat' and p_day is null then raise exception 'bad_day'; end if;
  insert into public.class_news(class_id, kind, body, day, until)
  values (p_class, p_kind, b, case when p_kind = 'dolgozat' then p_day end, case when p_kind = 'mester' then p_day end);
  return public.teacher_news_list(p_class);
end $$;

create or replace function public.teacher_news_review(p_id bigint, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  select class_id into c from public.class_news where id = p_id;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  update public.class_news set status = case when p_ok then 'ok' else 'no' end, reviewed_at = now() where id = p_id and kind = 'diak';
  return public.teacher_news_list(c);
end $$;

create or replace function public.teacher_news_del(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  select class_id into c from public.class_news where id = p_id;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  delete from public.class_news where id = p_id;
  return public.teacher_news_list(c);
end $$;

-- 5) ROZSDÁTLANÍTÓ: mit gyakorolt már a diák, és mennyire ment – típusonként és fokozatonként az utolsó 40 válasz
create or replace function public.student_rust(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('tp', y.topic, 'kind', y.kind, 'level', y.level, 'n', y.n, 'ok', y.ok)) from (
    select x.topic, x.kind, x.level, count(*) as n, count(*) filter (where x.status = 'correct') as ok
      from (select e.topic, coalesce(e.kind, '') as kind, e.level, e.status,
                   row_number() over (partition by e.topic, coalesce(e.kind, ''), e.level order by e.ts desc) as rn
              from public.events e
             where e.student_id = sid and e.level between 1 and 3 and e.topic is distinct from 'lib'
               and e.mode in ('practice', 'arena', 'gate', 'trial', 'rozsda')) x
     where x.rn <= 40 group by 1, 2, 3) y), '[]'::jsonb);
end $$;

-- 6) TANÁRI JELZÉS: ki van legalább két hete az 1–2. szinten, ki nem gyakorolt egy hete
--    (a tanítási szünet nem számít bele: a szünet utolsó napjától mérünk)
create or replace function public.teacher_signals(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare br timestamptz := (select max(d) from (values ('2027-01-04'::date), ('2027-04-05'::date)) v(d) where v.d <= public.mk_today())::timestamp at time zone 'Europe/Budapest';
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'nick', x.nick, 'clvl', x.clvl, 'low', x.low, 'idle', x.idle, 'last', x.last) order by lower(x.nick))
    from (select st.id, st.nick, greatest(1, public.mk_jnum(st.state, 'clvl')::int) as clvl, e.last,
                 public.mk_jnum(st.state, 'clvl') <= 2 and greatest(st.created_at, br) <= now() - interval '14 days' as low,
                 greatest(coalesce(e.last, st.created_at), br) <= now() - interval '7 days' as idle
            from public.students st
            left join lateral (select max(ev.ts) as last from public.events ev where ev.student_id = st.id
                                  and ev.mode in ('practice', 'arena', 'gate', 'trial', 'rozsda')) e on true
           where st.class_id = p_class and st.active and st.in_stats) x
   where x.low or x.idle), '[]'::jsonb);
end $$;

-- 7) amit a diák a szinkron után visszakap: + bepótlás
create or replace function public.mk_payload(sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'student', jsonb_build_object('id', st.id, 'nick', st.nick, 'class', k.name),
    'config', k.config,
    'catchup', st.catchup,
    'state', st.state,
    'state_at', st.state_at,
    'coupons', coalesce((select jsonb_agg(jsonb_build_object('cid', c.cid, 'redeemed_at', c.redeemed_at, 'use_req_at', c.use_req_at,
                                 'use_denied_at', c.use_denied_at, 'print_state', c.print_state, 'converted_at', c.converted_at))
                          from public.coupons c where c.student_id = st.id), '[]'::jsonb),
    'tries', coalesce((select jsonb_object_agg(x.topic || ':' || x.boss, x.n)
                        from (select t.topic, t.boss, count(*) n from public.trials t
                              where t.student_id = st.id
                                and ((t.boss = 't4' and t.day = public.mk_today())
                                  or (t.boss = 't5' and t.day >= date_trunc('week', public.mk_today())::date))
                              group by 1,2) x), '{}'::jsonb),
    'grades', coalesce((select jsonb_agg(jsonb_build_object('grade', t.grade, 'topic', t.topic, 'boss', t.boss, 'at', t.finished_at) order by t.finished_at)
                         from public.trials t where t.student_id = st.id and t.won and not t.repeat), '[]'::jsonb),
    'uniques', coalesce((select jsonb_agg(jsonb_build_object('item', u.item, 'mine', u.student_id = st.id))
                         from public.uniques u where u.class_id = st.class_id), '[]'::jsonb),
    'boss', (select public.mk_boss_state(b, st.id) from public.mk_boss_current(st.class_id) b where b is not null),
    'fund', public.mk_fund_state(st.class_id, st.id),
    'cap', public.mk_cap_state(st.class_id, st.id),
    'stamps', coalesce((select jsonb_object_agg(l.concept, l.stamped_at) from public.lib_stamps l where l.student_id = st.id), '{}'::jsonb)
  )
  from public.students st join public.classes k on k.id = st.class_id
  where st.id = sid
$$;

-- 8) JOGOK ---------------------------------------------------------------------
revoke all on function public.mk_cap_state(uuid, uuid), public.mk_payload(uuid), public.mk_week_start(), public.mk_board(uuid, uuid) from public, anon, authenticated;
revoke all on function public.student_inn(uuid), public.student_news_add(uuid, text), public.student_rust(uuid) from public;
grant execute on function public.student_inn(uuid), public.student_news_add(uuid, text), public.student_rust(uuid) to anon, authenticated;
revoke all on function public.teacher_catchup(uuid, text, boolean), public.teacher_cap_state(uuid), public.teacher_cap_open(uuid, int, int, int),
  public.teacher_news_list(uuid), public.teacher_news_add(uuid, text, text, date), public.teacher_news_review(bigint, boolean),
  public.teacher_news_del(bigint), public.teacher_signals(uuid) from public, anon;
grant execute on function public.teacher_catchup(uuid, text, boolean), public.teacher_cap_state(uuid), public.teacher_cap_open(uuid, int, int, int),
  public.teacher_news_list(uuid), public.teacher_news_add(uuid, text, text, date), public.teacher_news_review(bigint, boolean),
  public.teacher_news_del(bigint), public.teacher_signals(uuid) to authenticated;

notify pgrst, 'reload schema';

-- Ellenőrzés: 7 sornak kell megjelennie
select proname as uj_fuggveny from pg_proc where proname in ('student_inn','student_news_add','student_rust','teacher_catchup','teacher_news_list','teacher_signals','mk_board') order by 1;
