-- One-time subject pack purchases. Run this migration in Supabase SQL Editor.
create table if not exists public.learning_pack_purchases(
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.parent_profiles(id) on delete cascade,
 pack_code text not null check(pack_code in ('english_pack','maths_pack','reading_pack')),
 status text not null default 'active' check(status in ('active','refunded','revoked')),
 paystack_reference text not null unique,
 purchased_at timestamptz not null default now()
);
alter table public.learning_pack_purchases enable row level security;
drop policy if exists "Parents read own learning pack purchases" on public.learning_pack_purchases;
create policy "Parents read own learning pack purchases" on public.learning_pack_purchases for select using(parent_id=auth.uid());
-- Inserts and changes are server-only through the payment verification Edge Function.
