# Setting up the server

The website stays on GitHub Pages. This folder is the small program behind it (a Cloudflare "Worker" called `smart-start`) and its database (also called `smart-start`). Both fit Cloudflare's free plan, and neither pauses when the site is quiet.

You need the site's own Cloudflare and Google accounts (`onissmartstart@gmail.com`). In the steps below, **SERVER** means the Worker's address, shown in Cloudflare under **Workers & Pages → smart-start**. It looks like `https://smart-start.something.workers.dev`.

## 1. "Continue with Google"

1. Open https://console.cloud.google.com, logged in as `onissmartstart@gmail.com`, and create a project called `ONI'S Smart Start`.
2. Go to **Google Auth Platform → Branding**. App name: `ONI'S Smart Start`. Support and contact email: `onissmartstart@gmail.com`. Don't add a logo, because Google then asks for a review.
3. **Audience:** choose **External**, then press **Publish app** so it says **In production**. If it stays on Testing, only people on a list can log in.
4. **Data access:** add only `openid`, `email` and `profile`. These need no review by Google.
5. **Clients → Create client → Web application.** Under **Authorised redirect URIs** add exactly this, with nothing after it:
   `SERVER/login/google`
6. Google shows a **client ID** and a **client secret**. The ID is public: it goes in `wrangler.jsonc` as `GOOGLE_CLIENT_ID`. The secret goes in step 3 below and nowhere else.

If the server's address ever changes, change the redirect address in Google too, then run `node tools/set-server.mjs SERVER` in the website folder.

## 2. Emails from the site's Gmail

1. Turn on **2-Step Verification** at https://myaccount.google.com/security.
2. Create an app password called `Smart Start website` at https://myaccount.google.com/apppasswords. Google shows 16 letters once.

Changing the Gmail password cancels the app password. Make a new one if emails stop.

## 3. The two secrets

In Cloudflare, open **Workers & Pages → smart-start → Settings → Variables and Secrets**. Add these with the type **Secret**, then press **Deploy**:

| Name | Value |
|---|---|
| `GOOGLE_CLIENT_SECRET` | The client secret from step 1 |
| `GMAIL_APP_PASSWORD` | The 16 letters from step 2 |

Never put them in GitHub, a message or a screenshot. If one gets out, make a new one in Google and replace it here.

## 4. The account number

Log in on the website as `onissmartstart@gmail.com`. In the owner dashboard, fill in **Account number parents pay into** and press Save. Check it twice: parents pay into whatever is there.

## Changing the server's code

From this folder, logged in to the site's own Cloudflare account:

```
npx wrangler deploy
npx wrangler d1 execute smart-start --remote --file schema.sql   (only when schema.sql has changed)
```

## If something goes wrong with the data

Cloudflare keeps the last 7 days of the database on the free plan. This puts everything back to how it was at that moment, and it undoes anything saved since:

```
npx wrangler d1 time-travel restore smart-start --timestamp="2027-01-31T09:00:00Z"
```

To keep a copy for longer, save one now and then somewhere private. It holds families' names and email addresses, so never put it in this folder or on GitHub:

```
npx wrangler d1 export smart-start --remote --output=../../smart-start-backup.sql
```

## Changing paid lessons

They live in the database's `packs` table, one row for each subject and age (for example `english_4_5`), never on the public website. In Cloudflare, open **Storage & databases → D1 → smart-start**, open the `packs` table and edit the `content` of a row. It must stay valid JSON, and the database refuses it if it isn't. Copy the old text somewhere private first.

## Going back to Supabase

The old Supabase project hasn't been deleted or changed. To go back, undo the change on GitHub that moved the website to this server. Two things to know first: families who joined after the move, and anything saved since, are only in this database, and a free Supabase project pauses after about a week without use, so it may need waking in its dashboard.
