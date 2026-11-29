-- ============================================================
-- Game Wallet — Supabase schema
-- Run this in the Supabase Dashboard: SQL Editor -> New query
-- -> paste -> Run. Then set NEXT_PUBLIC_SUPABASE_URL and
-- NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local / Vercel env vars.
-- ============================================================

-- Profiles: one row per user, holds the wallet balance.
-- id matches auth.users.id when using Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  phone text,
  balance numeric not null default 0,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Add Money requests. Status: pending / approved / rejected.
-- Money is credited to profiles.balance only when an admin
-- approves the deposit (after checking the TrxID).
create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  method text not null check (method in ('bkash', 'nagad', 'rocket')),
  amount numeric not null check (amount >= 50),
  trxid text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- Withdraw requests. Status: pending / approved / rejected.
-- The amount is held (deducted) at request time; rejecting refunds it.
create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  method text not null check (method in ('bkash', 'nagad', 'rocket')),
  amount numeric not null check (amount >= 250),
  number text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- Every finished game round.
create table if not exists public.game_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game text not null,
  bet numeric not null,
  result text not null,
  win_amount numeric not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (RLS) — starter policies.
-- These are a safe starting point for a prototype:
-- * Users can read/update only their own profile and rows.
-- * Users can insert their own deposits / withdrawals / game rows.
-- * Admins are handled with the Supabase SERVICE ROLE key on the
--   server (or a separate admin app) — do NOT give the anon key
--   admin powers. Before going live, add a policy that lets a user
--   with profiles.is_admin = true read/update all rows, and move
--   balance changes into a Postgres function / Edge Function so a
--   client can never credit its own balance directly.
-- ============================================================
alter table public.profiles enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.game_history enable row level security;

create policy "users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "users update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "users read own deposits" on public.deposits
  for select using (auth.uid() = user_id);
create policy "users insert own deposits" on public.deposits
  for insert with check (auth.uid() = user_id);

create policy "users read own withdrawals" on public.withdrawals
  for select using (auth.uid() = user_id);
create policy "users insert own withdrawals" on public.withdrawals
  for insert with check (auth.uid() = user_id);

create policy "users read own game history" on public.game_history
  for select using (auth.uid() = user_id);
create policy "users insert own game history" on public.game_history
  for insert with check (auth.uid() = user_id);
