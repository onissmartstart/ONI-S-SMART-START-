# Zoom lesson links and booking decision emails

The tutoring booking workflow now creates Zoom meetings automatically after the parent's tutoring payment has been verified. It no longer asks the owner to paste a Zoom URL.

For the full setup, use `supabase/TUTORING_PAYMENT_ZOOM_SETUP.md`. That guide covers the database migration, Paystack checkout and verification, Zoom Server-to-Server OAuth secrets, email secrets, deployment, and security tests.

The existing `smooth-endpoint` function remains protected by the `tutor_admins` allow-list. Parent booking records continue to be restricted by the existing Row Level Security policies. Do not add public write policies for booking payments or Zoom links.

The email sender uses Resend:
- `RESEND_API_KEY`
- `EMAIL_FROM`

The Zoom meeting credentials must be stored only in Supabase Edge Function secrets:
- `ZOOM_ACCOUNT_ID`
- `ZOOM_CLIENT_ID`
- `ZOOM_CLIENT_SECRET`
- `ZOOM_HOST_USER_ID`

The parent receives the generated join link by email and sees it in their own Parent Dashboard after payment is verified.
