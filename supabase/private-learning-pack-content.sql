create table if not exists public.learning_pack_content (
  pack_code text primary key check (pack_code ~ '^(english|maths|reading|bonus)_(2_3|3_4|4_5|5_6|6_7|7_8)$'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.learning_pack_content enable row level security;
revoke all on table public.learning_pack_content from public, anon, authenticated;
grant all on table public.learning_pack_content to service_role;

comment on table public.learning_pack_content is 'Private premium learning pack payloads. Read only by the entitlement-checked Edge Function.';
