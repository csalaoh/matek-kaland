-- =====================================================================
-- Matek-kaland v1.9 – Közös Főgonosz (Krampusz), kuponok (lejárat, extra csere,
-- beváltás tanári jóváhagyással, nyomtatási sor), Osztálykassza, „gyanús jegy” javítás
-- Futtatás: Supabase → SQL Editor → New query → beillesztés → Run. Többször is lefuttatható.
-- Semmit nem töröl.
-- =====================================================================

-- 1) KÖZÖS FŐGONOSZ ------------------------------------------------------------
-- A sebzést a szerver számolja a feladatnaplóból (events): Gyakorlás, Aréna és Küszöbőr jó válaszai.
-- ★ 5, ★★ 10, ★★★ 15 sebzés; részben jó vagy 2 segítség után a fele. Diákonként naponta legfeljebb cap_day.
-- Pajzs: amíg a csatlakozott diákok shield_pct %-a nem vitt be legalább shield_hits jó választ,
-- a Főgonosz életereje nem mehet shield_floor (20%) alá.
create table if not exists public.class_bosses(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null,
  img text not null default '',
  hp int not null check (hp between 100 and 100000),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  cap_day int not null default 200,
  shield_pct int not null default 80,
  shield_hits int not null default 3,
  shield_floor numeric not null default 0.2,
  poll_id uuid references public.polls(id) on delete set null,
  reward_text text,
  created_at timestamptz not null default now()
);
create index if not exists class_bosses_class_idx on public.class_bosses(class_id, starts_at desc);

-- a táblánál kisorsolt diák jó megoldása (és bármilyen kézi sebzés a tanártól)
create table if not exists public.boss_bonus(
  id bigserial primary key,
  boss_id uuid not null references public.class_bosses(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  nick text,
  dmg int not null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.class_bosses enable row level security;
alter table public.boss_bonus enable row level security;
revoke all on public.class_bosses, public.boss_bonus from anon, authenticated;
grant select on public.class_bosses, public.boss_bonus to authenticated;
drop policy if exists class_bosses_own on public.class_bosses;
create policy class_bosses_own on public.class_bosses for select to authenticated using (public.owns_class(class_id));
drop policy if exists boss_bonus_own on public.boss_bonus;
create policy boss_bonus_own on public.boss_bonus for select to authenticated
  using (exists(select 1 from public.class_bosses b where b.id = boss_id and public.owns_class(b.class_id)));

-- a Főgonosz állapota; p_sid: a saját adatok (diáknak), p_teacher: diákonkénti lista (csak a tanárnak)
create or replace function public.mk_boss_state(p_boss uuid, p_sid uuid default null, p_teacher boolean default false) returns jsonb
language sql stable security definer set search_path = '' as $$
  with b as (select * from public.class_bosses where id = p_boss),
  stu as (select st.id, st.nick from public.students st, b where st.class_id = b.class_id and st.active and st.in_stats),
  ev as (
    select e.student_id, (e.ts at time zone 'Europe/Budapest')::date as d,
           sum((case e.level when 1 then 5 when 2 then 10 when 3 then 15 else 0 end)
               * (case e.status when 'correct' then 1 when 'partial' then .5 else 0 end)
               * (case when coalesce(e.hint,0) >= 2 then .5 else 1 end)) as dmg,
           count(*) filter (where e.status = 'correct') as hits
    from public.events e, b
    where e.student_id in (select id from stu)
      and e.ts >= b.starts_at and e.ts < b.ends_at
      and e.mode in ('practice','arena','gate')
    group by 1,2),
  per as (
    select s.id, s.nick,
           coalesce((select sum(least(b.cap_day, round(ev.dmg))) from ev, b where ev.student_id = s.id), 0)
             + coalesce((select sum(x.dmg) from public.boss_bonus x where x.boss_id = p_boss and x.student_id = s.id), 0) as dmg,
           coalesce((select sum(ev.hits) from ev where ev.student_id = s.id), 0)
             + coalesce((select count(*) from public.boss_bonus x where x.boss_id = p_boss and x.student_id = s.id), 0) as hits,
           coalesce((select least(b.cap_day, round(ev.dmg)) from ev, b where ev.student_id = s.id
                      and ev.d = (now() at time zone 'Europe/Budapest')::date), 0) as today
    from stu s),
  tot as (
    select coalesce(sum(per.dmg), 0)
             + coalesce((select sum(x.dmg) from public.boss_bonus x where x.boss_id = p_boss and x.student_id is null), 0) as dmg,
           count(*) as n,
           count(*) filter (where per.hits >= (select shield_hits from b)) as hitters
    from per),
  calc as (
    select b.*, tot.dmg, tot.n, tot.hitters,
           ceil(tot.n * b.shield_pct / 100.0)::int as need,
           tot.hitters >= ceil(tot.n * b.shield_pct / 100.0) as broken
    from b, tot),
  pw as (
    select o.label, count(v.*) as n from calc c
    join public.polls p on p.id = c.poll_id and p.phase = 'lezart'
    join public.poll_options o on o.poll_id = p.id and o.status = 'ok'
    left join public.poll_votes v on v.option_id = o.id and exists(select 1 from public.students s2 where s2.id = v.student_id and s2.in_stats)
    group by o.id, o.label order by 2 desc, o.id limit 1)
  select jsonb_build_object(
    'id', c.id, 'name', c.name, 'img', c.img, 'hp', c.hp,
    'left', case when c.broken then greatest(0, c.hp - c.dmg) else greatest(ceil(c.hp * c.shield_floor), c.hp - c.dmg) end,
    'dmg', c.dmg, 'starts_at', c.starts_at, 'ends_at', c.ends_at, 'now', now(),
    'active', now() >= c.starts_at and now() < c.ends_at,
    'cap_day', c.cap_day, 'shield_hits', c.shield_hits, 'shield_pct', c.shield_pct, 'floor', ceil(c.hp * c.shield_floor),
    'n', c.n, 'need', c.need, 'hitters', c.hitters, 'broken', c.broken,
    'poll_id', c.poll_id, 'poll_phase', (select p.phase from public.polls p where p.id = c.poll_id),
    'reward', coalesce(c.reward_text, (select pw.label from pw)),
    'board', coalesce((select jsonb_agg(jsonb_build_object('nick', x.nick, 'dmg', x.dmg, 'note', x.note, 'at', x.created_at) order by x.created_at desc)
                        from (select * from public.boss_bonus x where x.boss_id = c.id order by x.created_at desc limit 5) x), '[]'::jsonb),
    'me', (select jsonb_build_object('dmg', per.dmg, 'hits', per.hits, 'today', per.today) from per where per.id = p_sid),
    'students', case when p_teacher then (select jsonb_agg(jsonb_build_object('id', per.id, 'nick', per.nick, 'dmg', per.dmg, 'hits', per.hits, 'today', per.today) order by per.nick) from per) end
  ) from calc c
$$;

-- az osztály aktuális Főgonosza: ami épp tart, vagy ami legfeljebb 3 napja ért véget
create or replace function public.mk_boss_current(p_class uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select b.id from public.class_bosses b
   where b.class_id = p_class and b.starts_at <= now() and b.ends_at > now() - interval '3 days'
   order by b.starts_at desc limit 1
$$;

-- TANÁR: állapot (diákonkénti listával)
create or replace function public.teacher_boss_state(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare bid uuid;
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  bid := public.mk_boss_current(p_class);
  if bid is null then   -- ha nincs futó: a legközelebbi jövőbeli
    select id into bid from public.class_bosses where class_id = p_class and starts_at > now() order by starts_at limit 1;
  end if;
  if bid is null then return null; end if;
  return public.mk_boss_state(bid, null, true);
end $$;

-- TANÁR: új Főgonosz (szavazással a jutalomról)
create or replace function public.teacher_boss_create(p_class uuid, p_name text, p_img text, p_hp int,
  p_starts timestamptz, p_ends timestamptz, p_question text default null, p_options text[] default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare bid uuid; pid uuid;
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  if p_ends <= p_starts then raise exception 'bad_dates'; end if;
  if coalesce(array_length(p_options,1),0) > 0 then
    insert into public.polls(class_id, title, question, phase, votes_per, allow_propose)
    values (p_class, left('Jutalom: ' || p_name, 80), coalesce(p_question,''), 'javaslat', 1, true) returning id into pid;
    insert into public.poll_options(poll_id, label, status) select pid, left(btrim(x),40), 'ok' from unnest(p_options) x where btrim(x) <> '';
  end if;
  insert into public.class_bosses(class_id, name, img, hp, starts_at, ends_at, poll_id)
  values (p_class, left(p_name,80), left(coalesce(p_img,''),120), p_hp, p_starts, p_ends, pid) returning id into bid;
  return public.mk_boss_state(bid, null, true);
end $$;

-- TANÁR: életerő, vége, kézi jutalomszöveg módosítása
create or replace function public.teacher_boss_update(p_boss uuid, p_hp int default null, p_ends timestamptz default null, p_reward text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  select class_id into c from public.class_bosses where id = p_boss;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  update public.class_bosses set hp = coalesce(p_hp, hp), ends_at = coalesce(p_ends, ends_at),
         reward_text = case when p_reward is null then reward_text else nullif(btrim(p_reward),'') end
   where id = p_boss;
  return public.mk_boss_state(p_boss, null, true);
end $$;

-- TANÁR: sorsolás a táblához (egyenlő eséllyel; p_exclude: aki nincs bent vagy már passzolt)
create or replace function public.teacher_boss_draw(p_class uuid, p_exclude uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare pool jsonb; win jsonb;
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  select jsonb_agg(jsonb_build_object('id', st.id, 'nick', st.nick) order by st.nick) into pool
    from public.students st where st.class_id = p_class and st.active and st.in_stats and not (st.id = any(coalesce(p_exclude,'{}')));
  if pool is null then raise exception 'no_students'; end if;
  select p into win from jsonb_array_elements(pool) p order by random() limit 1;
  return win || jsonb_build_object('pool', pool);
end $$;

-- TANÁR: a táblánál megoldott feladat sebzése (p_student lehet üres: az egész osztályé)
create or replace function public.teacher_boss_board(p_boss uuid, p_student uuid, p_dmg int, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid; nk text;
begin
  select class_id into c from public.class_bosses where id = p_boss;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  if p_dmg < 1 or p_dmg > 500 then raise exception 'bad_dmg'; end if;
  select nick into nk from public.students where id = p_student and class_id = c;
  insert into public.boss_bonus(boss_id, student_id, nick, dmg, note) values (p_boss, case when nk is null then null else p_student end, nk, p_dmg, left(p_note,80));
  return public.mk_boss_state(p_boss, null, true);
end $$;

-- 2) KUPONOK -------------------------------------------------------------------
-- use_req_at: a diák az órán megnyomta a „Most használom” gombot → a tanárnál felugró ablak
-- use_denied_at: a tanár nem hagyta jóvá · print_state: nyomtatási sor (3D-s társ, hősmatrica)
-- converted_at: 3 sima kupont extra kuponra cserélt · from_cids: az extra kupon ezekből lett
alter table public.coupons add column if not exists use_req_at timestamptz;
alter table public.coupons add column if not exists use_denied_at timestamptz;
alter table public.coupons add column if not exists print_state text;
alter table public.coupons add column if not exists converted_at timestamptz;
alter table public.coupons add column if not exists from_cids text[];

create or replace function public.mk_coupon_live(c public.coupons) returns boolean
language sql stable set search_path = '' as $$
  select c.redeemed_at is null and c.converted_at is null
     and (coalesce(c.priv_id,'') in ('k8','k9') or c.created_at > now() - interval '21 days')
$$;

create or replace function public.student_coupon_use(p_token uuid, p_cid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c public.coupons;
begin
  select * into c from public.coupons where student_id = sid and cid = p_cid;
  if c.cid is null then raise exception 'not_synced'; end if;
  if not public.mk_coupon_live(c) then raise exception 'not_live'; end if;
  update public.coupons set use_req_at = now(), use_denied_at = null where student_id = sid and cid = p_cid;
  return public.mk_payload(sid);
end $$;

create or replace function public.student_coupon_cancel(p_token uuid, p_cid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  update public.coupons set use_req_at = null where student_id = sid and cid = p_cid and redeemed_at is null;
  return public.mk_payload(sid);
end $$;

-- TANÁR: a felugró ablakhoz – mit szeretnének most beváltani
create or replace function public.teacher_coupon_requests(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('student_id', c.student_id, 'nick', st.nick, 'cid', c.cid, 'name', c.name,
                     'code', c.code, 'is_test', c.is_test, 'priv_id', c.priv_id, 'req', c.use_req_at) order by c.use_req_at)
    from public.coupons c join public.students st on st.id = c.student_id
    where st.class_id = p_class and c.use_req_at is not null and c.redeemed_at is null and c.converted_at is null
      and c.use_req_at > now() - interval '3 hours'), '[]'::jsonb);
end $$;

create or replace function public.teacher_coupon_answer(p_student uuid, p_cid text, p_ok boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  if p_ok then update public.coupons set redeemed_at = now() where student_id = p_student and cid = p_cid and redeemed_at is null;
  else update public.coupons set use_req_at = null, use_denied_at = now() where student_id = p_student and cid = p_cid and redeemed_at is null; end if;
  return true;
end $$;

-- nyomtatási sor: sor → nyomtatas → kesz → átadva (= beváltva)
create or replace function public.teacher_coupon_print(p_student uuid, p_cid text, p_state text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  if p_state not in ('sor','nyomtatas','kesz','atadva') then raise exception 'bad_state'; end if;
  update public.coupons set print_state = p_state, redeemed_at = case when p_state = 'atadva' then coalesce(redeemed_at, now()) else redeemed_at end
   where student_id = p_student and cid = p_cid;
  return true;
end $$;

-- 3) OSZTÁLYKASSZA --------------------------------------------------------------
create table if not exists public.class_funds(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  descr text not null default '',
  goal int not null check (goal between 10 and 100000),
  max_pct int not null default 15,
  created_at timestamptz not null default now(),
  reached_at timestamptz,
  closed_at timestamptz
);
create table if not exists public.fund_gifts(
  id bigserial primary key,
  fund_id uuid not null references public.class_funds(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  ap int not null check (ap > 0),
  created_at timestamptz not null default now()
);
alter table public.class_funds enable row level security;
alter table public.fund_gifts enable row level security;
revoke all on public.class_funds, public.fund_gifts from anon, authenticated;
grant select on public.class_funds, public.fund_gifts to authenticated;
drop policy if exists class_funds_own on public.class_funds;
create policy class_funds_own on public.class_funds for select to authenticated using (public.owns_class(class_id));
drop policy if exists fund_gifts_own on public.fund_gifts;
create policy fund_gifts_own on public.fund_gifts for select to authenticated using (public.owns_student(student_id));

-- az osztály kasszája: a nyitott, vagy ami 14 napon belül lezárult
create or replace function public.mk_fund_state(p_class uuid, p_sid uuid default null, p_teacher boolean default false) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', f.id, 'title', f.title, 'descr', f.descr, 'goal', f.goal,
    'total', coalesce((select sum(g.ap) from public.fund_gifts g where g.fund_id = f.id), 0),
    'givers', (select count(distinct g.student_id) from public.fund_gifts g where g.fund_id = f.id),
    'cap', floor(f.goal * f.max_pct / 100.0)::int, 'max_pct', f.max_pct,
    'mine', coalesce((select sum(g.ap) from public.fund_gifts g where g.fund_id = f.id and g.student_id = p_sid), 0),
    'reached_at', f.reached_at, 'closed_at', f.closed_at,
    'list', case when p_teacher then (select jsonb_agg(jsonb_build_object('nick', st.nick, 'ap', x.ap) order by x.ap desc)
              from (select g.student_id, sum(g.ap) ap from public.fund_gifts g where g.fund_id = f.id group by 1) x
              join public.students st on st.id = x.student_id) end)
  from public.class_funds f
  where f.class_id = p_class and (f.closed_at is null or f.closed_at > now() - interval '14 days')
  order by (f.closed_at is null) desc, f.created_at desc limit 1
$$;

-- befizetés: legfeljebb a cél max_pct %-a diákonként, és legfeljebb a hiányzó összeg; vissza: a ténylegesen befizetett AP
create or replace function public.student_fund_give(p_token uuid, p_fund uuid, p_ap int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); f public.class_funds; mine int; tot int; cap int; n int;
begin
  select * into f from public.class_funds where id = p_fund and class_id = (select class_id from public.students where id = sid) for update;
  if f.id is null or f.closed_at is not null or f.reached_at is not null then raise exception 'closed'; end if;
  select coalesce(sum(ap),0) into mine from public.fund_gifts where fund_id = f.id and student_id = sid;
  select coalesce(sum(ap),0) into tot from public.fund_gifts where fund_id = f.id;
  cap := floor(f.goal * f.max_pct / 100.0)::int;
  n := least(coalesce(p_ap,0), cap - mine, f.goal - tot);
  if n <= 0 then raise exception 'cap'; end if;
  insert into public.fund_gifts(fund_id, student_id, ap) values (f.id, sid, n);
  if tot + n >= f.goal then update public.class_funds set reached_at = now() where id = f.id; end if;
  return jsonb_build_object('given', n, 'fund', public.mk_fund_state(f.class_id, sid));
end $$;

create or replace function public.teacher_fund_state(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return public.mk_fund_state(p_class, null, true);
end $$;

-- új cél (a korábbi nyitott cél lezárul)
create or replace function public.teacher_fund_create(p_class uuid, p_title text, p_descr text, p_goal int, p_max_pct int default 15) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  update public.class_funds set closed_at = now() where class_id = p_class and closed_at is null;
  insert into public.class_funds(class_id, title, descr, goal, max_pct)
  values (p_class, left(btrim(p_title),80), left(coalesce(p_descr,''),400), p_goal, greatest(1, least(100, coalesce(p_max_pct,15))));
  return public.mk_fund_state(p_class, null, true);
end $$;

-- lezárás (a közös jutalom megvolt, vagy a tanár visszavonja)
create or replace function public.teacher_fund_close(p_fund uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  select class_id into c from public.class_funds where id = p_fund;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  update public.class_funds set closed_at = coalesce(closed_at, now()) where id = p_fund;
  return public.mk_fund_state(c, null, true);
end $$;

-- 4) amit a diák a szinkron után visszakap: + Főgonosz, Osztálykassza, kupon-állapotok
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
    'fund', public.mk_fund_state(st.class_id, st.id)
  )
  from public.students st join public.classes k on k.id = st.class_id
  where st.id = sid
$$;

-- 5) SZINKRON: az extra kupon a három sima kuponból lesz (from) – azok „átváltva” állapotba kerülnek
create or replace function public.student_sync(p_token uuid, p_state jsonb default null, p_events jsonb default '[]'::jsonb,
                                              p_coupons jsonb default '[]'::jsonb, p_base bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); cur jsonb; old_xp int; new_xp int; ok boolean := true; old_at bigint;
begin
  if p_state is not null then
    select state into cur from public.students where id = sid for update;
    if cur is not null then
      old_xp := public.mk_total_xp(cur);
      new_xp := public.mk_total_xp(p_state);
      old_at := nullif(cur->>'_at','')::numeric::bigint;
      if new_xp < old_xp then
        ok := false;                                   -- XP sosem csökken: ez elavult vagy üres állapot
      elsif new_xp = old_xp and p_base is not null and old_at is distinct from p_base then
        ok := false;                                   -- azonos XP, de közben egy másik eszköz mentett: a régi lap nem írhat felül
      end if;
    end if;
    if ok then
      update public.students set state = p_state, state_at = now() where id = sid;
    else
      if not exists(select 1 from public.students_state_hist h
                    where h.student_id = sid and h.reason = 'rejected' and h.saved_at > now() - interval '10 minutes') then
        insert into public.students_state_hist(student_id, state, state_at, reason, total_xp)
        values (sid, p_state, now(), 'rejected', new_xp);
      end if;
      delete from public.students_state_hist where student_id = sid and reason = 'rejected' and saved_at < now() - interval '14 days';
    end if;
  end if;
  insert into public.events(student_id, ts, topic, mode, level, kind, status, err, hint, half, task, answer, eid)
  select sid, coalesce((e->>'ts')::timestamptz, now()), left(e->>'topic',20), left(e->>'mode',20), (e->>'level')::int,
         left(e->>'kind',10), left(e->>'status',20), left(e->>'err',80), (e->>'hint')::int, (e->>'half')::boolean,
         left(e->>'task',200), left(e->>'answer',200), left(e->>'eid',40)
  from jsonb_array_elements(coalesce(p_events,'[]'::jsonb)) e
  limit 500
  on conflict (student_id, eid) where eid is not null do nothing;
  insert into public.coupons(student_id, cid, priv_id, name, code, is_test, from_cids, print_state)
  select sid, left(c->>'cid',40), left(c->>'pid',40), left(c->>'name',120), left(c->>'code',10), coalesce((c->>'test')::boolean,false),
         case when jsonb_typeof(c->'from') = 'array' then array(select left(x,40) from jsonb_array_elements_text(c->'from') x limit 3) end,
         case when c->>'pid' in ('k8','k9') then 'sor' end
  from jsonb_array_elements(coalesce(p_coupons,'[]'::jsonb)) c
  on conflict do nothing;
  -- v1.9: az extra kupon forrásai (csak élő, be nem váltott kuponok)
  update public.coupons o set converted_at = now()
   where o.student_id = sid and o.redeemed_at is null and o.converted_at is null
     and exists(select 1 from public.coupons x where x.student_id = sid and x.from_cids is not null and o.cid = any(x.from_cids));
  return public.mk_payload(sid) || jsonb_build_object('state_rejected', not ok);
end $$;

-- 6) Tanári összesítő: a „gyanús jegy” számláló nem számolja bele egy másik (pl. közvetlenül előtte véget ért) próba válaszait;
--    a beváltásra váró kuponok közül kimaradnak a lejártak és az átváltottak
create or replace function public.teacher_class_stats(p_class uuid, p_since timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object(
        'id', st.id, 'nick', st.nick, 'active', st.active, 'in_stats', st.in_stats, 'last_seen', st.last_seen, 'locked', st.locked_until > now(),
        'clvl', st.state->'clvl', 'xp', st.state->'xp', 'gold', st.state->'gold', 'cls', st.state->'cls', 'prog', st.state->'prog', 'pets', st.state->'pets', 'pet_on', st.state->'petOn', 'lib', st.state->'lib', 'gear', st.state->'gear',
        'topic', st.state->'topic', 'level', st.state->'level', 'max', st.state->'max',
        'n', (select count(*) from public.events e where e.student_id = st.id and e.ts >= p_since),
        'ok', (select count(*) from public.events e where e.student_id = st.id and e.ts >= p_since and e.status = 'correct'),
        'days', (select count(distinct (e.ts at time zone 'Europe/Budapest')::date) from public.events e where e.student_id = st.id and e.ts >= p_since),
        'grades', coalesce((select jsonb_agg(jsonb_build_object('grade', t.grade, 'topic', t.topic, 'at', t.finished_at, 'id', t.id,
                              'boss', t.boss, 'started', t.started_at, 'hp', t.hp, 'repeat', t.repeat,
                              'log_n', case when jsonb_typeof(t.log) = 'array' then jsonb_array_length(t.log) else 0 end,
                              'log_dmg', (select coalesce(sum(case x->>'status' when 'correct' then a.d when 'partial' then round(a.d / 2.0) else 0 end), 0)
                                          from jsonb_array_elements(case when jsonb_typeof(t.log) = 'array' then t.log else '[]'::jsonb end) x
                                          cross join lateral (select case x->>'level' when '1' then 10 when '2' then 20 when '3' then 35 else 0 end as d) a),
                              'ev_n', (select count(*) from public.events e where e.student_id = st.id and e.mode = 'trial'
                                       and e.ts between t.started_at - interval '2 minutes' and t.finished_at + interval '2 minutes'
                                       and not exists (select 1 from public.trials t2 where t2.student_id = st.id and t2.id <> t.id
                                                       and e.ts between t2.started_at and t2.finished_at))
                            ) order by t.finished_at)
                            from public.trials t where t.student_id = st.id and t.won), '[]'::jsonb)
      ) order by st.nick_key) from public.students st where st.class_id = p_class), '[]'::jsonb),
    'errors', coalesce((select jsonb_agg(x) from (
        select e.topic, e.err, count(*) n, count(distinct e.student_id) students
        from public.events e join public.students st on st.id = e.student_id
        where st.class_id = p_class and st.in_stats and e.ts >= p_since and e.status in ('wrong','partial') and e.err is not null and e.err <> ''
        group by 1,2 order by 3 desc) x), '[]'::jsonb),
    'matrix', coalesce((select jsonb_agg(x) from (
        select e.student_id, e.topic, e.err, count(*) n
        from public.events e join public.students st on st.id = e.student_id
        where st.class_id = p_class and st.in_stats and e.ts >= p_since and e.status in ('wrong','partial') and e.err is not null and e.err <> ''
        group by 1,2,3) x), '[]'::jsonb),
    'levels', coalesce((select jsonb_agg(x) from (
        select e.topic, e.level, count(*) n, count(*) filter (where e.status = 'correct') ok
        from public.events e join public.students st on st.id = e.student_id
        where st.class_id = p_class and st.in_stats and e.ts >= p_since and e.mode = 'practice'
        group by 1,2 order by 1,2) x), '[]'::jsonb),
    'coupons', coalesce((select jsonb_agg(jsonb_build_object('student_id', c.student_id, 'nick', st.nick, 'cid', c.cid, 'name', c.name, 'code', c.code,
                          'is_test', c.is_test, 'created_at', c.created_at, 'priv_id', c.priv_id, 'print_state', c.print_state,
                          'use_req_at', c.use_req_at, 'extra', c.from_cids is not null) order by c.created_at)
        from public.coupons c join public.students st on st.id = c.student_id
        where st.class_id = p_class and st.in_stats and public.mk_coupon_live(c)), '[]'::jsonb)
  );
end $$;

-- 7) JOGOK ---------------------------------------------------------------------
revoke all on function public.mk_boss_state(uuid, uuid, boolean), public.mk_boss_current(uuid), public.mk_fund_state(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.student_coupon_use(uuid, text), public.student_coupon_cancel(uuid, text), public.student_fund_give(uuid, uuid, int) from public;
grant execute on function public.student_coupon_use(uuid, text), public.student_coupon_cancel(uuid, text), public.student_fund_give(uuid, uuid, int) to anon, authenticated;
revoke all on function public.teacher_boss_state(uuid), public.teacher_boss_create(uuid, text, text, int, timestamptz, timestamptz, text, text[]),
  public.teacher_boss_update(uuid, int, timestamptz, text), public.teacher_boss_draw(uuid, uuid[]), public.teacher_boss_board(uuid, uuid, int, text),
  public.teacher_coupon_requests(uuid), public.teacher_coupon_answer(uuid, text, boolean), public.teacher_coupon_print(uuid, text, text),
  public.teacher_fund_state(uuid), public.teacher_fund_create(uuid, text, text, int, int), public.teacher_fund_close(uuid) from public, anon;
grant execute on function public.teacher_boss_state(uuid), public.teacher_boss_create(uuid, text, text, int, timestamptz, timestamptz, text, text[]),
  public.teacher_boss_update(uuid, int, timestamptz, text), public.teacher_boss_draw(uuid, uuid[]), public.teacher_boss_board(uuid, uuid, int, text),
  public.teacher_coupon_requests(uuid), public.teacher_coupon_answer(uuid, text, boolean), public.teacher_coupon_print(uuid, text, text),
  public.teacher_fund_state(uuid), public.teacher_fund_create(uuid, text, text, int, int), public.teacher_fund_close(uuid) to authenticated;

-- 8) A MIKULÁS-HÉT FŐGONOSZA – minden osztálynak, ahol legalább 5 diák van (egyszer jön létre)
--    hétfő 0:00 – péntek 23:59, 3000 életerő; jutalomszavazás 4 induló lehetőséggel (Laci döntése, dec. 6.)
do $$
declare k record;
begin
  for k in select c.id, c.teacher_id from public.classes c
            where (select count(*) from public.students s where s.class_id = c.id and s.active and s.in_stats) >= 5
              and not exists(select 1 from public.class_bosses b where b.class_id = c.id and b.name like 'Krampusz%') loop
    insert into public.polls(class_id, title, question, phase, votes_per, allow_propose)
    values (k.id, 'Krampusz-jutalom',
      'Mi legyen az osztály jutalma, ha legyőzzük Krampuszt? Javasolhatsz is, a Mester jóváhagyja. Nem lehet olyan, ami a tanulást hátráltatja: az óra nem maradhat el, jegy nem törölhető és nem javítható.',
      'javaslat', 1, true);
    insert into public.poll_options(poll_id, label, status)
    select p.id, x, 'ok' from public.polls p, unnest(array['30 mp tánc a Mestertől','Osztálylakoma','Egész órás zene','Kahoot vagy Plickers az óra végén']) x
     where p.class_id = k.id and p.title = 'Krampusz-jutalom' and not exists(select 1 from public.poll_options o where o.poll_id = p.id);
    insert into public.class_bosses(class_id, name, img, hp, starts_at, ends_at, poll_id)
    values (k.id, 'Krampusz, az Algebraszörny', 'Szornyek/fogonosz-krampusz.webp', 3000,
            timestamp '2026-12-07 00:00' at time zone 'Europe/Budapest', timestamp '2026-12-12 00:00' at time zone 'Europe/Budapest',
            (select p.id from public.polls p where p.class_id = k.id and p.title = 'Krampusz-jutalom' order by p.created_at desc limit 1));
  end loop;
end $$;

-- 9) AZ ELSŐ OSZTÁLYKASSZA-CÉL (Laci döntése, dec. 6.) – csak ha még nincs nyitott cél
insert into public.class_funds(class_id, title, descr, goal, max_pct)
select c.id, 'A Mester titkos órája',
  'Egy egész matekóra tananyag nélkül: matekos trükkök, rejtélyek és fejtörők, amiket máshol nem láttok. Ha összegyűlik az AP, a Mester bejelenti a napot.',
  400, 15
from public.classes c
where (select count(*) from public.students s where s.class_id = c.id and s.active and s.in_stats) >= 5
  and not exists(select 1 from public.class_funds f where f.class_id = c.id);

select 'v1.9 kész' as allapot,
  (select count(*) from public.class_bosses) as fogonoszok,
  (select count(*) from public.class_funds) as kasszak;
