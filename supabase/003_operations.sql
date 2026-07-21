-- Operations support tables for Tasty Bites Restaurant
-- Covers inventory, staff, reports, and AI assistant logs.

create extension if not exists pgcrypto;

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  item_name text not null,
  sku text unique,
  category text,
  quantity numeric(12, 2) not null default 0,
  unit text not null default 'pcs',
  supplier text,
  cost_per_unit numeric(12, 2) not null default 0,
  low_stock_threshold numeric(12, 2) not null default 10,
  status text not null default 'active' check (status in ('active', 'low_stock', 'out_of_stock', 'inactive')),
  last_restocked_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inventory_items_name_idx on public.inventory_items using btree (item_name);
create index if not exists inventory_items_status_idx on public.inventory_items using btree (status);
create index if not exists inventory_items_supplier_idx on public.inventory_items using btree (supplier);

create or replace function public.set_inventory_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists inventory_items_updated_at on public.inventory_items;
create trigger inventory_items_updated_at
before update on public.inventory_items
for each row
execute function public.set_inventory_items_updated_at();

alter table public.inventory_items enable row level security;

drop policy if exists "Authenticated users can read inventory items" on public.inventory_items;
create policy "Authenticated users can read inventory items"
on public.inventory_items
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert inventory items" on public.inventory_items;
create policy "Authenticated users can insert inventory items"
on public.inventory_items
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update inventory items" on public.inventory_items;
create policy "Authenticated users can update inventory items"
on public.inventory_items
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete inventory items" on public.inventory_items;
create policy "Authenticated users can delete inventory items"
on public.inventory_items
for delete
to authenticated
using (true);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  inventory_item_id uuid not null references public.inventory_items(id) on delete cascade,
  movement_type text not null check (movement_type in ('purchase', 'usage', 'adjustment', 'waste', 'transfer')),
  quantity numeric(12, 2) not null,
  reference text,
  notes text,
  created_by_email text,
  created_at timestamptz not null default now()
);

create index if not exists inventory_movements_item_idx on public.inventory_movements using btree (inventory_item_id);
create index if not exists inventory_movements_type_idx on public.inventory_movements using btree (movement_type);

alter table public.inventory_movements enable row level security;

drop policy if exists "Authenticated users can read inventory movements" on public.inventory_movements;
create policy "Authenticated users can read inventory movements"
on public.inventory_movements
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert inventory movements" on public.inventory_movements;
create policy "Authenticated users can insert inventory movements"
on public.inventory_movements
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update inventory movements" on public.inventory_movements;
create policy "Authenticated users can update inventory movements"
on public.inventory_movements
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete inventory movements" on public.inventory_movements;
create policy "Authenticated users can delete inventory movements"
on public.inventory_movements
for delete
to authenticated
using (true);

create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  email text unique,
  phone text unique,
  shift text,
  status text not null default 'active' check (status in ('active', 'off_duty', 'on_leave', 'inactive')),
  avatar_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists staff_members_name_idx on public.staff_members using btree (full_name);
create index if not exists staff_members_position_idx on public.staff_members using btree (position);
create index if not exists staff_members_status_idx on public.staff_members using btree (status);

create or replace function public.set_staff_members_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists staff_members_updated_at on public.staff_members;
create trigger staff_members_updated_at
before update on public.staff_members
for each row
execute function public.set_staff_members_updated_at();

alter table public.staff_members enable row level security;

drop policy if exists "Authenticated users can read staff members" on public.staff_members;
create policy "Authenticated users can read staff members"
on public.staff_members
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert staff members" on public.staff_members;
create policy "Authenticated users can insert staff members"
on public.staff_members
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update staff members" on public.staff_members;
create policy "Authenticated users can update staff members"
on public.staff_members
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete staff members" on public.staff_members;
create policy "Authenticated users can delete staff members"
on public.staff_members
for delete
to authenticated
using (true);

create table if not exists public.report_snapshots (
  id uuid primary key default gen_random_uuid(),
  report_period text not null check (report_period in ('daily', 'weekly', 'monthly')),
  period_start date not null,
  period_end date not null,
  total_sales numeric(12, 2) not null default 0,
  orders_count integer not null default 0,
  reservations_count integer not null default 0,
  best_selling_item text,
  peak_hour text,
  notes text,
  created_by_email text,
  created_at timestamptz not null default now()
);

create index if not exists report_snapshots_period_idx on public.report_snapshots using btree (report_period, period_start desc);

alter table public.report_snapshots enable row level security;

drop policy if exists "Authenticated users can read report snapshots" on public.report_snapshots;
create policy "Authenticated users can read report snapshots"
on public.report_snapshots
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert report snapshots" on public.report_snapshots;
create policy "Authenticated users can insert report snapshots"
on public.report_snapshots
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update report snapshots" on public.report_snapshots;
create policy "Authenticated users can update report snapshots"
on public.report_snapshots
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete report snapshots" on public.report_snapshots;
create policy "Authenticated users can delete report snapshots"
on public.report_snapshots
for delete
to authenticated
using (true);

create table if not exists public.ai_assistant_logs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  context_summary text,
  created_by_email text,
  created_at timestamptz not null default now()
);

create index if not exists ai_assistant_logs_created_at_idx on public.ai_assistant_logs using btree (created_at desc);

alter table public.ai_assistant_logs enable row level security;

drop policy if exists "Authenticated users can read ai assistant logs" on public.ai_assistant_logs;
create policy "Authenticated users can read ai assistant logs"
on public.ai_assistant_logs
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert ai assistant logs" on public.ai_assistant_logs;
create policy "Authenticated users can insert ai assistant logs"
on public.ai_assistant_logs
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update ai assistant logs" on public.ai_assistant_logs;
create policy "Authenticated users can update ai assistant logs"
on public.ai_assistant_logs
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete ai assistant logs" on public.ai_assistant_logs;
create policy "Authenticated users can delete ai assistant logs"
on public.ai_assistant_logs
for delete
to authenticated
using (true);
