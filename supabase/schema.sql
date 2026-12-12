-- Haultrex Logistics — Supabase PostgreSQL Schema
-- Run this script once in your Supabase SQL Editor.

create table if not exists public.shipments (
  id text primary key,
  tracking text not null unique,
  created text not null,
  status text not null,
  mode text not null,
  carrier text not null default '',
  sender text not null default '',
  sender_email text not null default '',
  sender_phone text not null default '',
  origin_street text not null default '',
  origin_city text not null default '',
  origin_region text not null default '',
  origin_postal text not null default '',
  origin_country text not null default '',
  recipient text not null default '',
  recipient_email text not null default '',
  recipient_phone text not null default '',
  destination_street text not null default '',
  destination_city text not null default '',
  destination_region text not null default '',
  destination_postal text not null default '',
  destination_country text not null default '',
  cargo text not null default '',
  packages text not null default '1',
  weight text not null default '',
  dimensions text not null default '',
  pickup text not null default '',
  estimated text not null default '',
  custom_fee text not null default '0.00',
  total text not null default '0.00',
  paid text not null default '0.00',
  payment_method text not null default '',
  payment_reference text not null default '',
  payment_status text not null default 'Pending',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_shipments_tracking on public.shipments (tracking);

create table if not exists public.tracking_updates (
  id text primary key,
  shipment_id text not null references public.shipments(id) on delete cascade,
  status text not null,
  location text not null default '',
  description text not null default '',
  timestamp timestamptz not null default now()
);

create index if not exists idx_tracking_updates_shipment_id on public.tracking_updates (shipment_id, timestamp desc);

create table if not exists public.email_drafts (
  id text primary key,
  shipment_id text references public.shipments(id) on delete set null,
  tracking text not null default '',
  recipient text not null default '',
  subject text not null default '',
  body text not null default '',
  updated timestamptz not null default now()
);

alter table public.shipments enable row level security;
alter table public.tracking_updates enable row level security;
alter table public.email_drafts enable row level security;

-- Client-side SPA policies using VITE_SUPABASE_ANON_KEY.
-- Note: Replace "using (true)" write policies with authenticated role checks once Supabase Auth is enabled for /admin.
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'shipments' and policyname = 'Allow spa access shipments'
  ) then
    create policy "Allow spa access shipments" on public.shipments for all using (true) with check (true);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'tracking_updates' and policyname = 'Allow spa access tracking_updates'
  ) then
    create policy "Allow spa access tracking_updates" on public.tracking_updates for all using (true) with check (true);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'email_drafts' and policyname = 'Allow spa access email_drafts'
  ) then
    create policy "Allow spa access email_drafts" on public.email_drafts for all using (true) with check (true);
  end if;
end $$;
