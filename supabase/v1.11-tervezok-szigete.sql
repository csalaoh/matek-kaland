-- Matek-kaland v1.11 – Tervezők szigete (Geometria I.)
-- Futtatás: Supabase → SQL Editor → az egész fájl egyben. Többször is lefuttatható.
-- 1) Négy új Bestiárium-szörny a geometriához (topic: 'nv' = A háromszög nevezetes vonalai)
insert into public.monsters(code, name, topic, kinds, rule_hint, image_path) values
  ('NVL', 'Vonalcserélő Kaméleon', 'nv', array['asztal','gyors'], 'Minden nevezetes vonalnak más a dolga: felezőmerőleges, szögfelező, magasság.', 'Szornyek/vonalcserelo-kameleon.webp'),
  ('KUR', 'Kurtakörzős Törpe',     'nv', array['asztal'],         'Két kör csak akkor metszi egymást, ha a nyílás nagyobb, mint a középpontok távolságának fele.', 'Szornyek/kurtakorzos-torpe.webp'),
  ('KAN', 'Kancsal Küklopsz',      'nv', array['asztal'],         'A két kört ugyanakkora körzőnyílással rajzold.', 'Szornyek/kancsal-kuklopsz.webp'),
  ('SZP', 'Szakaszfogoly Pók',     'nv', array['asztal','gyors'], 'Tompaszögű háromszögben a magasság talppontja az oldal meghosszabbításán van.', 'Szornyek/szakaszfogoly-pok.webp')
on conflict (code) do update set name = excluded.name, topic = excluded.topic, kinds = excluded.kinds, rule_hint = excluded.rule_hint, image_path = excluded.image_path;

insert into public.err_map(err, monster_code) values
  ('Rossz nevezetes vonal',      'NVL'),
  ('Túl kicsi körzőnyílás',      'KUR'),
  ('Eltérő körzőnyílás',         'KAN'),
  ('Talppont a szakaszon kívül', 'SZP')
on conflict (err) do update set monster_code = excluded.monster_code;

-- 2) A sziget és a lecke a tanári felületen nyitható (classes.config.island, config.lessons.nv) – ehhez nem kell új tábla.
--    A Próba ('nv' altéma) a meglévő trial_start / trial_end függvényekkel megy: 4-es naponta 2, 5-ös hetente 3 próbálkozás.
