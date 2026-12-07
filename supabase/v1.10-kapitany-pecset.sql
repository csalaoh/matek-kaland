-- =====================================================================
-- Matek-kaland v1.10 – A Kapitány próbája (órai számonkérés az appban),
-- a Könyvtár órai pecsétje (a tanár adja az elmondás után)
-- Futtatás: Supabase → SQL Editor → New query → beillesztés → Run. Többször is lefuttatható.
-- Semmit nem töröl.
-- =====================================================================

-- 1) A KAPITÁNY PRÓBÁJA ----------------------------------------------------------
-- A tanár nyitja meg (pl. 45 percre); a diák egyszer kezdheti el, a kezdéstől 25 perce van.
-- A feladatokat a diák gépe generálja a szerver által adott seedből (frissítés után is ugyanazok),
-- a pontszámot a diák gépe számolja, a válaszok is ide kerülnek, így a tanár mindet látja és ellenőrizheti.
create table if not exists public.cap_tests(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  minutes int not null default 25 check (minutes between 5 and 90),
  opened_at timestamptz not null default now(),
  closes_at timestamptz not null,
  closed_at timestamptz
);
create index if not exists cap_tests_class_idx on public.cap_tests(class_id, opened_at desc);

create table if not exists public.cap_attempts(
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.cap_tests(id) on delete cascade,
  student_id uuid not null unique references public.students(id) on delete cascade,
  seed int not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  answers jsonb,
  score numeric,
  maxp int,
  late boolean not null default false
);

alter table public.cap_tests enable row level security;
alter table public.cap_attempts enable row level security;
revoke all on public.cap_tests, public.cap_attempts from anon, authenticated;

create or replace function public.mk_cap_open(p_class uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select t.id from public.cap_tests t
   where t.class_id = p_class and t.closed_at is null and now() >= t.opened_at and now() < t.closes_at
   order by t.opened_at desc limit 1
$$;

create or replace function public.mk_cap_state(p_class uuid, p_sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'open', public.mk_cap_open(p_class) is not null,
    'minutes', (select t.minutes from public.cap_tests t where t.id = public.mk_cap_open(p_class)),
    'me', (select jsonb_build_object('id', a.id, 'seed', a.seed, 'started_at', a.started_at, 'finished_at', a.finished_at,
                                     'score', a.score, 'max', a.maxp, 'minutes', t.minutes, 'answers', a.answers, 'now', now())
             from public.cap_attempts a join public.cap_tests t on t.id = a.test_id where a.student_id = p_sid))
$$;

-- DIÁK: kezdés (ha már elkezdte, ugyanazt adja vissza – frissítés után is folytatható)
create or replace function public.student_cap_start(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c uuid; tid uuid;
begin
  select class_id into c from public.students where id = sid;
  if not exists(select 1 from public.cap_attempts where student_id = sid) then
    tid := public.mk_cap_open(c);
    if tid is null then raise exception 'cap_closed'; end if;
    insert into public.cap_attempts(test_id, student_id, seed) values (tid, sid, floor(random() * 2000000000)::int)
    on conflict (student_id) do nothing;
  end if;
  return public.mk_cap_state(c, sid);
end $$;

-- DIÁK: beadás (egyszer; a 25 perc + 2 perc türelmi idő után beadott próba „késve” jelölést kap, a tanár dönt)
create or replace function public.student_cap_finish(p_token uuid, p_answers jsonb, p_score numeric, p_max int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c uuid;
begin
  select class_id into c from public.students where id = sid;
  if p_max is null or p_max < 1 or p_max > 60 then raise exception 'bad_max'; end if;
  update public.cap_attempts a
     set finished_at = now(), answers = p_answers, maxp = p_max,
         score = greatest(0, least(p_max, coalesce(p_score, 0))),
         late = now() > a.started_at + ((select t.minutes from public.cap_tests t where t.id = a.test_id) + 2) * interval '1 minute'
   where a.student_id = sid and a.finished_at is null;
  return public.mk_cap_state(c, sid);
end $$;

-- TANÁR: megnyitás (a korábbi nyitott próbát lezárja), lezárás, állapot, egy diák újrakezdése
create or replace function public.teacher_cap_state(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'test', (select jsonb_build_object('id', t.id, 'minutes', t.minutes, 'opened_at', t.opened_at, 'closes_at', t.closes_at,
                                       'closed_at', t.closed_at, 'open', (t.id = public.mk_cap_open(p_class)) is true)
               from public.cap_tests t where t.class_id = p_class order by t.opened_at desc limit 1),
    'now', now(),
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', st.id, 'nick', st.nick,
        'attempt', (select jsonb_build_object('started_at', a.started_at, 'finished_at', a.finished_at, 'score', a.score,
                                              'max', a.maxp, 'late', a.late, 'answers', a.answers, 'seed', a.seed)
                      from public.cap_attempts a where a.student_id = st.id)) order by lower(st.nick))
      from public.students st where st.class_id = p_class and st.active and st.in_stats), '[]'::jsonb));
end $$;

create or replace function public.teacher_cap_open(p_class uuid, p_minutes int default 25, p_window int default 45) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  update public.cap_tests set closed_at = now() where class_id = p_class and closed_at is null;
  insert into public.cap_tests(class_id, minutes, closes_at)
  values (p_class, greatest(5, least(90, coalesce(p_minutes, 25))), now() + greatest(5, least(600, coalesce(p_window, 45))) * interval '1 minute');
  return public.teacher_cap_state(p_class);
end $$;

create or replace function public.teacher_cap_close(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  update public.cap_tests set closed_at = now() where class_id = p_class and closed_at is null;
  return public.teacher_cap_state(p_class);
end $$;

create or replace function public.teacher_cap_reset(p_student uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  delete from public.cap_attempts where student_id = p_student;
  return true;
end $$;

-- 2) A KÖNYVTÁR ÓRAI PECSÉTJE --------------------------------------------------
-- A diák órán elmondja a fogalmat, a tanár pecsétel. A diák a fogalomlapon látja.
create table if not exists public.lib_stamps(
  student_id uuid not null references public.students(id) on delete cascade,
  concept text not null,
  stamped_at timestamptz not null default now(),
  primary key (student_id, concept)
);
alter table public.lib_stamps enable row level security;
revoke all on public.lib_stamps from anon, authenticated;

create or replace function public.teacher_lib_stamp(p_student uuid, p_concept text, p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  if p_on then
    insert into public.lib_stamps(student_id, concept) values (p_student, left(p_concept, 10)) on conflict do nothing;
  else
    delete from public.lib_stamps where student_id = p_student and concept = p_concept;
  end if;
  return true;
end $$;

create or replace function public.teacher_lib_stamps(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_object_agg(x.student_id, x.m) from (
    select l.student_id, jsonb_object_agg(l.concept, l.stamped_at) m
      from public.lib_stamps l join public.students st on st.id = l.student_id
     where st.class_id = p_class group by 1) x), '{}'::jsonb);
end $$;

-- 3) amit a diák a szinkron után visszakap: + Kapitány próbája, órai pecsétek
create or replace function public.mk_payload(sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'student', jsonb_build_object('id', st.id, 'nick', st.nick, 'class', k.name),
    'config', k.config,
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

-- 4) JOGOK ---------------------------------------------------------------------
revoke all on function public.mk_cap_open(uuid), public.mk_cap_state(uuid, uuid) from public, anon, authenticated;
revoke all on function public.student_cap_start(uuid), public.student_cap_finish(uuid, jsonb, numeric, int) from public;
grant execute on function public.student_cap_start(uuid), public.student_cap_finish(uuid, jsonb, numeric, int) to anon, authenticated;
revoke all on function public.teacher_cap_state(uuid), public.teacher_cap_open(uuid, int, int), public.teacher_cap_close(uuid),
  public.teacher_cap_reset(uuid), public.teacher_lib_stamp(uuid, text, boolean), public.teacher_lib_stamps(uuid) from public, anon;
grant execute on function public.teacher_cap_state(uuid), public.teacher_cap_open(uuid, int, int), public.teacher_cap_close(uuid),
  public.teacher_cap_reset(uuid), public.teacher_lib_stamp(uuid, text, boolean), public.teacher_lib_stamps(uuid) to authenticated;
