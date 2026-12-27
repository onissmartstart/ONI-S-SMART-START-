# Zoom lesson links and booking decision emails

## 1. Add the booking field

In the Supabase SQL Editor, run the contents of `zoom-email-migration.sql` once. This adds the private `zoom_url` field to tutoring bookings.

## 2. Configure the email sender

The notification function uses Resend for transactional email.

1. Create or sign in to a Resend account.
2. Verify a sending domain you control and create an API key.
3. In Supabase Dashboard, open Project Settings / Edge Functions / Secrets (the exact menu label may vary).
4. Add these secrets:
   - `RESEND_API_KEY`: your Resend API key.
   - `EMAIL_FROM`: a sender identity on the verified domain, for example `ONI'S Smart Start <lessons@your-verified-domain.com>`.

Do not put either value in website JavaScript or commit it to GitHub.

## 3. Deploy the updated booking function

Deploy the source at `supabase/functions/smooth-endpoint/index.ts` to the existing `smooth-endpoint` function in project `osowkxxfntwpauajaarc`. Keep the function name unchanged because the owner dashboard calls that endpoint.

With the Supabase CLI installed and linked to this project, the command is:

```sh
supabase functions deploy smooth-endpoint --project-ref osowkxxfntwpauajaarc
```

If deploying from the Supabase Dashboard, replace the existing `smooth-endpoint` function code with the file contents and deploy it.

## 4. Confirm an online lesson

When you click Confirm lesson for an Online booking, the owner dashboard asks for the Zoom meeting URL. It must be an HTTPS link hosted on `zoom.us` or a Zoom subdomain. The link is saved to the booking, shown in the parent's dashboard, and included in the confirmation email.

Home-visit bookings do not request or display a Zoom link.

## 5. Email behaviour

When a pending booking is confirmed or declined, the function updates the booking first and then sends the parent an email. If email delivery is not configured or Resend rejects the message, the booking remains updated and the owner dashboard reports that the email was not sent. The parent can still see the booking status in the dashboard.
