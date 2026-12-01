-- Matek-kaland – elveszett haladás keresése (csak olvas, nem módosít semmit)
-- A szerveren mentett össz-XP és a feladatnaplóból (events) becsült XP összevetése.
-- Az XP sosem fogy el, ezért ha a mentett érték jóval kisebb a becsültnél, a mentés felülíródott.
with becsult as (
  select e.student_id,
         count(*) as feladat,
         count(*) filter (where e.status = 'correct') as jo,
         round(sum(
           case when e.status = 'correct' then
                  (case e.level when 1 then 5 when 2 then 10 else 20 end)
                  * (case e.hint when 1 then 0.5 when 2 then 0.25 else 1 end)
                  * (case when e.half then 0.5 else 1 end)
                when e.status = 'partial' then
                  (case e.level when 1 then 5 when 2 then 10 else 20 end) / 2.0
                else 0 end)) as becsult_xp,
         max(e.ts) as utolso_feladat
  from public.events e
  group by e.student_id
),
mentett as (
  select st.id, st.nick, st.state_at, st.in_stats,
         coalesce((st.state->>'clvl')::int, 1) as szint,
         coalesce((st.state->>'xp')::int, 0) as xp_most,
         coalesce((st.state->>'gold')::int, 0) as arany,
         coalesce((st.state->>'xp')::int, 0)
         + (select coalesce(sum(case when l = 1 then 200 when l = 2 then 300 when l = 3 then 400
                                     else least(1000, 600 + 50 * (l - 4)) end), 0)
            from generate_series(1, coalesce((st.state->>'clvl')::int, 1) - 1) l) as ossz_xp
  from public.students st
)
select m.nick, m.szint, m.xp_most, m.ossz_xp as mentett_ossz_xp,
       b.becsult_xp, b.feladat, b.jo, m.arany,
       round(100.0 * m.ossz_xp / nullif(b.becsult_xp, 0)) as szazalek,
       to_char(m.state_at at time zone 'Europe/Budapest', 'MM.DD HH24:MI') as utolso_mentes,
       to_char(b.utolso_feladat at time zone 'Europe/Budapest', 'MM.DD HH24:MI') as utolso_feladat
from mentett m join becsult b on b.student_id = m.id
where m.in_stats is not false
order by szazalek nulls last;

-- Lius napi bontásban, módonként (practice = gyakorlás, arena, gate = Küszöbőr-harc, trial = Próba)
-- Ha van 'gate' sor sok jó válasszal, akkor valószínűleg legyőzte a Küszöbőrt, vagyis 2. szintnél tartott.
select to_char(e.ts at time zone 'Europe/Budapest', 'MM.DD') as nap, e.mode,
       count(*) as feladat, count(*) filter (where e.status = 'correct') as jo,
       round(sum(case when e.status = 'correct' then
                   (case e.level when 1 then 5 when 2 then 10 else 20 end)
                   * (case e.hint when 1 then 0.5 when 2 then 0.25 else 1 end)
                   * (case when e.half then 0.5 else 1 end)
                 when e.status = 'partial' then (case e.level when 1 then 5 when 2 then 10 else 20 end) / 2.0
                 else 0 end)) as becsult_xp,
       to_char(min(e.ts) at time zone 'Europe/Budapest', 'HH24:MI') as tol,
       to_char(max(e.ts) at time zone 'Europe/Budapest', 'HH24:MI') as ig
from public.events e join public.students st on st.id = e.student_id
where st.nick = 'Lius_#PUFFAN'
group by 1, 2 order by 1, 2;
