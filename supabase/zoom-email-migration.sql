-- Add a per-booking Zoom link for confirmed online lessons.
alter table public.tutoring_bookings
 add column if not exists zoom_url text;

comment on column public.tutoring_bookings.zoom_url is
 'Zoom meeting URL shared with the parent for a confirmed online lesson.';

-- Parent read access remains limited by the existing own-bookings RLS policy.
