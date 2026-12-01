-- Matek-kaland v1.8 – szintgörbe (+ később: Bestiárium)
-- Futtatás: Supabase → SQL Editor → az egész fájl. A fájlok (index.html stb.) feltöltése ELŐTT.

-- 1) ÖSSZ-XP: ugyanaz a képlet, mint az appban (xpNeedAtF).
--    A 6. szinttől 1000 + 5·(l−5)², kivéve a curveFrom-ig tartó szinteket (a v1.8 indulásakor elért szintig a régi igény marad).
--    Ha a mentésben nincs curveFrom (régi app), az egész a régi képlettel számol – így a régi és az új app is konzisztens.
create or replace function public.mk_total_xp(s jsonb) returns int
language plpgsql immutable set search_path = '' as $$
declare lv int; t int; l int; cf int;
begin
  if s is null then return 0; end if;
  lv := greatest(1, coalesce((s->>'clvl')::numeric::int, 1));
  cf := coalesce((s->>'curveFrom')::numeric::int, lv);
  t := coalesce((s->>'xp')::numeric::int, 0);
  for l in 1 .. lv - 1 loop
    t := t + case when l <= 5 or l <= cf then
                    case when l = 1 then 200 when l = 2 then 300 when l = 3 then 400 else least(1000, 600 + 50 * (l - 4)) end
                  else 1000 + 5 * (l - 5) * (l - 5) end;
  end loop;
  return t;
end $$;

-- 2) LEVELEIM (Ádám kérése): a diák a Mester összes korábbi levelét visszaolvashatja, nem csak egyszer látja
create or replace function public.student_letters(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'body', m.body, 'at', m.created_at) order by m.created_at desc)
          from public.messages m where m.student_id = sid and m.kind = 'msg'), '[]'::jsonb);
end $$;
revoke all on function public.student_letters(uuid) from public;
grant execute on function public.student_letters(uuid) to anon, authenticated;

-- 3) BESTIÁRIUM: a végleges szörnynevek és képek (a hibatípus → szörny megfeleltetés, err_map, változatlan)
update public.monsters set name = v.name, rule_hint = v.rule, image_path = v.img
from (values
  ('ELO', 'Mínuszfaló',         'A zárójel előtti mínusz a zárójelben minden tag előjelét megfordítja.', 'Szornyek/minuszfalo.webp'),
  ('SZO', 'Rövidkarú Troll',    'A zárójel előtti szorzóval a zárójelben minden tagot meg kell szorozni.', 'Szornyek/troll.webp'),
  ('KEV', 'Kotyvasztó Boszorka','Csak az azonos betűrészű (egynemű) tagok vonhatók össze.', 'Szornyek/boszorka.webp'),
  ('EGY', 'Árnyéktolvaj',       'Az x azt jelenti: 1x. A −x pedig −1x.', 'Szornyek/arnyektolvaj.webp'),
  ('MAR', 'Gorgó',              'Kiemelésnél minden tagot el kell osztani a kiemelt tényezővel.', 'Szornyek/gorgo.webp'),
  ('FEL', 'Szundikáló Sárkány', 'A legnagyobb közös tényezőt emeld ki – ne akadj meg félúton!', 'Szornyek/szundi-sarkany.webp'),
  ('NEG', 'Páncéltörő Kobold',  'Negatív számot mindig zárójelben helyettesíts be.', 'Szornyek/panceltoro-kobold.webp')
) as v(code, name, rule, img)
where public.monsters.code = v.code;

-- 4) VALÓDI AKTÍV IDŐ a tanári felületre (a nyitva hagyott app nem számít):
--    utolsó válasz ideje, ma megoldott feladatok, ma aktív percek (két válasz között legfeljebb 3 perc számít)
create or replace function public.teacher_activity(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_object_agg(x.student_id, jsonb_build_object('last_ans', x.last_ans, 'n_today', x.n_today, 'min_today', x.min_today))
    from (
      select st.id as student_id,
             (select max(e.ts) from public.events e where e.student_id = st.id) as last_ans,
             (select count(*) from public.events e where e.student_id = st.id
                and (e.ts at time zone 'Europe/Budapest')::date = (now() at time zone 'Europe/Budapest')::date) as n_today,
             (select round(coalesce(sum(least(180, extract(epoch from d.gap))), 0) / 60.0)
                from (select e.ts - lag(e.ts) over (order by e.ts) as gap from public.events e
                      where e.student_id = st.id
                        and (e.ts at time zone 'Europe/Budapest')::date = (now() at time zone 'Europe/Budapest')::date) d
                where d.gap is not null) as min_today
      from public.students st where st.class_id = p_class) x), '{}'::jsonb);
end $$;
revoke all on function public.teacher_activity(uuid) from public;
grant execute on function public.teacher_activity(uuid) to authenticated;

-- 5) FELADATKOVÁCS (12. szinttől): a diák saját összevonós feladatot küld be, a tanár jóváhagyja, és a feladat a nevével bekerül az Arénába
create table if not exists public.forged_tasks(
  id bigserial primary key,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  expr text not null,                -- a kifejezés szövegesen (megjelenítéshez, tanárnak)
  terms jsonb not null,              -- [{n,d,k}] – a gép ebből számol
  level int not null check (level between 1 and 3),
  status text not null default 'pending' check (status in ('pending','ok','no')),
  note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  solved int not null default 0,
  failed int not null default 0
);
create index if not exists forged_class_idx on public.forged_tasks(class_id, status);
alter table public.forged_tasks enable row level security;
revoke all on public.forged_tasks from anon, authenticated;

-- beküldés: csak 12. szinttől, egyszerre legfeljebb 5 aktív (várakozó vagy elfogadott) feladat
create or replace function public.forge_submit(p_token uuid, p_expr text, p_terms jsonb, p_level int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); cid uuid; lv int; n int;
begin
  select st.class_id, coalesce((st.state->>'clvl')::numeric::int, 1) into cid, lv from public.students st where st.id = sid;
  if lv < 12 then return jsonb_build_object('ok', false, 'msg', 'A Kovácsműhely a 12. szinttől nyílik meg.'); end if;
  select count(*) into n from public.forged_tasks where student_id = sid and status in ('pending','ok');
  if n >= 5 then return jsonb_build_object('ok', false, 'msg', 'Egyszerre legfeljebb 5 kovácsolt feladatod lehet.'); end if;
  if jsonb_typeof(p_terms) <> 'array' or jsonb_array_length(p_terms) not between 4 and 7 then
    return jsonb_build_object('ok', false, 'msg', 'A feladat 4–7 tagból álljon.'); end if;
  insert into public.forged_tasks(class_id, student_id, expr, terms, level) values (cid, sid, left(p_expr, 120), p_terms, greatest(1, least(3, p_level)));
  return jsonb_build_object('ok', true);
end $$;

-- a diák: az osztály elfogadott feladatai (a sajátja nélkül) + a saját feladatai állapottal
create or replace function public.forge_list(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); cid uuid;
begin
  select st.class_id into cid from public.students st where st.id = sid;
  return jsonb_build_object(
    'pool', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'terms', f.terms, 'level', f.level, 'by', st.nick))
             from public.forged_tasks f join public.students st on st.id = f.student_id
             where f.class_id = cid and f.status = 'ok' and f.student_id <> sid), '[]'::jsonb),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'expr', f.expr, 'level', f.level, 'status', f.status, 'note', f.note,
                                                        'solved', f.solved, 'failed', f.failed) order by f.created_at desc)
             from public.forged_tasks f where f.student_id = sid), '[]'::jsonb));
end $$;

-- egy osztálytárs megoldotta / elrontotta (statisztika a kovácsnak és a tanárnak)
create or replace function public.forge_solved(p_token uuid, p_id bigint, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token);
begin
  update public.forged_tasks f set solved = solved + case when p_ok then 1 else 0 end, failed = failed + case when p_ok then 0 else 1 end
   where f.id = p_id and f.status = 'ok' and f.student_id <> sid
     and f.class_id = (select st.class_id from public.students st where st.id = sid);
  return jsonb_build_object('ok', true);
end $$;

-- tanár: lista és jóváhagyás (elutasításnál a megjegyzés Levél a Mestertől-ként megy)
create or replace function public.teacher_forge_list(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.owns_class(p_class) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'nick', st.nick, 'expr', f.expr, 'level', f.level, 'status', f.status,
                   'note', f.note, 'at', f.created_at, 'solved', f.solved, 'failed', f.failed)
                   order by (f.status = 'pending') desc, f.created_at desc)
          from public.forged_tasks f join public.students st on st.id = f.student_id where f.class_id = p_class), '[]'::jsonb);
end $$;
create or replace function public.teacher_forge_review(p_id bigint, p_ok boolean, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f public.forged_tasks;
begin
  select * into f from public.forged_tasks where id = p_id;
  if f.id is null or not public.owns_class(f.class_id) then raise exception 'forbidden'; end if;
  update public.forged_tasks set status = case when p_ok then 'ok' else 'no' end, note = nullif(trim(coalesce(p_note,'')), ''), reviewed_at = now() where id = p_id;
  if not p_ok and nullif(trim(coalesce(p_note,'')), '') is not null then
    insert into public.messages(student_id, class_id, kind, body)
    values (f.student_id, f.class_id, 'msg', '⚒️ A kovácsolt feladatod (' || f.expr || ') most nem került be az Arénába. ' || trim(p_note));
  end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.forge_submit(uuid, text, jsonb, int), public.forge_list(uuid), public.forge_solved(uuid, bigint, boolean),
  public.teacher_forge_list(uuid), public.teacher_forge_review(bigint, boolean, text) from public;
grant execute on function public.forge_submit(uuid, text, jsonb, int), public.forge_list(uuid), public.forge_solved(uuid, bigint, boolean) to anon, authenticated;
grant execute on function public.teacher_forge_list(uuid), public.teacher_forge_review(bigint, boolean, text) to authenticated;
