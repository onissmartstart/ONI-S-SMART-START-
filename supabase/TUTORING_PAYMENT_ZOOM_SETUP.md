# Tutoring payments and automatic Zoom meetings

This adds a payment stage to the existing tutoring booking workflow. It reuses the existing Paystack integration and the existing server-side tutor allow-list. It does not add, remove, or loosen any Row Level Security policies.

## New booking flow

1. A parent requests an available slot.
2. The owner reviews the request and selects **Approve & request payment**, then enters the agreed fee in naira.
3. The booking moves to **Awaiting payment**. The parent sees a Paystack checkout button in their own dashboard.
4. The parent pays. The authenticated verification function checks the transaction directly with Paystack, confirms the amount and parent/booking match, and marks the booking paid and confirmed.
5. For online lessons, the server creates a Zoom meeting for the reserved slot and stores the join link. The parent receives the link by email and in their dashboard.
6. Home-visit lessons skip Zoom creation.

The Paystack signed webhook also processes tutoring payments if the parent closes the browser before returning to the site. Browser redirects alone are never trusted as proof of payment.

## Database migration

Run **only** `supabase/tutoring-payment-zoom-migration.sql` once in the Supabase SQL Editor after reviewing it.

The migration adds workflow columns to `tutoring_bookings`, adds a booking reference to `payment_events`, and expands the booking status constraint to include `awaiting_payment`. It does not change RLS policies, grants, parent ownership rules, or the `tutor_admins` allow-list.

Do not run the older `zoom-email-migration.sql` as well; the new migration includes the `zoom_url` field.

## Supabase secrets

Keep all values in Supabase Edge Function Secrets. Never put them in GitHub, HTML, browser JavaScript, or chat.

Existing Paystack and email secrets remain in use:
- `PAYSTACK_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PAYSTACK_CALLBACK_URL` = `https://onissmartstart.github.io/ONI-S-SMART-START-/payment-return.html`
- `RESEND_API_KEY`
- `EMAIL_FROM`

Add Zoom Server-to-Server OAuth credentials:
- `ZOOM_ACCOUNT_ID`
- `ZOOM_CLIENT_ID`
- `ZOOM_CLIENT_SECRET`
- `ZOOM_HOST_USER_ID` (the Zoom user ID or email address that should host the lessons)

Create and activate a Zoom Server-to-Server OAuth app in the Zoom App Marketplace, grant the least-privilege meeting creation scope for the Create a meeting endpoint (granular `meeting:write:meeting:admin`, or the corresponding classic `meeting:write:admin` scope where applicable), plus the List meetings scope (`meeting:read:list_meetings:admin` or the corresponding account-level scope). The read scope lets recovery check for an existing meeting before creating another one. Activate the app, then copy its account ID, client ID, and client secret into Supabase secrets. Set `ZOOM_HOST_USER_ID` to the Zoom user ID or email address of the host account. Server-to-Server OAuth meeting requests must identify the host user in the `/users/{userId}/meetings` endpoint; the `me` alias is not used for this app type. Do not share the secret with the website. The function creates a scheduled meeting using the reserved slot start and end times in the Africa/Lagos time zone. It enables the waiting room and disables join-before-host.

## Deploy updated Edge Functions

From the repository root, deploy these updated functions to project `osowkxxfntwpauajaarc`:

```sh
supabase functions deploy create-checkout --project-ref osowkxxfntwpauajaarc --yes
supabase functions deploy smooth-endpoint --project-ref osowkxxfntwpauajaarc --yes
supabase functions deploy verify-payment --project-ref osowkxxfntwpauajaarc --yes
supabase functions deploy paystack-webhook --project-ref osowkxxfntwpauajaarc --yes
supabase functions deploy child-access --project-ref osowkxxfntwpauajaarc --yes
supabase functions deploy recover-tutoring-workflows --project-ref osowkxxfntwpauajaarc --yes
```

The shared helper at `supabase/functions/_shared/tutoring-payment.ts` is imported by the payment functions. Keep it in the repository when deploying.

The Paystack webhook remains configured without Supabase JWT verification because it verifies Paystack's SHA-512 HMAC signature itself. Do not remove that signature check.

## Test before live payments

Use Paystack test credentials and a Zoom test meeting. Confirm all of these:
- A parent can request only a slot and child belonging to that parent.
- A non-owner cannot access the tutor endpoint.
- The owner can approve a request and set a fee.
- The parent sees only their own approved booking and the exact approved fee.
- Checkout cannot be started for another parent's booking or a booking that is not awaiting payment.
- A failed, cancelled, or amount-mismatched transaction does not confirm the lesson or create a Zoom meeting.
- A verified payment confirms the booking and creates one Zoom meeting for an online lesson.
- The parent can see the Zoom link in their dashboard and receives the email.
- Home-visit bookings confirm without a Zoom link.
- Existing membership and learning-pack payments still verify normally.

If Zoom credentials are missing or Zoom is temporarily unavailable, Paystack payment is still recorded as paid, but the booking's Zoom creation status becomes failed. The owner dashboard displays a **Retry Zoom link creation** control for that paid online booking. Test this recovery path before accepting live payments.

## Current limitation

The owner enters the tutoring fee when approving each booking. The system does not yet calculate recurring weekly/monthly tuition automatically. Zoom meeting creation requires an active Zoom Server-to-Server OAuth app and the credentials above.
## Child Learning Mode and automatic recovery

Follow `supabase/CHILD_MODE_RECOVERY_SETUP.md` for child-session setup, required Edge Function secrets and the Cron schedule. Do not enable the recovery schedule until all listed functions and secrets are configured.