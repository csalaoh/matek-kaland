-- =====================================================================
-- Matek-kaland v1.12 – Füzet-küldetés (Tervezők szigete, Körzőtorony)
-- A diák az app adataiból a FÜZETÉBEN szerkeszt (körző + vonalzó), leírja a szerkesztés menetét,
-- két mérést beír (±2 mm), aztán lefotózza a füzetoldalt. A tanár a fotót a helyes ábra mellett látja: ✓ pecsét / ↺ javítsd.
-- Futtatás: Supabase → SQL Editor → New query → beillesztés → Run. Többször is lefuttatható. Semmit nem töröl.
--
-- A fotó NEM Storage-ba kerül, hanem egy külön táblába (webp/jpeg data URL, ~150–300 KB):
-- a diákok becenév + PIN tokennel lépnek be (nincs Supabase Auth), így a feltöltést csak RPC tudja ellenőrizni.
-- A fotót csak a tanár olvashatja (teacher_nb_photo), a diák a sajátját sem kéri vissza.
-- Tanév végén: teacher_nb_purge(osztály) – törli a fotókat, a küldetések eredménye megmarad.
-- =====================================================================

create table if not exists public.notebook_tasks(
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  kind text not null check (kind in ('fm','sf','m')),
  data jsonb not null,                       -- {k,a,b,c,side?,ans:[{key,val}]} – a diák gépe generálja
  status text not null default 'open'        -- open: mérésre vár · measured: jó mérés, fotóra vár · sent: a tanárnál
    check (status in ('open','measured','sent','ok','redo','failed')),   -- ok: ✓ pecsét · redo: ↺ új fotó kell · failed: 2 rossz mérés
  tries int not null default 0,              -- rossz mérések száma (a 2. után 'failed', új adatot kér)
  meas jsonb,                                -- a beírt mérések (az utolsó próbálkozás)
  teacher_msg text,
  created_at timestamptz not null default now(),
  measured_at timestamptz,
  photo_at timestamptz,
  reviewed_at timestamptz
);
create index if not exists notebook_tasks_student_idx on public.notebook_tasks(student_id, kind, created_at desc);

create table if not exists public.notebook_photos(
  task_id uuid primary key references public.notebook_tasks(id) on delete cascade,
  img text not null,
  created_at timestamptz not null default now()
);

alter table public.notebook_tasks enable row level security;
alter table public.notebook_photos enable row level security;
revoke all on public.notebook_tasks, public.notebook_photos from anon, authenticated;

-- a diák küldetései (fajtánként a legutóbbi + a pecsétes), fotó nélkül
create or replace function public.mk_nb_list(sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'data', t.data, 'status', t.status, 'tries', t.tries,
           'meas', t.meas, 'msg', t.teacher_msg, 'created_at', t.created_at, 'measured_at', t.measured_at,
           'photo_at', t.photo_at, 'reviewed_at', t.reviewed_at) order by t.created_at), '[]'::jsonb)
    from public.notebook_tasks t
   where t.student_id = sid
     and (t.status = 'ok' or t.id = (select x.id from public.notebook_tasks x where x.student_id = sid and x.kind = t.kind order by x.created_at desc limit 1))
$$;

create or replace function public.student_nb_list(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin return public.mk_nb_list(sid); end $$;

-- DIÁK: új küldetés (ha az adott fajtából van még futó – open/measured/sent/redo –, azt adja vissza, nem csinál újat)
create or replace function public.student_nb_start(p_token uuid, p_kind text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  if p_kind not in ('fm','sf','m') then raise exception 'bad_kind'; end if;
  if p_data is null or jsonb_typeof(p_data->'ans') <> 'array' or length(p_data::text) > 2000 then raise exception 'bad_data'; end if;
  if not exists(select 1 from public.notebook_tasks where student_id = sid and kind = p_kind and status in ('open','measured','sent','redo')) then
    insert into public.notebook_tasks(student_id, kind, data) values (sid, p_kind, p_data);
  end if;
  return public.mk_nb_list(sid);
end $$;

-- DIÁK: mérés. A szerver is összeveti a beírt értékeket a feladat adataival (±0,2 cm).
-- p_vals: {"CP": 5.3, "FP": 4.1} (cm-ben, számként). 2 rossz mérés után a küldetés 'failed'.
create or replace function public.student_nb_measure(p_token uuid, p_id uuid, p_vals jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); t public.notebook_tasks; ok boolean := true; a jsonb; v numeric;
begin
  select * into t from public.notebook_tasks where id = p_id and student_id = sid for update;
  if t.id is null then raise exception 'not_found'; end if;
  if t.status <> 'open' then return public.mk_nb_list(sid); end if;
  for a in select * from jsonb_array_elements(t.data->'ans') loop
    begin v := (p_vals->>(a->>'key'))::numeric; exception when others then v := null; end;
    if v is null or abs(v - (a->>'val')::numeric) > 0.2 + 1e-9 then ok := false; end if;
  end loop;
  if ok then
    update public.notebook_tasks set status = 'measured', measured_at = now(), meas = p_vals where id = p_id;
  else
    update public.notebook_tasks set tries = tries + 1, meas = p_vals,
           status = case when tries + 1 >= 2 then 'failed' else 'open' end where id = p_id;
  end if;
  return public.mk_nb_list(sid);
end $$;

-- DIÁK: fotó (jó mérés után, vagy a tanár ↺ jelzése után új fotó ugyanarra a küldetésre)
create or replace function public.student_nb_photo(p_token uuid, p_id uuid, p_img text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  if p_img is null or p_img !~ '^data:image/(webp|jpeg|png);base64,' then raise exception 'bad_image'; end if;
  if length(p_img) > 900000 then raise exception 'too_big'; end if;
  if not exists(select 1 from public.notebook_tasks where id = p_id and student_id = sid and status in ('measured','redo','sent')) then
    raise exception 'not_ready'; end if;
  insert into public.notebook_photos(task_id, img) values (p_id, p_img)
    on conflict (task_id) do update set img = excluded.img, created_at = now();
  update public.notebook_tasks set status = 'sent', photo_at = now() where id = p_id;
  return public.mk_nb_list(sid);
end $$;

-- TANÁR: az osztály összes küldetése (fotó nélkül), a diák nevével
create or replace function public.teacher_nb_list(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'student_id', st.id, 'nick', st.nick, 'test', not st.in_stats,
            'kind', t.kind, 'data', t.data, 'status', t.status, 'tries', t.tries, 'meas', t.meas, 'msg', t.teacher_msg,
            'created_at', t.created_at, 'measured_at', t.measured_at, 'photo_at', t.photo_at, 'reviewed_at', t.reviewed_at,
            'has_photo', exists(select 1 from public.notebook_photos p where p.task_id = t.id))
          order by (t.status = 'sent') desc, t.photo_at desc nulls last, t.created_at desc)
     from public.notebook_tasks t join public.students st on st.id = t.student_id
    where st.class_id = p_class and st.active), '[]'::jsonb);
end $$;

create or replace function public.teacher_nb_photo(p_id uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare sid uuid;
begin
  select student_id into sid from public.notebook_tasks where id = p_id;
  if sid is null or not public.owns_student(sid) then raise exception 'forbidden'; end if;
  return (select img from public.notebook_photos where task_id = p_id);
end $$;

-- TANÁR: ✓ (p_ok = true) vagy ↺ javítsd (p_ok = false, a diák új fotót küld ugyanarra), rövid üzenettel
create or replace function public.teacher_nb_review(p_id uuid, p_ok boolean, p_msg text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid; c uuid;
begin
  select t.student_id, st.class_id into sid, c from public.notebook_tasks t join public.students st on st.id = t.student_id where t.id = p_id;
  if sid is null or not public.owns_student(sid) then raise exception 'forbidden'; end if;
  update public.notebook_tasks set status = case when p_ok then 'ok' else 'redo' end, reviewed_at = now(),
         teacher_msg = nullif(left(coalesce(p_msg, ''), 300), '')
   where id = p_id and status in ('sent','ok','redo');
  return public.teacher_nb_list(c);
end $$;

-- TANÁR: tanév végén a fotók törlése (a küldetések és a pecsétek megmaradnak)
create or replace function public.teacher_nb_purge(p_class uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  delete from public.notebook_photos p using public.notebook_tasks t, public.students st
   where p.task_id = t.id and st.id = t.student_id and st.class_id = p_class;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.mk_nb_list(uuid) from public, anon, authenticated;
grant execute on function public.student_nb_list(uuid), public.student_nb_start(uuid, text, jsonb),
  public.student_nb_measure(uuid, uuid, jsonb), public.student_nb_photo(uuid, uuid, text) to anon, authenticated;
grant execute on function public.teacher_nb_list(uuid), public.teacher_nb_photo(uuid),
  public.teacher_nb_review(uuid, boolean, text), public.teacher_nb_purge(uuid) to authenticated;
