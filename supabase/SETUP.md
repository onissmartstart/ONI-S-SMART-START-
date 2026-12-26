# ONI'S Smart Start: account and payment setup

This repository contains a starter integration, not a live account/payment service.

## 1. Create Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `schema.sql`.
3. In Project Settings > API, copy the Project URL and anon/public key.
4. Add those two public values to `account.js`. Never add the service-role key to browser files.

## 2. Deploy payment functions
Deploy `create-checkout` and `verify-payment` as Supabase Edge Functions.
Set server-side function secrets:
- `PAYSTACK_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PAYSTACK_CALLBACK_URL` (the public membership return page)

Use the matching Supabase project URL and anon key provided to the Edge Function environment. Keep secret keys in Supabase function secrets only.

## 3. Paystack plans
The current sample function contains placeholder example amounts of NGN 3,500 monthly and NGN 35,000 yearly (stored as kobo). These are examples, not approved ONI'S Smart Start prices. Confirm the real subscription prices and benefits before enabling checkout. Guided tutoring should be quoted separately.

## 4. Important launch work still required
- Add parent profile creation after email confirmation.
- Build child profile management and parent dashboard.
- Add a membership page that calls create-checkout and redirects to Paystack.
- Add the callback page that submits the reference to verify-payment.
- Configure Paystack webhook signature verification and idempotent event handling.
- Add subscription renewal/cancellation handling if recurring billing is selected.
- Test RLS with two different parent accounts before entering real family data.
- Add privacy policy, terms, refund/cancellation terms and parent consent process.

Never store card details. Never trust a browser success message as proof of payment. Always verify on the server with Paystack before unlocking premium content.

## Tutor admin dashboard
1. Create your own parent login through the website's account page and confirm the email.
2. In Supabase SQL Editor, run the complete updated `supabase/schema.sql` once. It creates the parent tables, tutoring requests, tutor allow-list and availability calendar. If you already ran an earlier version, run only the new tutor admin and availability table statements at the end, rather than rerunning the whole file.
3. In Supabase Authentication > Users, copy the UUID for your tutor account.
4. In SQL Editor, run: `insert into public.tutor_admins (user_id) values ('YOUR-AUTH-USER-UUID');` replacing the placeholder with your own UUID.
5. Deploy the source file `supabase/functions/admin-bookings/index.ts` as the Supabase Edge Function named `smooth-endpoint`. The website's `admin.js` calls `/functions/v1/smooth-endpoint`, so the deployed function name must match exactly. Ensure it has access to the Supabase project URL, anon key and service-role key as server environment variables. Keep the service-role key private and never put it in website JavaScript or GitHub.
6. Open `admin.html` and log in using the authorised tutor account. Parent accounts are denied by the server.
