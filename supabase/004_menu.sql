-- Menu items table for Tasty Bites Restaurant
-- Supports API-driven create/update/delete for menu management.

create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(12, 2) not null default 0,
  available boolean not null default true,
  sold_out boolean not null default false,
  image_url text not null,
  description text,
  popular_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_name_idx on public.menu_items using btree (name);
create index if not exists menu_items_category_idx on public.menu_items using btree (category);
create index if not exists menu_items_available_idx on public.menu_items using btree (available);

create or replace function public.set_menu_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists menu_items_updated_at on public.menu_items;
create trigger menu_items_updated_at
before update on public.menu_items
for each row
execute function public.set_menu_items_updated_at();

alter table public.menu_items enable row level security;

drop policy if exists "Authenticated users can read menu items" on public.menu_items;
create policy "Authenticated users can read menu items"
on public.menu_items
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert menu items" on public.menu_items;
create policy "Authenticated users can insert menu items"
on public.menu_items
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update menu items" on public.menu_items;
create policy "Authenticated users can update menu items"
on public.menu_items
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete menu items" on public.menu_items;
create policy "Authenticated users can delete menu items"
on public.menu_items
for delete
to authenticated
using (true);
