-- Matek-kaland v2.0 – gyorsabb első szintek (Laci döntése, 2026. dec. 23.)
-- Az 1. szint 200 → 80, a 2. szint 300 → 200 XP. Csak az össz-XP képlete változik (ugyanaz, mint az appban: xpNeedAtF).
-- A diákok szintje, XP-je, tárgyai nem változnak: ez a függvény a mentések összehasonlításához számol.
-- Futtatás: Supabase → SQL Editor → az egész fájl. Többször is futtatható, semmit nem töröl.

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
                    case when l = 1 then 80 when l = 2 then 200 when l = 3 then 400 else least(1000, 600 + 50 * (l - 4)) end
                  else 1000 + 5 * (l - 5) * (l - 5) end;
  end loop;
  return t;
end $$;

-- Ellenőrzés: 80, 280 és 680 a jó eredmény
select public.mk_total_xp('{"clvl":2,"xp":0,"curveFrom":1}') as szint2,
       public.mk_total_xp('{"clvl":3,"xp":0,"curveFrom":1}') as szint3,
       public.mk_total_xp('{"clvl":4,"xp":0,"curveFrom":1}') as szint4;
