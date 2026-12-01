-- Matek-kaland v1.7.3 – MENTÉSVÉDELEM + szerveroldali ellenőrzések (2026-12-01)
-- Háttér: Lius_#PUFFAN mentését egy régi / üres állapot felülírta (113 feladat, mégis 1. szint, 139 XP).
-- Ez a fájl a szerveren zárja el a hibát, a kliens verziójától függetlenül (a régi, gyorsítótárból futó appokra is hat):
--   1) mentési előzmény: minden felülírás előtt eltesszük a régi állapotot (diákonként legfeljebb félóránként egyet), 60 napig
--   2) az össz-XP sosem csökkenhet: ha egy eszköz kevesebb XP-s állapotot küld, a szerver elutasítja és visszaküldi a jót
--   3) elavult eszköz (régi lap, másik telefon) azonos XP mellett sem írhatja felül a frissebb mentést (p_base ellenőrzés)
-- Futtatás: Supabase → SQL Editor → az egészet egyben. Többször is lefuttatható.

-- 1) ÖSSZ-XP egy mentésből (a szintlépéskor levont XP-t visszaszámolja; ugyanaz a képlet, mint az appban: xpNeedAt)
create or replace function public.mk_total_xp(s jsonb) returns int
language plpgsql immutable set search_path = '' as $$
declare lv int; t int; l int;
begin
  if s is null then return 0; end if;
  lv := greatest(1, coalesce((s->>'clvl')::numeric::int, 1));
  t := coalesce((s->>'xp')::numeric::int, 0);
  for l in 1 .. lv - 1 loop
    t := t + case when l = 1 then 200 when l = 2 then 300 when l = 3 then 400 else least(1000, 600 + 50 * (l - 4)) end;
  end loop;
  return t;
end $$;

-- 2) MENTÉSI ELŐZMÉNY
create table if not exists public.students_state_hist(
  id bigserial primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  state jsonb not null,
  state_at timestamptz,
  saved_at timestamptz not null default now(),
  reason text not null default 'auto',          -- auto | rejected (az elutasított, hibás küldés – nyomozáshoz)
  total_xp int
);
create index if not exists students_state_hist_idx on public.students_state_hist(student_id, saved_at desc);
alter table public.students_state_hist enable row level security;
drop policy if exists state_hist_own on public.students_state_hist;
create policy state_hist_own on public.students_state_hist for select to authenticated using (public.owns_student(student_id));
revoke all on public.students_state_hist from anon;
grant select on public.students_state_hist to authenticated;

-- minden felülírás előtt (a tanári SQL-javítások előtt is) eltesszük a régit – diákonként legfeljebb félóránként egyet
create or replace function public.mk_state_backup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.state is not null and new.state is distinct from old.state
     and not exists(select 1 from public.students_state_hist h
                    where h.student_id = old.id and h.reason = 'auto' and h.saved_at > now() - interval '30 minutes') then
    insert into public.students_state_hist(student_id, state, state_at, total_xp)
    values (old.id, old.state, old.state_at, public.mk_total_xp(old.state));
    delete from public.students_state_hist where student_id = old.id and saved_at < now() - interval '60 days';
  end if;
  return new;
end $$;
drop trigger if exists students_state_backup on public.students;
create trigger students_state_backup before update of state on public.students
  for each row execute function public.mk_state_backup();

-- a mai állapotot azonnal elmentjük kiindulópontnak
insert into public.students_state_hist(student_id, state, state_at, reason, total_xp)
select st.id, st.state, st.state_at, 'start', public.mk_total_xp(st.state)
from public.students st
where st.state is not null
  and not exists(select 1 from public.students_state_hist h where h.student_id = st.id and h.reason = 'start');

-- 3a) ESEMÉNY-AZONOSÍTÓ: ha egy szinkron lefutott, de a válasz nem ért vissza, az újraküldött események ne duplázódjanak
alter table public.events add column if not exists eid text;
create unique index if not exists events_eid_uq on public.events(student_id, eid) where eid is not null;

-- 3) VÉDETT SZINKRON (új, nem kötelező paraméter: p_base = az utoljára látott szerver-mentés _at értéke)
drop function if exists public.student_sync(uuid, jsonb, jsonb, jsonb);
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
      -- nyomozáshoz eltesszük az elutasított küldést is (diákonként legfeljebb 10 percenként egyet)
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
  insert into public.coupons(student_id, cid, priv_id, name, code, is_test)
  select sid, left(c->>'cid',40), left(c->>'pid',40), left(c->>'name',120), left(c->>'code',10), coalesce((c->>'test')::boolean,false)
  from jsonb_array_elements(coalesce(p_coupons,'[]'::jsonb)) c
  on conflict do nothing;
  return public.mk_payload(sid) || jsonb_build_object('state_rejected', not ok);
end $$;

revoke execute on function public.student_sync(uuid, jsonb, jsonb, jsonb, bigint) from public;
grant execute on function public.student_sync(uuid, jsonb, jsonb, jsonb, bigint) to anon, authenticated;
revoke execute on function public.mk_total_xp(jsonb), public.mk_state_backup() from public, anon, authenticated;

-- 4) PRÓBA: a jegyet a szerver is ellenőrzi
-- A győzelmet eddig a telefon jelentette, a szerver elfogadta. Mostantól csak akkor ad jegyet, ha a próbanapló szerint
-- a megengedett fokozatú (4-es: ★★ vagy ★★★, 5-ös: csak ★★★) jó/részben jó válaszok sebzése legalább az ellenfél életereje.
-- (A játék ugyanígy számol: ★★ = 20, ★★★ = 35 sebzés, részben jó válasz a fele; a Próbán nincs kritikus találat.)
-- A rendes játékmenet mindig átmegy rajta; a konzolból „hamisított” győzelem nem. A gyorsaság- és naplóeltérés-jelzés a tanári felületen marad.
create or replace function public.trial_end(p_token uuid, p_trial uuid, p_won boolean, p_log jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); tr public.trials; dmg int := 0; req int; ok boolean;
begin
  select * into tr from public.trials t where t.id = p_trial and t.student_id = sid and t.finished_at is null for update;
  if tr.id is null then return public.mk_payload(sid); end if;
  req := case tr.boss when 't5' then 3 else 2 end;
  select coalesce(sum(case x->>'status'
           when 'correct' then a.d
           when 'partial' then round(a.d / 2.0)
           else 0 end), 0)::int into dmg
  from jsonb_array_elements(case when jsonb_typeof(p_log) = 'array' then p_log else '[]'::jsonb end) x
  cross join lateral (select case (x->>'level') when '2' then 20 when '3' then 35 else 0 end as d) a
  where coalesce((x->>'level')::numeric::int, 0) >= req;
  ok := coalesce(p_won, false) and dmg >= coalesce(tr.hp, case tr.boss when 't5' then 280 else 140 end);
  update public.trials t set finished_at = now(), won = ok,
         grade = case when ok then (case t.boss when 't5' then 5 else 4 end) end,
         repeat = ok and exists(select 1 from public.trials o where o.student_id = sid and o.topic = t.topic and o.won and not o.repeat
                                    and o.id <> t.id and o.grade >= (case t.boss when 't5' then 5 else 4 end)),
         log = p_log
   where t.id = tr.id;
  return public.mk_payload(sid);
end $$;

-- 5) A tanári napi-láda függvények csak bejelentkezett tanárnak (belül eddig is ellenőrizték, ez csak szigorítás)
revoke execute on function public.teacher_day_state(uuid), public.teacher_day_draw(uuid, uuid[]),
  public.teacher_day_open(uuid, text, text, text), public.teacher_day_reset(uuid) from anon, public;

notify pgrst, 'reload schema';

-- =====================================================================================
-- HASZNÁLAT (csak kézzel, az SQL Editorban – nem kell lefuttatni a fenti résszel együtt)
-- =====================================================================================
-- A) Egy diák mentési előzménye:
--   select h.id, to_char(h.saved_at at time zone 'Europe/Budapest','MM.DD HH24:MI') as mikor, h.reason,
--          h.state->>'clvl' as szint, h.state->>'xp' as xp, h.state->>'gold' as arany, h.total_xp
--   from public.students_state_hist h join public.students st on st.id = h.student_id
--   where st.nick = 'BECENÉV' order by h.saved_at desc;
--
-- B) Visszaállítás egy előzménysorból (előtte a diák zárja be a játékot!). A friss _at miatt minden eszköze ezt tölti be:
--   update public.students st
--   set state = jsonb_set(h.state, '{_at}', to_jsonb((extract(epoch from now()) * 1000)::bigint)), state_at = now()
--   from public.students_state_hist h
--   where h.id = ELŐZMÉNY_ID and st.id = h.student_id;
