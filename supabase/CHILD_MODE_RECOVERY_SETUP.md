# Child Learning Mode and Automatic Recovery setup

The database migrations have been applied and the initial Edge Function deployment has succeeded. Later code-review fixes have since been committed, so redeploy the updated functions before treating the features as ready.

## Child Learning Mode

1. The `supabase/tutoring-payment-zoom-migration.sql` migration adds the payment and Zoom workflow columns. It extends the existing booking status constraint but does not change RLS policies. It has already been applied to the current project.
2. The `supabase/child-learning-recovery-migration.sql` migration creates the child pairing/session tables and recovery timestamps. It has already been applied to the current project.
3. Deploy the `child-access` Edge Function.
4. The parent signs in on their own device, opens the Parent Dashboard, and selects **Connect another device** for the relevant child.
5. On the child's device, open `child-mode.html` and enter the eight-digit code. The code expires after five minutes and can be used once.
6. The child device receives a 30-day, child-specific session token. It does not receive the parent's login. The parent can revoke all sessions for that child from the Parent Dashboard.
7. Progress writes go through the `child-access` Edge Function. The service role is never exposed to the browser. Existing parent RLS policies are not changed.

The child token is held in sessionStorage for that browser tab session. Closing the tab ends the local session; the parent can also revoke server-side access.

## Automatic tutoring recovery

Deploy the updated `smooth-endpoint`, `verify-payment`, `paystack-webhook`, and `recover-tutoring-workflows` functions, plus the updated shared helper.

Add these Supabase Edge Function secrets:
- `ZOOM_ACCOUNT_ID`
- `ZOOM_CLIENT_ID`
- `ZOOM_CLIENT_SECRET`
- `ZOOM_HOST_USER_ID`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `WORKFLOW_RECOVERY_SECRET` (a long random secret)

The Zoom OAuth app needs permission to create meetings and list the host's scheduled meetings (including the `meeting:read:list_meetings:admin` scope, or the matching account-level scope for the app type). The recovery helper checks for an exact matching scheduled meeting before creating one, so it can reuse a meeting created just before a function crash.

Resend idempotency keys are used for the same payment-confirmation email payload. Resend retains these keys for 24 hours, so the scheduled recovery only retries stuck email sends inside a conservative 23-hour window. See Resend's documentation: https://resend.com/docs/dashboard/emails/idempotency-keys

The recovery function must be scheduled. The repository does not run a scheduler itself. In Supabase, enable the Cron, HTTP (pg_net), and Vault extensions. Store the same value used for the `WORKFLOW_RECOVERY_SECRET` Edge Function secret in Vault under the name `workflow_recovery_secret`. Then schedule the function to run every ten minutes using the SQL pattern below, adjusting the Vault lookup if your project uses a different Vault schema:

```sql
select cron.schedule(
  'onis-smart-start-workflow-recovery',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://osowkxxfntwpauajaarc.supabase.co/functions/v1/recover-tutoring-workflows',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-recovery-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'workflow_recovery_secret' limit 1)
    ),
    body := '{}'::jsonb
  );
  $$
);
```

## Important limitations before activation

- The migrations and initial function deployment are complete. The latest code-review updates still need to be redeployed.
- The recovery schedule and the Zoom, Resend and recovery secrets still need to be configured.
- The Zoom list-meetings permission must be added to the Zoom app before reconciliation can work.
- No end-to-end testing has been performed. Testing remains the final stage, after all implementation and setup are complete.
- Existing RLS policies and the existing booking-slot release trigger are intentionally left untouched by the migration.
