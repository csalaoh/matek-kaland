-- Matek-kaland v1.11m – kuponok: a tanítási szünetekben nem fogy az idejük, legfeljebb 3 nyitott kupon,
-- a fölöttieket a diák visszaválthatja (AP-ra vagy az Osztálykasszába). Laci döntése, dec. 16.
-- Futtatás: Supabase → SQL Editor → az egész fájl. Többször is futtatható.

alter table public.coupons add column if not exists returned_at timestamptz;

-- lejárat: létrehozás + 21 nap, és ami ebből tanítási szünetre esik, azzal kitolódik (2026/27-es tanév rendje)
create or replace function public.mk_coupon_exp(p_created timestamptz) returns timestamptz
language plpgsql stable set search_path = '' as $$
declare e timestamptz := p_created + interval '21 days'; b record;
begin
  for b in select * from (values
      (timestamp '2026-12-19 00:00' at time zone 'Europe/Budapest', timestamp '2027-01-04 00:00' at time zone 'Europe/Budapest'),
      (timestamp '2027-03-25 00:00' at time zone 'Europe/Budapest', timestamp '2027-04-05 00:00' at time zone 'Europe/Budapest')
    ) v(s, t) order by s loop
    if p_created < b.t and e > b.s then e := e + (b.t - greatest(b.s, p_created)); end if;
  end loop;
  return e;
end $$;

create or replace function public.mk_coupon_live(c public.coupons) returns boolean
language sql stable set search_path = '' as $$
  select c.redeemed_at is null and c.converted_at is null
     and (coalesce(c.priv_id,'') in ('k8','k9') or now() < public.mk_coupon_exp(c.created_at))
$$;

-- visszaváltás: csak élő, nem kért, nem nyomtatott kupon, és csak ha a diáknál 3-nál több nyitott kupon van
create or replace function public.student_coupon_return(p_token uuid, p_cid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.mk_student(p_token); c public.coupons; n int;
begin
  select * into c from public.coupons where student_id = sid and cid = p_cid for update;
  if c.cid is null then raise exception 'not_synced'; end if;
  if not public.mk_coupon_live(c) or coalesce(c.priv_id,'') in ('k8','k9') or c.use_req_at is not null then raise exception 'not_live'; end if;
  select count(*) into n from public.coupons x
   where x.student_id = sid and public.mk_coupon_live(x) and coalesce(x.priv_id,'') not in ('k8','k9');
  if n <= 3 then raise exception 'not_over'; end if;
  update public.coupons set converted_at = now(), returned_at = now() where student_id = sid and cid = p_cid;
  return public.mk_payload(sid);
end $$;

revoke all on function public.mk_coupon_exp(timestamptz) from public, anon, authenticated;
revoke all on function public.student_coupon_return(uuid, text) from public;
grant execute on function public.student_coupon_return(uuid, text) to anon, authenticated;

-- ellenőrzés: kinél van most 3-nál több nyitott kupon
select st.nick, count(*) as nyitott_kupon
from public.coupons c join public.students st on st.id = c.student_id
where public.mk_coupon_live(c) and coalesce(c.priv_id,'') not in ('k8','k9')
group by st.nick having count(*) > 3 order by 2 desc;
