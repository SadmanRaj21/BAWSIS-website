-- BAWSIS Supabase Schema & Row Level Security (RLS) Migration
-- Contract: docs/contracts.md (Section 4.2)
-- Task: P0-B-01 (Branch: part-b-infra)
--
-- Idempotent: Safe to re-run multiple times without failing on existing objects
-- or duplicating rows.
-- Security: Public clients (anon / authenticated) may only read published events
-- and submit new membership rows. Privileged reads/writes use SUPABASE_SERVICE_ROLE_KEY
-- server-side only (service_role bypasses RLS in Supabase).

begin;

-- Ensure gen_random_uuid() is available
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Events Table
-- Contract: events (id uuid pk, title text, event_date date, summary text,
--                   media_folder text, published bool)
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date,
  summary text,
  media_folder text,
  published boolean not null default false
);

create index if not exists idx_events_published_date
  on public.events (published, event_date desc);

-- ---------------------------------------------------------------------------
-- 2. Memberships Table
-- Contract: memberships (id uuid pk, full_name text, email text,
--                        institution text, role text, created_at timestamptz)
-- ---------------------------------------------------------------------------
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  institution text,
  role text,
  created_at timestamptz not null default now()
);

create index if not exists idx_memberships_created_at
  on public.memberships (created_at desc);

-- ---------------------------------------------------------------------------
-- 3. Row Level Security (RLS) & Least-Privilege Grants
-- ---------------------------------------------------------------------------
alter table public.events enable row level security;
alter table public.memberships enable row level security;

-- Least-privilege table grants for public client roles
revoke all on public.events from anon, authenticated;
grant select on public.events to anon, authenticated;

revoke all on public.memberships from anon, authenticated;
grant insert on public.memberships to anon, authenticated;

-- Public read access to published events only
drop policy if exists "events_public_read_published" on public.events;
create policy "events_public_read_published"
  on public.events
  for select
  to anon, authenticated
  using (published = true);

-- Public insert-only access to memberships (no SELECT/UPDATE/DELETE for anon/authenticated)
drop policy if exists "memberships_public_insert_only" on public.memberships;
create policy "memberships_public_insert_only"
  on public.memberships
  for insert
  to anon, authenticated
  with check (
    char_length(trim(full_name)) > 0
    and char_length(trim(email)) > 0
  );

commit;
