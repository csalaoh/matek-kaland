-- =====================================================================
-- Matek-kaland v1.13 – HÁZI FELADAT + a négy Tervezők-szörny új neve
-- A tanár határidős házit ad ki (appbeli feladatok, Szerkesztőasztal, füzetes szerkesztés). Mindenki saját adatokat kap;
-- a szintet altémánként a diák gyakorlása adja (a tanár felülírhatja). A határidőt a SZERVER órája méri: utána az RPC elutasítja.
-- A házi mellékvágány: XP, arany, AP, jegy nem jár érte, ezért a Téli álom és a lezárt sziget sem érinti.
-- Futtatás: Supabase → SQL Editor → New query → beillesztés → Run. Többször is lefuttatható. Semmit nem töröl.
-- Előfeltétel: v1.12-fuzet-kuldetes.sql.
-- =====================================================================

-- 0) új szörnynevek (Laci, dec. 22.) – a kódok és a képfájlok maradnak
update public.monsters m set name = v.name, rule_hint = v.rule from (values
  ('NVL','Alakváltó','Felezőmerőleges? Magasság? Neki mindegy, és ezt használja ki.'),
  ('KUR','Kurtakezű','Túl kicsire nyitja a körzőt, az ívei sosem érnek össze.'),
  ('KAN','FeleMás','Két ív, két különböző körzőnyílás. Ebből nem lesz felező.'),
  ('SZP','A Szakasz Foglya','Azt hiszi, a szakasz végén véget ér a világ. Hosszabbítsd meg!')) v(code, name, rule)
 where m.code = v.code;

-- 1) táblák
create table if not exists public.homeworks(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  island int not null default 3,                       -- a fokozat (arany/ezüst) szigetenként számolódik
  topic text not null check (topic in ('fm','sf','m','v')),   -- felezőmerőleges · szögfelező · magasság · vegyes
  n_app int not null default 4 check (n_app between 0 and 8),
  asztal boolean not null default false,
  fuzet boolean not null default false,
  target text not null default 'all' check (target in ('all','list','test')),   -- test: csak a Tanuló tesztfiók látja
  student_ids uuid[] not null default '{}',
  publish_at timestamptz not null default now(),
  deadline timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists homeworks_class_idx on public.homeworks(class_id, deadline desc);

create table if not exists public.homework_subs(
  homework_id uuid not null references public.homeworks(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  lv jsonb,                              -- {"fm":"2","sf":"v","m":"1"} – az első megnyitáskor rögzül
  tasks jsonb,                           -- a diák saját feladatsora (az első megnyitáskor rögzül: minden eszközön ugyanaz)
  ans jsonb not null default '{}'::jsonb,
  submitted_at timestamptz,
  nb_meas jsonb, nb_tries int not null default 0, nb_ok boolean,       -- füzetes rész: mérés (nb_ok null: még mérhet)
  photo_first_at timestamptz, photo_at timestamptz,
  nb_status text not null default 'none' check (nb_status in ('none','sent','ok','redo')),
  chips text[] not null default '{}', note text, reviewed_at timestamptz,
  ext timestamptz,                       -- egyéni hosszabbítás
  created_at timestamptz not null default now(),
  primary key (homework_id, student_id)
);
create index if not exists homework_subs_student_idx on public.homework_subs(student_id);

create table if not exists public.homework_photos(
  homework_id uuid not null, student_id uuid not null, img text not null, created_at timestamptz not null default now(),
  primary key (homework_id, student_id),
  foreign key (homework_id, student_id) references public.homework_subs(homework_id, student_id) on delete cascade
);

create table if not exists public.homework_levels(      -- tanári szint-felülírás
  student_id uuid not null references public.students(id) on delete cascade,
  sub text not null check (sub in ('fm','sf','m')),
  lv text not null check (lv in ('1','2','3','v')),
  primary key (student_id, sub)
);

alter table public.homeworks enable row level security;
alter table public.homework_subs enable row level security;
alter table public.homework_photos enable row level security;
alter table public.homework_levels enable row level security;
revoke all on public.homeworks, public.homework_subs, public.homework_photos, public.homework_levels from anon, authenticated;

-- 2) SZINT egy altémából. Szabály: a legmagasabb csillag, amelyen legalább 3 Asztal-feladatot gyakorolt (ha ilyen nincs: a legmagasabb, amin próbálkozott);
--    ezen az utolsó 10 feladatból legalább 7 jó (segítség nélkül) → eggyel feljebb, különben marad. Nem gyakorolt → vegyes ('v').
create or replace function public.mk_hw_level(sid uuid, p_sub text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o text; s int; n int; g int;
begin
  select lv into o from public.homework_levels where student_id = sid and sub = p_sub;
  with e as (
    select ev.level, ev.status, ev.hint, ev.ts from public.events ev
     where ev.student_id = sid and ev.topic = 'nv' and ev.mode = 'practice' and ev.kind = 'asztal' and ev.level between 1 and 3
       and case when ev.task ~* 'felezőmerőleges' then 'fm' when ev.task ~* 'szögfelező' then 'sf'
                when ev.task ~* 'magasság|merőleges' then 'm' end = p_sub)
  select coalesce((select max(level) from (select level from e group by level having count(*) >= 3) a), (select max(level) from e)) into s;
  if s is not null then
    select count(*), count(*) filter (where status = 'correct' and coalesce(hint,0) = 0) into n, g from (
      select ev.status, ev.hint from public.events ev
       where ev.student_id = sid and ev.topic = 'nv' and ev.mode = 'practice' and ev.kind = 'asztal' and ev.level = s
         and case when ev.task ~* 'felezőmerőleges' then 'fm' when ev.task ~* 'szögfelező' then 'sf'
                  when ev.task ~* 'magasság|merőleges' then 'm' end = p_sub
       order by ev.ts desc limit 10) l;
  end if;
  return jsonb_build_object('lv', coalesce(o, case when s is null then 'v' when g >= 7 then least(s + 1, 3)::text else s::text end),
    'auto', case when s is null then 'v' when g >= 7 then least(s + 1, 3)::text else s::text end,
    'over', o is not null, 'star', s, 'n', coalesce(n,0), 'good', coalesce(g,0));
end $$;

create or replace function public.mk_hw_lvs(sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('fm', public.mk_hw_level(sid,'fm'), 'sf', public.mk_hw_level(sid,'sf'), 'm', public.mk_hw_level(sid,'m'))
$$;

-- kinek szól a házi
create or replace function public.mk_hw_for(h public.homeworks, sid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.students st where st.id = sid and st.class_id = h.class_id
    and (h.target = 'all' or (h.target = 'test' and st.nick = 'Tanuló') or (h.target = 'list' and sid = any(h.student_ids))))
$$;

create or replace function public.mk_hw_item(h public.homeworks, sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', h.id, 'title', h.title, 'island', h.island, 'topic', h.topic, 'n_app', h.n_app, 'asztal', h.asztal,
    'fuzet', h.fuzet, 'target', h.target, 'publish_at', h.publish_at, 'deadline', h.deadline,
    'sub', (select to_jsonb(s) - 'homework_id' - 'student_id' from public.homework_subs s where s.homework_id = h.id and s.student_id = sid))
$$;

create or replace function public.mk_hw_list(sid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', clock_timestamp(), 'items', coalesce((
    select jsonb_agg(public.mk_hw_item(h, sid) order by h.deadline desc) from public.homeworks h
     where h.class_id = (select class_id from public.students where id = sid) and h.publish_at <= now() and public.mk_hw_for(h, sid)), '[]'::jsonb))
$$;

-- a diák beadása zárolva, jogosultság- és (ha kell) határidő-ellenőrzéssel
create or replace function public.mk_hw_sub(sid uuid, p_hw uuid, p_open boolean) returns public.homework_subs
language plpgsql security definer set search_path = '' as $$
declare h public.homeworks; s public.homework_subs;
begin
  select * into h from public.homeworks where id = p_hw;
  if h.id is null or h.publish_at > now() or not public.mk_hw_for(h, sid) then raise exception 'not_found'; end if;
  insert into public.homework_subs(homework_id, student_id) values (p_hw, sid) on conflict do nothing;
  select * into s from public.homework_subs where homework_id = p_hw and student_id = sid for update;
  if p_open and clock_timestamp() > coalesce(s.ext, h.deadline) then raise exception 'late'; end if;
  return s;
end $$;

-- 3) DIÁK
create or replace function public.student_hw_list(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin return public.mk_hw_list(sid); end $$;

-- első megnyitás: a szint rögzül; a visszaadott szintekből a diák gépe elkészíti a feladatsort
create or replace function public.student_hw_open(p_token uuid, p_hw uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); s public.homework_subs; l jsonb;
begin
  s := public.mk_hw_sub(sid, p_hw, false);
  if s.lv is null or s.tasks is null then
    l := public.mk_hw_lvs(sid);
    update public.homework_subs set lv = jsonb_build_object('fm', l->'fm'->>'lv', 'sf', l->'sf'->>'lv', 'm', l->'m'->>'lv')
     where homework_id = p_hw and student_id = sid;
  end if;
  return public.mk_hw_list(sid);
end $$;

-- a kész feladatsor eltárolása (az első nyer, utána nem változik)
create or replace function public.student_hw_tasks(p_token uuid, p_hw uuid, p_tasks jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); s public.homework_subs;
begin
  s := public.mk_hw_sub(sid, p_hw, false);
  if jsonb_typeof(p_tasks->'tasks') is distinct from 'array' or length(p_tasks::text) > 120000 then raise exception 'bad_data'; end if;
  if s.tasks is null then update public.homework_subs set tasks = p_tasks where homework_id = p_hw and student_id = sid; end if;
  return public.mk_hw_list(sid);
end $$;

-- piszkozat mentése (p_submit = false) vagy beadás (true)
create or replace function public.student_hw_save(p_token uuid, p_hw uuid, p_ans jsonb, p_submit boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); s public.homework_subs;
begin
  s := public.mk_hw_sub(sid, p_hw, true);
  if s.submitted_at is not null then return public.mk_hw_list(sid); end if;
  if s.tasks is null or jsonb_typeof(p_ans) is distinct from 'object' or length(p_ans::text) > 120000 then raise exception 'bad_data'; end if;
  update public.homework_subs set ans = p_ans, submitted_at = case when p_submit then clock_timestamp() end
   where homework_id = p_hw and student_id = sid;
  return public.mk_hw_list(sid);
end $$;

-- füzetes rész, mérés: két próbálkozás, ±2 mm (a szerver ellenőrzi)
create or replace function public.student_hw_measure(p_token uuid, p_hw uuid, p_vals jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); s public.homework_subs; a jsonb; v numeric; ok boolean := true;
begin
  s := public.mk_hw_sub(sid, p_hw, true);
  if s.nb_ok is not null then return public.mk_hw_list(sid); end if;
  if jsonb_typeof(s.tasks->'fz'->'ans') is distinct from 'array' then raise exception 'bad_data'; end if;
  for a in select * from jsonb_array_elements(s.tasks->'fz'->'ans') loop
    begin v := (p_vals->>(a->>'key'))::numeric; exception when others then v := null; end;
    if v is null or abs(v - (a->>'val')::numeric) > 0.2 + 1e-9 then ok := false; end if;
  end loop;
  update public.homework_subs set nb_meas = p_vals, nb_tries = nb_tries + 1,
         nb_ok = case when ok then true when nb_tries + 1 >= 2 then false end
   where homework_id = p_hw and student_id = sid;
  return public.mk_hw_list(sid);
end $$;

-- fotó: a határidőig bármikor (a mérés után); ha a tanár javítást kért (redo), a határidő után is
create or replace function public.student_hw_photo(p_token uuid, p_hw uuid, p_img text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); s public.homework_subs;
begin
  select * into s from public.homework_subs where homework_id = p_hw and student_id = sid;
  s := public.mk_hw_sub(sid, p_hw, s.nb_status is distinct from 'redo');
  if p_img is null or p_img !~ '^data:image/(webp|jpeg|png);base64,' then raise exception 'bad_image'; end if;
  if length(p_img) > 900000 then raise exception 'too_big'; end if;
  if s.nb_ok is null or s.nb_status = 'ok' then raise exception 'not_ready'; end if;
  insert into public.homework_photos(homework_id, student_id, img) values (p_hw, sid, p_img)
    on conflict (homework_id, student_id) do update set img = excluded.img, created_at = now();
  update public.homework_subs set nb_status = 'sent', photo_at = clock_timestamp(), photo_first_at = coalesce(photo_first_at, clock_timestamp())
   where homework_id = p_hw and student_id = sid;
  return public.mk_hw_list(sid);
end $$;

-- 4) TANÁR
create or replace function public.teacher_hw_list(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return jsonb_build_object('now', clock_timestamp(),
    'homeworks', coalesce((select jsonb_agg(to_jsonb(h) - 'class_id' order by h.deadline desc) from public.homeworks h where h.class_id = p_class), '[]'::jsonb),
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', st.id, 'nick', st.nick, 'test', not st.in_stats, 'lv', public.mk_hw_lvs(st.id)) order by st.nick_key)
        from public.students st where st.class_id = p_class and st.active), '[]'::jsonb),
    'subs', coalesce((select jsonb_agg(to_jsonb(s) || jsonb_build_object('has_photo',
        exists(select 1 from public.homework_photos p where p.homework_id = s.homework_id and p.student_id = s.student_id)))
        from public.homework_subs s join public.homeworks h on h.id = s.homework_id where h.class_id = p_class), '[]'::jsonb));
end $$;

-- új házi (p_id null) vagy meglévő módosítása. Ha már valaki megnyitotta, csak a cím és a határidő változhat.
create or replace function public.teacher_hw_save(p_class uuid, p_id uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h public.homeworks; dl timestamptz := (p_data->>'deadline')::timestamptz; pb timestamptz := coalesce((p_data->>'publish_at')::timestamptz, now());
        tt text := left(coalesce(nullif(trim(p_data->>'title'),''),'Házi feladat'),120);
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  if dl is null or dl <= pb then raise exception 'bad_deadline'; end if;
  if p_id is not null then
    select * into h from public.homeworks where id = p_id and class_id = p_class for update;
    if h.id is null then raise exception 'not_found'; end if;
    update public.homeworks set title = tt, deadline = dl,
           publish_at = case when exists(select 1 from public.homework_subs s where s.homework_id = p_id) then publish_at else pb end where id = p_id;
  else
    if dl <= now() then raise exception 'bad_deadline'; end if;
    if coalesce((p_data->>'n_app')::int,0) = 0 and not coalesce((p_data->>'asztal')::boolean,false) and not coalesce((p_data->>'fuzet')::boolean,false) then raise exception 'empty'; end if;
    insert into public.homeworks(class_id, title, island, topic, n_app, asztal, fuzet, target, student_ids, publish_at, deadline)
    values (p_class, tt, coalesce((p_data->>'island')::int,3), p_data->>'topic', coalesce((p_data->>'n_app')::int,0),
      coalesce((p_data->>'asztal')::boolean,false), coalesce((p_data->>'fuzet')::boolean,false), coalesce(p_data->>'target','all'),
      coalesce((select array_agg(x::uuid) from jsonb_array_elements_text(case when jsonb_typeof(p_data->'student_ids') = 'array' then p_data->'student_ids' else '[]'::jsonb end) x), '{}'), pb, dl);
  end if;
  return public.teacher_hw_list(p_class);
end $$;

create or replace function public.teacher_hw_delete(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  select class_id into c from public.homeworks where id = p_id;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  delete from public.homeworks where id = p_id;
  return public.teacher_hw_list(c);
end $$;

create or replace function public.mk_hw_own(p_hw uuid, p_student uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare c uuid;
begin
  select h.class_id into c from public.homeworks h join public.students st on st.class_id = h.class_id where h.id = p_hw and st.id = p_student;
  if c is null or not public.owns_class(c) then raise exception 'forbidden'; end if;
  return c;
end $$;

create or replace function public.teacher_hw_photo(p_hw uuid, p_student uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.mk_hw_own(p_hw, p_student);
  return (select img from public.homework_photos where homework_id = p_hw and student_id = p_student);
end $$;

create or replace function public.teacher_hw_review(p_hw uuid, p_student uuid, p_ok boolean, p_chips text[] default '{}', p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid := public.mk_hw_own(p_hw, p_student);
begin
  update public.homework_subs set nb_status = case when p_ok then 'ok' else 'redo' end, reviewed_at = now(),
         chips = coalesce((select array_agg(left(x,60)) from (select unnest(p_chips) x limit 10) q), '{}'), note = nullif(left(coalesce(p_note,''),300),'')
   where homework_id = p_hw and student_id = p_student and nb_status in ('sent','ok','redo');
  return public.teacher_hw_list(c);
end $$;

-- egyéni hosszabbítás (null: visszavonás)
create or replace function public.teacher_hw_ext(p_hw uuid, p_student uuid, p_until timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid := public.mk_hw_own(p_hw, p_student);
begin
  insert into public.homework_subs(homework_id, student_id, ext) values (p_hw, p_student, p_until)
    on conflict (homework_id, student_id) do update set ext = excluded.ext;
  return public.teacher_hw_list(c);
end $$;

-- szint-felülírás (null: vissza az automatikusra). A már megnyitott házikra nem hat vissza.
create or replace function public.teacher_hw_level(p_student uuid, p_sub text, p_lv text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  if not public.owns_student(p_student) then raise exception 'forbidden'; end if;
  select class_id into c from public.students where id = p_student;
  if p_lv is null then delete from public.homework_levels where student_id = p_student and sub = p_sub;
  else insert into public.homework_levels(student_id, sub, lv) values (p_student, p_sub, p_lv)
    on conflict (student_id, sub) do update set lv = excluded.lv; end if;
  return public.teacher_hw_list(c);
end $$;

-- a tesztek törlése: csak a Tanuló beadásai és a csak neki kiadott házik
create or replace function public.teacher_hw_purge_test(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  delete from public.homework_subs s using public.homeworks h, public.students st
   where s.homework_id = h.id and st.id = s.student_id and h.class_id = p_class and st.nick = 'Tanuló';
  delete from public.homeworks where class_id = p_class and target = 'test';
  return public.teacher_hw_list(p_class);
end $$;

-- tanév vége: a Füzetek fül „Fotók törlése” gombja a házi fotóit is törli (az eredmények megmaradnak)
create or replace function public.teacher_nb_purge(p_class uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare n int; k int;
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  delete from public.notebook_photos p using public.notebook_tasks t, public.students st
   where p.task_id = t.id and st.id = t.student_id and st.class_id = p_class;
  get diagnostics n = row_count;
  delete from public.homework_photos p using public.students st where st.id = p.student_id and st.class_id = p_class;
  get diagnostics k = row_count;
  return n + k;
end $$;

-- 5) jogosultságok
revoke all on function public.mk_hw_level(uuid, text), public.mk_hw_lvs(uuid), public.mk_hw_for(public.homeworks, uuid), public.mk_hw_item(public.homeworks, uuid),
  public.mk_hw_list(uuid), public.mk_hw_sub(uuid, uuid, boolean), public.mk_hw_own(uuid, uuid) from public, anon, authenticated;
revoke all on function public.teacher_hw_list(uuid), public.teacher_hw_save(uuid, uuid, jsonb), public.teacher_hw_delete(uuid), public.teacher_hw_photo(uuid, uuid),
  public.teacher_hw_review(uuid, uuid, boolean, text[], text), public.teacher_hw_ext(uuid, uuid, timestamptz), public.teacher_hw_level(uuid, text, text),
  public.teacher_hw_purge_test(uuid) from public, anon;
grant execute on function public.student_hw_list(uuid), public.student_hw_open(uuid, uuid), public.student_hw_tasks(uuid, uuid, jsonb),
  public.student_hw_save(uuid, uuid, jsonb, boolean), public.student_hw_measure(uuid, uuid, jsonb), public.student_hw_photo(uuid, uuid, text) to anon, authenticated;
grant execute on function public.teacher_hw_list(uuid), public.teacher_hw_save(uuid, uuid, jsonb), public.teacher_hw_delete(uuid), public.teacher_hw_photo(uuid, uuid),
  public.teacher_hw_review(uuid, uuid, boolean, text[], text), public.teacher_hw_ext(uuid, uuid, timestamptz), public.teacher_hw_level(uuid, text, text),
  public.teacher_hw_purge_test(uuid) to authenticated;

notify pgrst, 'reload schema';

-- ellenőrzés: 4 sor, az új nevekkel
select code, name from public.monsters where code in ('NVL','KUR','KAN','SZP') order by code;
