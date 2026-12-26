-- Run once in Supabase SQL Editor to connect parent bookings to published tutor slots.
alter table public.tutoring_bookings
 add column if not exists slot_id uuid references public.tutor_availability(id) on delete set null;

drop policy if exists "Parents can view available tutor slots" on public.tutor_availability;
create policy "Parents can view available tutor slots"
 on public.tutor_availability for select to authenticated
 using (status = 'available' and starts_at > now());

create or replace function public.request_tutoring_slot(
 p_child_id uuid,p_slot_id uuid,p_subject text,p_lesson_mode text,
 p_frequency text default 'One lesson',p_notes text default ''
)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
 v_parent_id uuid := auth.uid();
 v_slot public.tutor_availability%rowtype;
 v_booking_id uuid;
 v_date date;
 v_time text;
begin
 if v_parent_id is null then raise exception 'Please sign in before booking.'; end if;
 if p_subject not in ('English & phonics','Reading','Maths','Combined support') then raise exception 'Please choose a valid subject.'; end if;
 if p_lesson_mode not in ('Online','Home visit') then raise exception 'Please choose a valid lesson type.'; end if;
 if not exists(select 1 from public.child_profiles where id=p_child_id and parent_id=v_parent_id) then raise exception 'This child profile does not belong to your account.'; end if;
 select * into v_slot from public.tutor_availability where id=p_slot_id for update;
 if not found or v_slot.status <> 'available' or v_slot.starts_at <= now() then raise exception 'This slot is no longer available. Please choose another.'; end if;
 if v_slot.lesson_mode not in ('Both',p_lesson_mode) then raise exception 'This slot is not available for that lesson type.'; end if;
 v_date := (v_slot.starts_at at time zone 'Africa/Lagos')::date;
 v_time := to_char(v_slot.starts_at at time zone 'Africa/Lagos','HH12:MI AM') || ' – ' || to_char(v_slot.ends_at at time zone 'Africa/Lagos','HH12:MI AM');
 insert into public.tutoring_bookings(parent_id,child_id,subject,lesson_mode,preferred_date,preferred_time,frequency,notes,slot_id)
 values(v_parent_id,p_child_id,p_subject,p_lesson_mode,v_date,v_time,coalesce(nullif(p_frequency,''),'One lesson'),left(coalesce(p_notes,''),1000),p_slot_id)
 returning id into v_booking_id;
 update public.tutor_availability set status='unavailable' where id=p_slot_id;
 return v_booking_id;
end;
$$;
revoke all on function public.request_tutoring_slot(uuid,uuid,text,text,text,text) from public;
grant execute on function public.request_tutoring_slot(uuid,uuid,text,text,text,text) to authenticated;

-- When the tutor declines a pending request, release its slot for other parents.
create or replace function public.release_declined_tutoring_slot()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
 if new.status = 'declined' and old.status is distinct from new.status and new.slot_id is not null then
   update public.tutor_availability
   set status = 'available'
   where id = new.slot_id and starts_at > now();
 end if;
 return new;
end;
$$;

drop trigger if exists tutoring_booking_release_slot on public.tutoring_bookings;
create trigger tutoring_booking_release_slot
 after update of status on public.tutoring_bookings
 for each row execute function public.release_declined_tutoring_slot();
