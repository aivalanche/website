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

In AWS Amplify console → environment variables, add the same set listed in `.env.example`. The Convex URL is safe to expose (it's a public deployment URL); the secrets are server-side only.

Convex itself has nothing to deploy — it already runs in its own cloud. When you push to `main`, Amplify just builds Next.js and starts hitting the same Convex deployment.

## Evaluation requests

`/request-evaluation` is the public form. `convex/evaluations.ts` holds the rules: one free two-week evaluation per company, and everyone on it shares the same dates. Only a company with the same name, website and country is recognised automatically. Weaker matches are shown in the admin area for a person to decide.

Setup, once per Convex deployment (dev and production need their own value):

```bash
npx convex env set EVALUATION_SECRET <64 hex characters>          # dev
npx convex env set EVALUATION_SECRET <64 hex characters> --prod   # production
npx convex deploy                                                 # production functions
```

Set the matching `EVALUATION_SECRET` in `.env.local` (dev) and in Amplify (production). `EVALUATION_BOOKING_URL` and `EVALUATION_INSTALL_URL` add the calendar and installation links to the emails.

When the terms, privacy policy or telemetry notice change, update `CONSENT_VERSION` in `lib/evaluation/options.js`. It is stored with each registration as the record of what the person agreed to.

### Activation

The two weeks start on the first successful activation. LabFlow's activation server (not the desktop app, where the key could be extracted) calls:

```
POST /api/evaluations/activate
Authorization: Bearer <EVALUATION_ACTIVATION_KEY>
{ "evaluationId": "<ID from the applicant's email>" }
```

It returns `allowed: true` with the company, trial, license count and dates, or status 403 with a `reason`: `not_found`, `not_approved`, `demo_required` or `trial_completed`. The license count is reported, not enforced. Until LabFlow calls this, use "Start two-week trial now" in `/admin/evaluations`.

## Data flowing into Convex

| Table | Source |
|---|---|
| `waitlist` | `/api/early-access` (home page signup form) |
| `demoRequests` | `/api/request-demo` |
| `evaluationCompanies`, `evaluationRegistrations`, `evaluationTrials` | `/api/request-evaluation` and `/admin/evaluations` |
| `contactSubmissions` | `/api/contact` |
| `visitors` | `/api/track` via the `<Tracker />` client component on every page |
| `clicks` | `/api/track` (also Tracker — every click on the public site) |
| `emails` | `/api/admin/email` — audit log of every admin send |

## Privacy

- IPs are SHA-256 hashed with `IP_HASH_SALT` before hitting the DB. The raw IP is never persisted.
- The `/24` (IPv4) or `/64` (IPv6) prefix IS stored so you can spot a single ISP / network without identifying individuals.
- Admin tree is `noindex,nofollow` (in metadata).
- Tracker skips `/admin/*` so your own admin sessions don't show up in the heatmap.
