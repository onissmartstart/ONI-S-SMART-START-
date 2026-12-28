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

drop policy if exists "Parents record completed activities for own children" on public.child_learning_records;
create policy "Parents record completed activities for own children" on public.child_learning_records
for insert to authenticated
with check (
  record_type = 'activity'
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
