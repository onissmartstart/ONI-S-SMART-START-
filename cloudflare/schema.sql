-- ONI'S Smart Start database. Safe to run again: it never changes or removes anything that already exists.
-- Times are UTC text such as 2026-12-31T09:30:00.000Z. Amounts are in kobo (₦1 = 100 kobo).
create table if not exists parents (
 id text primary key,
 email text not null unique, -- always lower case
 name text not null default '',
 password_hash text, -- sealed by the server's LOGIN_KEY, never the password itself
 old_salt text, -- only for families from the old website, until their first login here
 pin_hash text,
 created_at text not null
);
create table if not exists sessions (
 token_hash text primary key,
 parent_id text not null references parents(id) on delete cascade,
 expires_at text not null
);
-- Codes emailed to someone creating an account or choosing a new password.
create table if not exists login_codes (
 ticket_hash text primary key,
 email text not null,
 code_hash text not null,
 tries integer not null default 0,
 expires_at text not null
);
create index if not exists login_codes_email on login_codes(email);
create table if not exists children (
 id text primary key,
 parent_id text not null references parents(id) on delete cascade,
 nickname text not null check (length(nickname) between 1 and 30),
 age_band text not null check (age_band in ('2-3','3-4','4-5','5-6','6-7','7-8')),
 focus_department text not null default 'balanced' check (focus_department in ('english','maths','reading','balanced')),
 weekly_target integer not null default 5 check (weekly_target between 1 and 20),
 created_at text not null
);
create index if not exists children_parent on children(parent_id, created_at);

-- A child's own tablet or phone, connected with a one-time code.
create table if not exists device_codes (
 code_hash text primary key,
 parent_id text not null references parents(id) on delete cascade,
 child_id text not null references children(id) on delete cascade,
 expires_at text not null
);
create index if not exists device_codes_child on device_codes(child_id);
create table if not exists devices (
 id text primary key,
 token_hash text not null unique,
 parent_id text not null references parents(id) on delete cascade,
 child_id text not null references children(id) on delete cascade,
 created_at text not null,
 last_seen_at text not null,
 expires_at text not null
);
create index if not exists devices_parent on devices(parent_id, created_at);
create index if not exists devices_child on devices(child_id);

-- Learning
create table if not exists progress (
 child_id text not null references children(id) on delete cascade,
 activity_key text not null,
 department text not null check (department in ('english','maths','reading')),
 completed_at text not null,
 primary key (child_id, activity_key)
) without rowid;
create table if not exists learning_records (
 id integer primary key,
 child_id text not null references children(id) on delete cascade,
 record_type text not null check (record_type in ('activity','understanding_check')),
 department text not null check (department in ('english','maths','reading')),
 skill text not null check (length(skill) between 1 and 120),
 activity_key text,
 activity_title text not null default '' check (length(activity_title) <= 180),
 outcome text not null check (outcome in ('completed_first_try','completed_after_retry','independent','with_support','not_yet')),
 attempt_count integer not null default 0 check (attempt_count between 0 and 100),
 first_try_correct integer,
 evidence text not null default '' check (length(evidence) <= 600),
 created_at text not null
);
create index if not exists learning_records_child on learning_records(child_id, record_type, created_at);
create table if not exists learning_profiles (
 child_id text not null references children(id) on delete cascade,
 department text not null check (department in ('english','maths','reading')),
 skill text not null check (length(skill) between 1 and 120),
 starting_level text not null check (starting_level in ('confident','developing','needs_support','not_yet_observed')),
 evidence text not null default '' check (length(evidence) <= 600),
 assessed_at text not null,
 primary key (child_id, department, skill)
) without rowid;
create table if not exists badges (
 child_id text not null references children(id) on delete cascade,
 badge_code text not null,
 title text not null,
 description text not null,
 awarded_at text not null,
 primary key (child_id, badge_code)
) without rowid;

-- Paid lessons, and who has paid. Parents pay by bank transfer and the owner confirms each payment.
create table if not exists packs (
 pack_code text primary key,
 age_band text not null check (age_band in ('2-3','3-4','4-5','5-6','6-7','7-8')),
 content text not null check (json_valid(content)),
 is_published integer not null default 1,
 updated_at text not null
);
create table if not exists payments (
 id text primary key,
 parent_id text not null references parents(id) on delete cascade,
 purchase_type text not null check (purchase_type in ('membership','pack')),
 item_code text not null,
 amount_kobo integer not null check (amount_kobo > 0),
 reference text not null unique,
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 review_note text,
 created_at text not null,
 reviewed_at text
);
create unique index if not exists payments_one_open on payments(parent_id, item_code) where status = 'pending';
create index if not exists payments_parent on payments(parent_id, created_at);
create index if not exists payments_created on payments(created_at);
create table if not exists memberships (
 payment_id text primary key references payments(id),
 parent_id text not null references parents(id) on delete cascade,
 plan_code text not null check (plan_code in ('plus_monthly','plus_six_months','plus_yearly')),
 starts_at text not null,
 ends_at text not null
);
create index if not exists memberships_parent on memberships(parent_id, ends_at);
create table if not exists pack_purchases (
 parent_id text not null references parents(id) on delete cascade,
 pack_code text not null,
 payment_id text not null references payments(id),
 purchased_at text not null,
 primary key (parent_id, pack_code)
) without rowid;
-- The one account parents pay into.
create table if not exists bank_account (
 id integer primary key check (id = 1),
 bank_name text not null,
 account_name text not null,
 account_number text not null
);

-- Tutoring
create table if not exists slots (
 id text primary key,
 starts_at text not null,
 ends_at text not null check (ends_at > starts_at),
 lesson_mode text not null check (lesson_mode in ('Online','Home visit','Both')),
 status text not null default 'available' check (status in ('available','unavailable'))
);
create index if not exists slots_open on slots(status, starts_at);
create table if not exists bookings (
 id text primary key,
 parent_id text not null references parents(id) on delete cascade,
 child_id text not null references children(id) on delete cascade,
 slot_id text references slots(id) on delete set null,
 subject text not null check (subject in ('English & phonics','Reading','Maths','Combined support')),
 lesson_mode text not null check (lesson_mode in ('Online','Home visit')),
 preferred_date text not null,
 preferred_time text not null,
 lesson_duration_minutes integer not null check (lesson_duration_minutes in (30,45,60,90,120)),
 frequency text not null,
 notes text not null default '',
 status text not null default 'pending' check (status in ('pending','awaiting_payment','confirmed','declined')),
 tutor_response text not null default '',
 tutoring_fee_kobo integer,
 zoom_url text,
 email_status text not null default 'not_sent' check (email_status in ('not_sent','sent','failed')),
 created_at text not null
);
create index if not exists bookings_parent on bookings(parent_id, created_at);
create index if not exists bookings_child on bookings(child_id);
create index if not exists bookings_slot on bookings(slot_id);

-- Counts tries at codes and PINs, so nobody can keep guessing.
create table if not exists attempts (
 bucket text not null,
 started integer not null,
 tries integer not null,
 primary key (bucket, started)
) without rowid;
