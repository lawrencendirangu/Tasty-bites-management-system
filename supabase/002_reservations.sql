-- Reservations table for Tasty Bites Restaurant
-- This table is ready for API-driven reservation creation using the logged-in user's email.

create extension if not exists pgcrypto;

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  reservation_date date not null,
  reservation_time time not null,
  guests integer not null check (guests > 0),
  table_assignment text,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_by_email text not null,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reservations_date_idx on public.reservations using btree (reservation_date);
create index if not exists reservations_status_idx on public.reservations using btree (status);
create index if not exists reservations_created_by_email_idx on public.reservations using btree (created_by_email);

create or replace function public.set_reservations_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reservations_updated_at on public.reservations;
create trigger reservations_updated_at
before update on public.reservations
for each row
execute function public.set_reservations_updated_at();

alter table public.reservations enable row level security;

drop policy if exists "Authenticated users can read reservations" on public.reservations;
create policy "Authenticated users can read reservations"
on public.reservations
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert reservations" on public.reservations;
create policy "Authenticated users can insert reservations"
on public.reservations
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update reservations" on public.reservations;
create policy "Authenticated users can update reservations"
on public.reservations
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete reservations" on public.reservations;
create policy "Authenticated users can delete reservations"
on public.reservations
for delete
to authenticated
using (true);
