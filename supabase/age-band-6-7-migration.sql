alter table public.child_profiles
  drop constraint if exists child_profiles_age_band_check;
alter table public.child_profiles
  add constraint child_profiles_age_band_check
  check (age_band = any (array['2-3','3-4','4-5','5-6','6-7','7-8']::text[]));

alter table public.learning_packs
  drop constraint if exists learning_packs_age_band_check;
alter table public.learning_packs
  add constraint learning_packs_age_band_check
  check (age_band = any (array['2-3','3-4','4-5','5-6','6-7','7-8']::text[]));
