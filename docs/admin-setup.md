# Labflow admin + Convex setup

This is the one-time setup for the admin console at `/admin` and the Convex backend that backs it.

## 1. Provision Convex

```bash
npx convex dev
```

The first run is interactive:

1. Sign in (creates an account if needed — free tier is plenty for this site).
2. Pick / create a project named `labflow` (or similar).
3. Convex writes two env vars to `.env.local`:
   - `NEXT_PUBLIC_CONVEX_URL`
   - `CONVEX_DEPLOYMENT`
4. It also generates `convex/_generated/` (typed API surface) and starts a watcher that auto-deploys every change under `convex/`.

Leave `npx convex dev` running in a second terminal while you develop. The schema in `convex/schema.ts` and the functions under `convex/*.ts` deploy on save.

## 2. Set the admin env vars

Copy `.env.example` to `.env.local`. Fill in:

```bash
ADMIN_PASSWORD=            # what you'll type at /admin/login (>= 16 chars)
ADMIN_SESSION_SECRET=      # 32 hex chars — `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
IP_HASH_SALT=              # 16 hex chars — same generator
SMTP_USER / SMTP_PASS      # AWS SES credentials (you already have these)
```

`ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are the only ones that must be set for the admin to work. Without `SMTP_USER`/`SMTP_PASS`, the admin still runs but the "Send" button errors.

## 3. Run

```bash
# Terminal 1: Convex watcher
npx convex dev

# Terminal 2: Next.js
npm run dev
```

Visit:

- `/admin/login` → sign in with `ADMIN_PASSWORD`
- `/admin` → overview (KPIs, top pages, recent emails)
- `/admin/evaluations` → review evaluation requests, record demos, start trials
- `/admin/email` → send a single message or broadcast to the waitlist
- `/admin/visitors` → page-view log (hashed IPs, /24 prefixes, country if CloudFront passes it)
- `/admin/heatmap?path=/` → click density per page

## 4. Deploy

In AWS Amplify console → environment variables, add the same set listed in `.env.example`. All of them are server-side only.

Pushing to `main` deploys the website, but not the Convex functions. If anything under `convex/` changed, run `npx convex deploy` as well.

## Security rules

- Convex functions can be called by anyone who knows the deployment URL. Every public one must take a `secret` and call `requireSecret` first (`convex/guard.ts`). The server passes `serverSecret()`.
- Every page under `/admin` must `await requireAdmin()` before it loads anything, and every route under `/api/admin` must check `await isAuthed()`. The check in the admin layout is not enough: a request can ask for a page without its layout.
- Anything a visitor typed goes through `escapeHtml` before it is put into an HTML email.
- Public forms, the sign-in and the tracker are limited per IP address, and forms also in total. The limits are in `convex/guard.ts`.
- `EVALUATION_SECRET` protects the whole database, not only evaluations. The old aivalanche.de site does not send it, so that site can no longer read or write the database. Its forms still send email.

## Evaluation requests

`/request-evaluation` is the public form. `convex/evaluations.ts` holds the rules: one free two-week evaluation per company, and everyone on it shares the same dates. Only a company with the same name, website and country is recognised automatically. Weaker matches are shown in the admin area for a person to decide.

Setup, once per Convex deployment (dev and production need their own value):

```bash
npx convex env set EVALUATION_SECRET <64 hex characters>          # dev
npx convex env set EVALUATION_SECRET <64 hex characters> --prod   # production
npx convex deploy                                                 # production functions
```

Set the matching `EVALUATION_SECRET` in `.env.local` (dev) and in Amplify (production). `EVALUATION_BOOKING_URL` adds a calendar link to the approval email.

When the terms, privacy policy or telemetry notice change, update `CONSENT_VERSION` in `lib/evaluation/options.js`. It is stored with each registration as the record of what the person agreed to.

### From approval to trial

1. Approving a request emails the demo invitation, with a personal download link that works for 14 days. **Resend last email** sends a fresh link, and the earlier one stops working. Right after either, the card shows the link, so you can pass it on yourself if the email does not arrive. It is shown only then, because we store only a hash of it.
2. After the demo, choose **Mark demo completed**.
3. In the app project's trial dashboard, create one invitation per person with app and API durations of two weeks. Paste each private link into that person's card and choose **Email private link**. We do not store the link. The link opens a page that starts the trial in the Labflow the person already installed (from version 0.5.22). Without Labflow on that PC, the page offers the trial installer instead.
4. The clock starts when the app is first opened. The trial dashboard sends an alert; choose **Record trial start** then, so both systems agree.

Each invitation has its own clock. If colleagues start on different days, adjust the durations in the trial dashboard so they end together.

The app's trial server records the first launch, last check-in, last AI request, request count and a hashed installation identifier. The form's notice (`TELEMETRY_NOTICE`) and the privacy policy describe exactly that. Update them if the trial server changes.

### Installer downloads

The installer is in the `labflow-downloads-c233a932d36c` bucket behind CloudFront distribution `E3CDZRUXZC3GVY`. Requests for `*.exe` need a signature from the key group `labflow-website-downloads`; every other address there redirects to `/request-evaluation`. `/download/<token>` checks the personal link and shows a page with a download button. Only the button (a POST to `/download/<token>/file`) redirects to a signed address, which works for one hour. The link itself must never lead straight to the installer: company mail filters open every link in an email and hold the email back if they find a program behind one.

For a new release, upload the installer, allow its key in the bucket policy, and set `LABFLOW_INSTALLER_URL` on the `main` branch in Amplify to the new file. Then redeploy.

## Data flowing into Convex

| Table                                                                | Source                                                                        |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `waitlist`                                                           | `/api/early-access` (home page signup form)                                   |
| `demoRequests`                                                       | `/api/request-demo`                                                           |
| `evaluationCompanies`, `evaluationRegistrations`, `evaluationTrials` | `/api/request-evaluation` and `/admin/evaluations`                            |
| `contactSubmissions`                                                 | The former contact form. Nothing writes to it now.                            |
| `rateLimits`                                                         | All of the above, and the admin sign-in. Expired rows are deleted every hour. |
| `visitors`                                                           | `/api/track` via the `<Tracker />` client component on every page             |
| `clicks`                                                             | `/api/track` (also Tracker — every click on the public site)                  |
| `emails`                                                             | `/api/admin/email` — audit log of every admin send                            |

## Privacy

- IPs are SHA-256 hashed with `IP_HASH_SALT` before hitting the DB. The raw IP is never persisted.
- The `/24` (IPv4) or `/64` (IPv6) prefix IS stored so you can spot a single ISP / network without identifying individuals.
- Admin tree is `noindex,nofollow` (in metadata).
- Tracker skips `/admin/*` so your own admin sessions don't show up in the heatmap.
