-- Matek-kaland v1.10.5 – TÉLI ÁLOM (befagyasztás) + lezárt sziget (Laci döntése, 2026. dec. 17.)
-- A tanár a tanári felületen (Kezelés → Téli álom) kapcsolja: classes.config.freeze = {"on": true, "since": ...}.
-- Befagyasztva a szerver – a kliens verziójától függetlenül, a gyorsítótárból futó régi appokra is –
--   1) nem fogad el olyan mentést, amelyben nő az XP, az arany, az AP, a kuponok, a gyógyitalok vagy a legyőzött ellenfelek száma
--      (a már kiérdemelt, de még ki nem választott társat a szünetben is kiválaszthatja);
--      ilyenkor a szerveren lévő mentést küldi vissza (új _at időbélyeggel, hogy a régi app is betöltse);
--   2) nem rögzít feladat-eseményt és új kupont;
--   3) nem indít Próbát (jegyet).
-- A Tanuló tesztfiókra (Laci) nem vonatkozik.
-- Lezárt sziget: classes.config.islands."2" = "archive" → az Alkimista-sziget altémáiból (betus, zk) nem indul Próba.
-- Futtatás: Supabase → SQL Editor → az egész fájl. Többször is futtatható. Semmit nem töröl.

-- 1) Be van-e fagyasztva a diák osztálya? (a tesztfiók sosem)
create or replace function public.mk_frozen(p_sid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((k.config->'freeze'->>'on')::boolean, false) and st.nick <> 'Tanuló'
  from public.students st join public.classes k on k.id = st.class_id
  where st.id = p_sid
$$;

-- egy mentés számszerű mezője / tömbjének hossza (hibás adatnál 0)
create or replace function public.mk_jnum(s jsonb, k text) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(s->k) = 'number' then (s->>k)::numeric else 0 end
$$;
create or replace function public.mk_jlen(s jsonb, k text) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(s->k) = 'array' then jsonb_array_length(s->k) else 0 end
$$;

-- nőtt-e valami „szerzett” érték a régi mentéshez képest?
create or replace function public.mk_gained(o jsonb, n jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select public.mk_total_xp(n) > public.mk_total_xp(o)
      or public.mk_jnum(n,'gold') > public.mk_jnum(o,'gold')
      or public.mk_jnum(n,'ap') > public.mk_jnum(o,'ap')
      or public.mk_jnum(n,'potions') > public.mk_jnum(o,'potions')
      or public.mk_jlen(n,'coupons') > public.mk_jlen(o,'coupons')
      or public.mk_jlen(n,'beaten') > public.mk_jlen(o,'beaten')
$$;

-- 2) SZINKRON (a v1.9-es változat + befagyasztás)
create or replace function public.student_sync(p_token uuid, p_state jsonb default null, p_events jsonb default '[]'::jsonb,
                                              p_coupons jsonb default '[]'::jsonb, p_base bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); cur jsonb; old_xp int; new_xp int; ok boolean := true; old_at bigint;
        fr boolean := public.mk_frozen(sid);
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
      elsif fr and public.mk_gained(cur, p_state) then
        ok := false;                                   -- v1.10.5 Téli álom: befagyasztva nem lehet semmit szerezni
        -- új időbélyeg a szerveren lévő mentésnek: így a régi app is ezt tölti be (és nem küldi újra a sajátját)
        update public.students set state = jsonb_set(cur, '{_at}', to_jsonb((extract(epoch from clock_timestamp()) * 1000)::bigint)),
               state_at = now() where id = sid;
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
  if not fr then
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
    update public.coupons o set converted_at = now()
     where o.student_id = sid and o.redeemed_at is null and o.converted_at is null
       and exists(select 1 from public.coupons x where x.student_id = sid and x.from_cids is not null and o.cid = any(x.from_cids));
  end if;
  return public.mk_payload(sid) || jsonb_build_object('state_rejected', not ok, 'frozen', fr);
end $$;

-- 3) PRÓBA indítása (a v1.7-es változat + befagyasztás + lezárt sziget)
create or replace function public.trial_start(p_token uuid, p_topic text, p_boss text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); n int; tid uuid; cfg jsonb; best int;
begin
  if p_boss not in ('t4','t5') then raise exception 'bad_boss'; end if;
  if public.mk_frozen(sid) then raise exception 'frozen'; end if;
  select k.config into cfg from public.students st join public.classes k on k.id = st.class_id where st.id = sid;
  if cfg->'islands'->>'2' = 'archive' and p_topic in ('betus','zk') then raise exception 'not_graded'; end if;
  if jsonb_typeof(cfg->'trial_topics') = 'array' and not ((cfg->'trial_topics') ? p_topic) then raise exception 'not_graded'; end if;
  select max(grade) into best from public.trials where student_id = sid and topic = p_topic and won and not repeat;
  if best is not null and best >= (case p_boss when 't5' then 5 else 4 end) then raise exception 'already_done'; end if;
  if p_boss = 't4' then
    select count(*) into n from public.trials where student_id = sid and topic = p_topic and boss = 't4' and day = public.mk_today();
    if n >= 2 then raise exception 'no_tries'; end if;
  else
    select count(*) into n from public.trials where student_id = sid and topic = p_topic and boss = 't5'
       and day >= date_trunc('week', public.mk_today())::date;
    if n >= 3 then raise exception 'no_tries'; end if;
  end if;
  insert into public.trials(student_id, topic, boss, day, hp)
  values (sid, left(p_topic,20), p_boss, public.mk_today(), case p_boss when 't5' then 280 else 140 end) returning id into tid;
  return tid;
end $$;

revoke all on function public.mk_frozen(uuid), public.mk_jnum(jsonb, text), public.mk_jlen(jsonb, text),
  public.mk_gained(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.student_sync(uuid, jsonb, jsonb, jsonb, bigint) from public;
grant execute on function public.student_sync(uuid, jsonb, jsonb, jsonb, bigint) to anon, authenticated;

notify pgrst, 'reload schema';

-- ellenőrzés: be van-e fagyasztva az osztály (a Kezelés gombja után 'true')
select name, config->'freeze' as teli_alom, config->'islands' as szigetek from public.classes;
