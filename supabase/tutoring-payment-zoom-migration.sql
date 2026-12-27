-- Tutoring payments and Zoom automation.
-- This migration adds workflow data only. It does not drop, replace, or weaken any RLS policy.
alter table public.tutoring_bookings
  add column if not exists zoom_url text,
  add column if not exists tutoring_fee_kobo integer,
  add column if not exists payment_status text not null default 'unpaid',
  add column if not exists paystack_reference text,
  add column if not exists zoom_meeting_id text,
  add column if not exists zoom_creation_status text not null default 'not_started',
  add column if not exists payment_email_status text not null default 'not_sent';

alter table public.tutoring_bookings
  drop constraint if exists tutoring_bookings_status_check;
alter table public.tutoring_bookings
  add constraint tutoring_bookings_status_check
  check (status in ('pending','awaiting_payment','confirmed','declined','cancelled'));

alter table public.tutoring_bookings
  drop constraint if exists tutoring_bookings_payment_status_check;
alter table public.tutoring_bookings
  add constraint tutoring_bookings_payment_status_check
  check (payment_status in ('unpaid','pending','paid','failed'));

alter table public.tutoring_bookings
  drop constraint if exists tutoring_bookings_zoom_creation_status_check;
alter table public.tutoring_bookings
  add constraint tutoring_bookings_zoom_creation_status_check
  check (zoom_creation_status in ('not_started','creating','created','failed'));

alter table public.tutoring_bookings
  drop constraint if exists tutoring_bookings_payment_email_status_check;
alter table public.tutoring_bookings
  add constraint tutoring_bookings_payment_email_status_check
  check (payment_email_status in ('not_sent','sending','sent','failed'));

alter table public.tutoring_bookings
  drop constraint if exists tutoring_bookings_tutoring_fee_kobo_check;
alter table public.tutoring_bookings
  add constraint tutoring_bookings_tutoring_fee_kobo_check
  check (tutoring_fee_kobo is null or tutoring_fee_kobo > 0);

create unique index if not exists tutoring_bookings_paystack_reference_uidx
  on public.tutoring_bookings(paystack_reference)
  where paystack_reference is not null;

alter table public.payment_events
  add column if not exists booking_id uuid references public.tutoring_bookings(id) on delete set null,
  add column if not exists authorization_url text;

create index if not exists payment_events_booking_id_idx
  on public.payment_events(booking_id);

comment on column public.tutoring_bookings.tutoring_fee_kobo is 'Tutor-approved fee for this booking, stored in kobo.';
comment on column public.tutoring_bookings.payment_status is 'Payment state updated only by trusted server-side payment functions.';
comment on column public.tutoring_bookings.zoom_url is 'Zoom join URL generated after verified payment for online tutoring.';
