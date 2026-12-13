-- Yemish: umumiy baza. Jadvallarga faqat Edge Function (service role) kiradi; brauzer to'g'ridan-to'g'ri kira olmaydi.
create table if not exists public.ishtirokchi (
  id text primary key, rol text not null check (rol in ('boshqaruv','yiguvchi','restoran','toyxona','fermer')), nom text not null,
  telefon text not null default '', manzil text not null default '', lat double precision, lng double precision,
  kod text not null unique, faol boolean not null default true);
create table if not exists public.idish (
  id text primary key, manba text not null references public.ishtirokchi(id), toifa text not null check (toifa in ('non','sabzavot','ovqat')),
  litr double precision not null check (litr > 0), tara double precision not null check (tara >= 0), faol boolean not null default true);
create table if not exists public.sozlama (kalit text primary key, qiymat jsonb not null);
-- faqat qo'shiladigan jurnal: hech narsa o'chirilmaydi, xato yozuv "bekor" voqeasi bilan yopiladi
create table if not exists public.voqea (
  n bigint generated always as identity primary key, id text not null unique, vaqt bigint not null, kelgan bigint not null,
  kim text not null references public.ishtirokchi(id), tur text not null, manba text, oluvchi text, data jsonb not null default '{}');

alter table public.ishtirokchi enable row level security;
alter table public.idish enable row level security;
alter table public.sozlama enable row level security;
alter table public.voqea enable row level security;
revoke all on public.ishtirokchi, public.idish, public.sozlama, public.voqea from anon, authenticated;
grant select, insert, update on public.ishtirokchi, public.idish, public.sozlama, public.voqea to service_role;

-- birinchi boshqaruv havolasi: kod shu yerda tasodifiy yaratiladi, repoga tushmaydi
insert into public.ishtirokchi (id, rol, nom, kod)
select 'B1', 'boshqaruv', 'Boshqaruv', substr(k, 1, 4) || '-' || substr(k, 5, 4) || '-' || substr(k, 9, 4)
from (select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(extensions.gen_random_bytes(1), 0) % 31, 1), '') as k from generate_series(1, 12)) t
on conflict (id) do nothing;
