-- ONI'S Smart Start: child sessions and workflow recovery.
-- Run only after reviewing this migration. It does not change existing RLS policies.
alter table public.tutoring_bookings
  add column if not exists zoom_creation_started_at timestamptz,
  add column if not exists payment_email_started_at timestamptz,
  add column if not exists payment_email_recovery_claimed_at timestamptz;

create table if not exists public.child_access_pairings (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(id) on delete cascade,
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  code_hash text not null unique,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.child_access_sessions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(id) on delete cascade,
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create index if not exists child_access_pairings_expiry_idx
  on public.child_access_pairings(expires_at) where consumed_at is null;
create index if not exists child_access_sessions_child_idx
  on public.child_access_sessions(child_id, expires_at) where revoked_at is null;

alter table public.child_access_pairings enable row level security;
alter table public.child_access_sessions enable row level security;

-- No browser role can read or mutate pairing codes or child sessions.
revoke all on public.child_access_pairings from anon, authenticated, public;
revoke all on public.child_access_sessions from anon, authenticated, public;
grant all on public.child_access_pairings to service_role;
grant all on public.child_access_sessions to service_role;

-- Recovery indexes only; no policy, grant, or existing trigger is replaced.
create index if not exists tutoring_bookings_stale_zoom_idx
  on public.tutoring_bookings(zoom_creation_started_at)
  where zoom_creation_status = 'creating';
create index if not exists tutoring_bookings_stale_email_idx
  on public.tutoring_bookings(payment_email_started_at)
  where payment_email_status = 'sending';
