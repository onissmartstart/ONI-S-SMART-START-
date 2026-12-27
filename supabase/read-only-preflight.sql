-- READ-ONLY preflight for ONI'S Smart Start.
-- Safe to run in Supabase SQL Editor: SELECT statements only. No schema or data changes.

-- 1) Confirm the relevant tables and columns currently present.
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'tutoring_bookings',
    'tutor_availability',
    'payment_events',
    'memberships',
    'learning_pack_purchases',
    'parent_profiles',
    'child_profiles',
    'tutor_admins'
  )
order by table_name, ordinal_position;

-- 2) Show existing booking status values and counts.
select status, count(*) as row_count
from public.tutoring_bookings
group by status
order by status;

-- 3) Show all constraints on the booking and payment tables.
select
  conrelid::regclass as table_name,
  conname as constraint_name,
  contype as constraint_type,
  pg_get_constraintdef(oid) as definition
from pg_constraint
where connamespace = 'public'::regnamespace
  and conrelid::regclass::text in ('tutoring_bookings', 'payment_events')
order by table_name, constraint_name;

-- 4) Show RLS status and existing policies. This does not alter them.
select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as force_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'tutoring_bookings',
    'tutor_availability',
    'payment_events',
    'memberships',
    'learning_pack_purchases'
  )
order by c.relname;

select tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'tutoring_bookings',
    'tutor_availability',
    'payment_events',
    'memberships',
    'learning_pack_purchases'
  )
order by tablename, policyname;

-- 5) Show function security settings, grants and definitions for booking RPCs.
select
  p.oid::regprocedure as function_signature,
  p.prosecdef as security_definer,
  p.proconfig as function_settings,
  p.proacl as function_acl,
  pg_get_functiondef(p.oid) as function_definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'request_tutoring_slot',
    'release_declined_tutoring_slot'
  )
order by p.proname, p.oid;

-- 6) Show triggers attached to tutoring bookings.
select
  t.tgname as trigger_name,
  pg_get_triggerdef(t.oid) as trigger_definition
from pg_trigger t
where t.tgrelid = 'public.tutoring_bookings'::regclass
  and not t.tgisinternal
order by t.tgname;

-- 7) Show table grants for the sensitive workflow tables.
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'tutoring_bookings',
    'tutor_availability',
    'payment_events',
    'memberships',
    'learning_pack_purchases'
  )
order by table_name, grantee, privilege_type;
