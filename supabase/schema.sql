-- CloudWise public, read-only share links and anonymous scenario inserts.
-- Apply in the Supabase SQL editor for a dedicated hackathon project.
create extension if not exists pgcrypto;
create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  workload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.scenarios enable row level security;
-- Supabase projects may grant broad default privileges to Data API roles.
-- Remove those first, then expose only the operations the app uses.
revoke all on table public.scenarios from anon, authenticated;
grant select, insert on public.scenarios to anon;
drop policy if exists "Anyone can view shared scenarios" on public.scenarios;
create policy "Anyone can view shared scenarios" on public.scenarios for select to anon using (true);
drop policy if exists "Anyone can create scenarios" on public.scenarios;
create policy "Anyone can create scenarios" on public.scenarios for insert to anon with check (true);
