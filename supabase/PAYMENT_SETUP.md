# ONI'S Smart Start payment setup

This repository contains the Paystack checkout, verification and signed-webhook function source. Checkout must remain unavailable until all secrets, prices, migrations and live tests are complete.

## Supabase Edge Functions

Deploy these functions from the `supabase/functions` directory:

- `create-checkout` — authenticated parent checkout initialization.
- `verify-payment` — authenticated server-side transaction verification and entitlement activation.
- `paystack-webhook` — Paystack-signed server-to-server confirmation. The `supabase/config.toml` setting disables Supabase JWT verification for this endpoint only; the function verifies Paystack's HMAC signature itself.

## Supabase function secrets

Set these privately in Supabase Edge Function secrets. Never put secret values in GitHub, HTML, JavaScript or chat.

- `PREMIUM_ACCESS_ENABLED` = `true` only after premium-content access checks are implemented and enabled. Leave unset or set to `false` until then. Tutoring checkout is not affected.\n- `PAYSTACK_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PAYSTACK_CALLBACK_URL` = `https://onissmartstart.github.io/ONI-S-SMART-START-/payment-return.html`
- `PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO`
- `PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO`
- `PAYSTACK_ENGLISH_PACK_AMOUNT_KOBO`
- `PAYSTACK_MATHS_PACK_AMOUNT_KOBO`
- `PAYSTACK_READING_PACK_AMOUNT_KOBO`

Amounts are integer kobo. For example, ₦1,000 is 100000 kobo. Do not set placeholder or guessed prices.

Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to deployed functions.

## Database

Run `supabase/learning-packs-migration.sql` in the Supabase SQL Editor before accepting one-time learning-pack payments. The original schema already creates the parent memberships and payment-events tables.

## Paystack dashboard

After deploying the webhook, set the Paystack webhook URL to:

`https://osowkxxfntwpauajaarc.supabase.co/functions/v1/paystack-webhook`

Use Paystack test keys and test transactions first. Switch to live keys only after the complete flow has passed.

## Private tutoring payments

For the approved-booking payment stage, Zoom meeting automation, required migration and additional Zoom secrets, follow `supabase/TUTORING_PAYMENT_ZOOM_SETUP.md`. This extends the existing Paystack functions; it does not create a separate payment provider or weaken existing RLS policies.

## Important current limitations

- Monthly and yearly purchases currently grant a fixed access period after a successful one-time transaction. Automatic recurring billing, subscription-plan creation, renewals, failed-renewal handling and cancellation syncing still need to be implemented before describing these as auto-renewing subscriptions.
- Premium-content entitlement checks on the learning pages are not yet implemented. Non-tutoring checkout is therefore blocked unless `PREMIUM_ACCESS_ENABLED=true`; do not enable it until protected access is complete.
- Refund handling, customer receipts and production monitoring need to be completed before launch.
- Never accept a payment as successful based only on the browser redirect. The server-side Paystack verification and signed webhook are the sources of truth.
