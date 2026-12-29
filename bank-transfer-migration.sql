-- Run once in the Supabase SQL Editor. Replace the three values first.
create table if not exists public.tutor_bank_details (
 id int primary key default 1 check (id=1),
 bank_name text not null, account_name text not null, account_number text not null
);
alter table public.tutor_bank_details enable row level security;
drop policy if exists "Signed-in users can read bank details" on public.tutor_bank_details;
create policy "Signed-in users can read bank details" on public.tutor_bank_details for select to authenticated using (true);
grant select on public.tutor_bank_details to authenticated;
insert into public.tutor_bank_details values (1,'YOUR BANK','YOUR ACCOUNT NAME','YOUR ACCOUNT NUMBER')
on conflict (id) do update set bank_name=excluded.bank_name, account_name=excluded.account_name, account_number=excluded.account_number;
