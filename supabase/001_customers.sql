-- Customer database for Tasty Bites Restaurant
-- Start here before connecting reservations, loyalty, and reporting.

create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text unique,
  email text unique,
  total_visits integer not null default 0,
  total_spending numeric(12, 2) not null default 0,
  favorite_items text[] not null default '{}'::text[],
  loyalty_points integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_full_name_idx on public.customers using btree (full_name);
create index if not exists customers_phone_idx on public.customers using btree (phone);
create index if not exists customers_email_idx on public.customers using btree (email);
create index if not exists customers_loyalty_points_idx on public.customers using btree (loyalty_points desc);
create index if not exists customers_total_spending_idx on public.customers using btree (total_spending desc);

create or replace function public.set_customers_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at
before update on public.customers
for each row
execute function public.set_customers_updated_at();

alter table public.customers enable row level security;

drop policy if exists "Authenticated users can read customers" on public.customers;
create policy "Authenticated users can read customers"
on public.customers
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert customers" on public.customers;
create policy "Authenticated users can insert customers"
on public.customers
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update customers" on public.customers;
create policy "Authenticated users can update customers"
on public.customers
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete customers" on public.customers;
create policy "Authenticated users can delete customers"
on public.customers
for delete
to authenticated
using (true);
