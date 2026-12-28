-- ONI'S Smart Start starter schema. Run in Supabase SQL Editor only after creating your project.
create extension if not exists pgcrypto;
create table if not exists public.parent_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 parent_name text not null default '',
 created_at timestamptz not null default now()
);
create table if not exists public.child_profiles (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.parent_profiles(id) on delete cascade,
 nickname text not null,
 age_band text not null check (age_band in ('2-3','4-5','5-6','7-8')),
 created_at timestamptz not null default now()
);
create table if not exists public.activity_progress (
 id uuid primary key default gen_random_uuid(),
 child_id uuid not null references public.child_profiles(id) on delete cascade,
 department text not null check (department in ('english','maths','reading')),
 activity_key text not null,
 completed_at timestamptz not null default now(),
 score integer not null default 0 check (score >= 0),
 unique(child_id, activity_key)
);
create table if not exists public.memberships (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.parent_profiles(id) on delete cascade,
 plan_code text not null check (plan_code in ('plus_monthly','plus_yearly','guided_learning')),
 status text not null default 'pending' check (status in ('pending','active','cancelled','expired')),
 starts_at timestamptz,
 ends_at timestamptz,
 paystack_reference text unique,
 created_at timestamptz not null default now()
);
create table if not exists public.payment_events (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.parent_profiles(id) on delete cascade,
 paystack_reference text not null unique,
 amount_kobo integer not null,
 currency text not null default 'NGN',
 status text not null default 'pending',
 created_at timestamptz not null default now()
);
alter table public.parent_profiles enable row level security;
alter table public.child_profiles enable row level security;
alter table public.activity_progress enable row level security;
alter table public.memberships enable row level security;
alter table public.payment_events enable row level security;
create policy "Parents can read own profile" on public.parent_profiles for select using (id = auth.uid());
create policy "Parents can insert own profile" on public.parent_profiles for insert with check (id = auth.uid());
create policy "Parents can update own profile" on public.parent_profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Parents manage own children" on public.child_profiles for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy "Parents manage progress for own children" on public.activity_progress for all using (exists(select 1 from public.child_profiles c where c.id=child_id and c.parent_id=auth.uid())) with check (exists(select 1 from public.child_profiles c where c.id=child_id and c.parent_id=auth.uid()));
create policy "Parents read own memberships" on public.memberships for select using (parent_id = auth.uid());
create policy "Parents read own payments" on public.payment_events for select using (parent_id = auth.uid());
-- Membership/payment writes must happen through trusted Edge Functions using server secrets, never from browser code.

-- Automatically create a parent profile when a new auth account is registered.
create or replace function public.handle_new_parent()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
 insert into public.parent_profiles (id, parent_name)
 values (new.id, coalesce(new.raw_user_meta_data->>'parent_name',''));
 return new;
end;
$$;
drop trigger if exists on_auth_user_created_parent on auth.users;
create trigger on_auth_user_created_parent
 after insert on auth.users
 for each row execute procedure public.handle_new_parent();

-- Child dashboard personalisation settings.
alter table public.child_profiles add column if not exists focus_department text not null default 'balanced' check (focus_department in ('english','maths','reading','balanced'));
alter table public.child_profiles add column if not exists weekly_target integer not null default 5 check (weekly_target between 1 and 20);

-- Private tutoring requests. A request is pending until the tutor confirms it.
create table if not exists public.tutoring_bookings (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null references public.parent_profiles(id) on delete cascade,
 child_id uuid not null references public.child_profiles(id) on delete cascade,
 subject text not null check (subject in ('English & phonics','Reading','Maths','Combined support')),
 lesson_mode text not null check (lesson_mode in ('Online','Home visit')),
 preferred_date date not null check (preferred_date >= current_date),
 preferred_time text not null,
 frequency text not null default 'One lesson',
 notes text not null default '',
 status text not null default 'pending' check (status in ('pending','confirmed','declined','cancelled')),
 tutor_response text not null default '',
 created_at timestamptz not null default now()
);
alter table public.tutoring_bookings enable row level security;
drop policy if exists "Parents can view own tutoring requests" on public.tutoring_bookings;
drop policy if exists "Parents can create own tutoring requests" on public.tutoring_bookings;
create policy "Parents can view own tutoring requests" on public.tutoring_bookings for select using (parent_id = auth.uid());
create policy "Parents can create own tutoring requests" on public.tutoring_bookings for insert with check (
 parent_id = auth.uid() and exists(select 1 from public.child_profiles c where c.id=child_id and c.parent_id=auth.uid())
);
-- Parents cannot confirm or alter booking status. Tutor-side management will be added through a protected admin workflow.

-- Tutor-only administration. Add the tutor's Auth user UUID to tutor_admins manually after creating the account.
create table if not exists public.tutor_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.tutor_admins enable row level security;
-- No browser policies: only the service-role Edge Function can inspect this allow-list.
create table if not exists public.tutor_availability (
 id uuid primary key default gen_random_uuid(),
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 lesson_mode text not null check (lesson_mode in ('Online','Home visit','Both')),
 status text not null default 'available' check (status in ('available','unavailable')),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 check (ends_at > starts_at)
);
alter table public.tutor_availability enable row level security;
-- Availability management is restricted to the protected tutor Edge Function.


-- ONI'S WAY early-access learning evidence. Also available as
-- supabase/onis-way-learning-tools-migration.sql for existing projects.
-- ONI'S WAY early-access learning evidence
create table if not exists public.child_learning_profiles (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  department text not null check (department in ('english','maths','reading')),
  skill text not null check (char_length(trim(skill)) between 2 and 120),
  starting_level text not null check (starting_level in ('confident','developing','needs_support','not_yet_observed')),
  evidence text not null default '' check (char_length(evidence) <= 600),
  assessed_at timestamptz not null default now(),
  unique(child_id, department, skill)
);
create table if not exists public.child_learning_records (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  record_type text not null check (record_type in ('activity','understanding_check')),
  department text not null check (department in ('english','maths','reading')),
  skill text not null check (char_length(trim(skill)) between 2 and 120),
  activity_key text,
  activity_title text not null default '' check (char_length(activity_title) <= 180),
  outcome text not null check (outcome in ('completed_first_try','completed_after_retry','independent','with_support','not_yet')),
  attempt_count integer not null default 0 check (attempt_count between 0 and 100),
  first_try_correct boolean,
  evidence text not null default '' check (char_length(evidence) <= 600),
  created_at timestamptz not null default now(),
  check (
    (record_type = 'activity' and outcome in ('completed_first_try','completed_after_retry') and attempt_count >= 1 and first_try_correct is not null)
    or
    (record_type = 'understanding_check' and outcome in ('independent','with_support','not_yet'))
  )
);
create index if not exists child_learning_profiles_child_idx on public.child_learning_profiles(child_id, department);
create index if not exists child_learning_records_child_idx on public.child_learning_records(child_id, created_at desc);
alter table public.child_learning_profiles enable row level security;
alter table public.child_learning_records enable row level security;
grant select, insert, update, delete on public.child_learning_profiles to authenticated;
grant select, insert, update, delete on public.child_learning_records to authenticated;
drop policy if exists "Parents manage learning profiles for own children" on public.child_learning_profiles;
create policy "Parents manage learning profiles for own children" on public.child_learning_profiles
for all to authenticated
using (exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())))
with check (exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())));
drop policy if exists "Parents read learning records for own children" on public.child_learning_records;
create policy "Parents read learning records for own children" on public.child_learning_records
for select to authenticated
using (exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())));
drop policy if exists "Parents add understanding checks for own children" on public.child_learning_records;
create policy "Parents add understanding checks for own children" on public.child_learning_records
for insert to authenticated
with check (
  record_type = 'understanding_check'
  and exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid()))
);

-- Grandfather early-access families and permit future premium access.
create table if not exists public.early_access_entitlements (
 user_id uuid primary key references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now(),
 grant_reason text not null default 'ONI''S WAY early-access launch'
);
alter table public.early_access_entitlements enable row level security;
grant select on public.early_access_entitlements to authenticated;
drop policy if exists "Parents can view their own early access" on public.early_access_entitlements;
create policy "Parents can view their own early access" on public.early_access_entitlements
for select to authenticated using (user_id = (select auth.uid()));
insert into public.early_access_entitlements(user_id)
select id from public.parent_profiles on conflict (user_id) do nothing;
create or replace function public.handle_new_parent()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
 insert into public.parent_profiles (id, parent_name)
 values (new.id, coalesce(new.raw_user_meta_data->>'parent_name',''));
 insert into public.early_access_entitlements(user_id)
 values (new.id) on conflict (user_id) do nothing;
 return new;
end;
$$;

-- Learning tools remain available to launch-cohort families or active premium members.
drop policy if exists "Parents manage learning profiles for own children" on public.child_learning_profiles;
create policy "Parents manage learning profiles for own children" on public.child_learning_profiles
for all to authenticated
using (exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid())) and (exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid())) or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())))
with check (exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid())) and (exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid())) or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())));
drop policy if exists "Parents read learning records for own children" on public.child_learning_records;
create policy "Parents read learning records for own children" on public.child_learning_records for select to authenticated
using (exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid())) and (exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid())) or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())));
drop policy if exists "Parents add understanding checks for own children" on public.child_learning_records;
create policy "Parents add understanding checks for own children" on public.child_learning_records for insert to authenticated
with check (record_type='understanding_check' and exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid())) and (exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid())) or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())));
drop policy if exists "Parents record completed activities for own children" on public.child_learning_records;
create policy "Parents record completed activities for own children" on public.child_learning_records for insert to authenticated
with check (record_type='activity' and exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid())) and (exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid())) or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())));

drop policy if exists "Parents add understanding checks for own children" on public.child_learning_records;
drop policy if exists "Parents record completed activities for own children" on public.child_learning_records;
create policy "Parents insert learning records for own children" on public.child_learning_records
for insert to authenticated
with check (
 record_type in ('activity','understanding_check')
 and exists (select 1 from public.child_profiles c where c.id=child_id and c.parent_id=(select auth.uid()))
 and (
  exists (select 1 from public.early_access_entitlements e where e.user_id=(select auth.uid()))
  or exists (select 1 from public.memberships m where m.parent_id=(select auth.uid()) and m.status='active' and m.ends_at>now())
 )
);

revoke all on table public.child_learning_profiles from anon;
revoke all on table public.child_learning_records from anon;
revoke all on table public.early_access_entitlements from anon;
grant select, insert, update, delete on table public.child_learning_profiles to authenticated;
grant select, insert, update, delete on table public.child_learning_records to authenticated;
grant select on table public.early_access_entitlements to authenticated;
