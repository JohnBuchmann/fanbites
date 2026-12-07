# FanBites Cloud Functions

TypeScript Cloud Functions v2, Node 22.

## V1 manual catalog

Edit `src/admin/seed-data.ts`: `TEAM_SEED` contains teams and
`PROMO_RULE_CATALOG` contains manually researched promo rules.
The included promo entries are unverified examples and default to `offseason`.
Before activating a rule, verify every condition and add `sourceUrl`, `season`,
and `lastVerifiedAt` (YYYY-MM-DD), then set `status: 'active'`.
Only one active rule per team is currently supported.

Preview from `functions/` (no credentials or database writes required):

```bash
npm run catalog:publish -- --project YOUR_PROJECT_ID
```

For publishing to real Firestore, install the Google Cloud CLI and configure
Application Default Credentials using an account with Firestore write access:

```bash
gcloud auth application-default login
npm run catalog:publish -- --project YOUR_PROJECT_ID --apply
```

Firebase CLI login and Application Default Credentials are separate.
The command prints the target project and validates the catalog before writing
teams and rules in one atomic batch. Matching document IDs are replaced;
unlisted documents remain untouched. To retire a published rule, keep its ID
in the catalog and set `status: 'offseason'`, then publish again. Do not simply
remove it from the file. Triggered promos are never changed by this command.
Keep document IDs stable when editing rules.

The app and scheduled functions continue reading Firestore, so catalog updates
do not require an app release. The app always uses Firebase; native Firebase
setup and a rebuilt development client are required. No enable flag is needed.

## Deployment and verification

From `functions/`:

```bash
npm run build
npm test
```

From the repository root, authenticate/select your Firebase project and deploy:

```bash
firebase login
firebase deploy --only functions,firestore --project YOUR_PROJECT_ID
```

Scheduled functions require the Blaze plan. The exported jobs are
`checkCompletedGames` (hourly noon through 2 AM Eastern) and `morningReminder`
(8:30 AM Eastern). Triggered promos are deduplicated by document ID
(`{eventId}_{ruleId}`) — repeat evaluations update nothing and send no push.

The AI scraper, seed callable, and suggestion approval callable remain in source
but are not exported for v1. Neither GEMINI_API_KEY nor ADMIN_KEY is required
for the v1 deployment. Removing exports does not stop already-deployed jobs
until those old functions are explicitly removed during deployment. Review any
deletion prompts carefully; no cloud resources are removed by editing source.

## Collections

- `teams`: public read, server writes only.
- `promoRules`: public read, server writes only; catalog is the source of truth.
- `triggeredPromos`: all triggered occurrences; active queries use `claimBy`,
  history queries use `triggeredAt`.
- `promoSuggestions`: reserved for future AI workflow, server-only.

Firestore rules and indexes are in the repository root. Push payloads retain
`data.dealId` and the app routes taps to `/deal/{id}`.

For local integration testing, use the Firestore/Functions emulators. The
publisher honors FIRESTORE_EMULATOR_HOST when explicitly configured.

## Email-only promo feedback (Resend)

`submitPromoReport` is a public HTTPS POST function. It reads existing promo/team
context and sends plain-text email to a fixed owner inbox. It does not write any
Firestore documents, send push notifications, track delivery, or queue retries.
Success means Resend accepted the email, not that it reached the inbox. Failed
submissions retain the form contents for user-initiated retry while the form stays
open; dismissing the form discards them.

### Setup

1. Create a Resend account and verify a domain or sending subdomain you own using
   the DNS records Resend supplies. Do not replace existing website/email records
   or nameservers. You only need sending enabled, not inbound email receiving.
2. Create a sending-only API key, scoped to the verified domain if available.
3. From the repository root, store it using the secure prompt (never in source,
   chat, or an `EXPO_PUBLIC_` variable):

   ```bash
   firebase functions:secrets:set RESEND_API_KEY --project YOUR_PROJECT_ID
   ```

4. Set `PROMO_REPORT_FROM` (a sender on the verified domain, optionally with display
   name) and `PROMO_REPORT_TO` (one fixed recipient inbox) using the Firebase
   deployment parameter prompts. These are backend-only non-secret parameters;
   the CLI can persist them in `functions/.env.YOUR_PROJECT_ID`. The sender does
   not require its own mailbox. Do not put the API key in that parameter file.
5. After approval, selectively deploy only the new endpoint:

   ```bash
   firebase deploy --only functions:submitPromoReport --project YOUR_PROJECT_ID
   ```

   Copy the actual endpoint URL printed by deployment. Do not guess it or delete
   unrelated functions in response to deployment prompts.
6. Set `EXPO_PUBLIC_REPORT_PROMO_URL` to that URL in the app's environment and
   restart Metro (or rebuild the JS bundle/update). No new native SDK was added;
   this feature alone does not require a native development-client rebuild.
7. After explicit approval, send one real report and check the owner inbox. Never
   send real emails from automated tests.

### Limits and retry behavior

- The endpoint validates JSON POST requests (8 KiB max), IDs, known reasons and
  notes (1,000 characters max). Existing expired occurrences/offseason rules are
  reportable, but deleted/mismatched entities return a not-found response.
- Sender/recipient are server-controlled. User notes only appear in plain text.
  Logs contain sanitized failure categories, not notes, raw IPs or secrets.
- Best-effort protection is 60 valid requests/minute per warm process, at most two
  instances and ten concurrent requests per instance. There is no client-side
  post-success cooldown. This is **not** a durable/global rate limit:
  cold starts and direct callers can bypass aspects of it. CORS is not auth.
  Public invocations/Firestore reads can still incur costs even when Resend hits
  its quota. Add App Check or a shared external limiter if abuse warrants it.
- Provider calls time out after 8 seconds; the function after 20 seconds; the app
  after 25 seconds. No automatic retries or background jobs are configured.
- Resend idempotency uses the client request ID plus a hash of the exact email
  payload. Unchanged retries within its 24-hour window are duplicate-safe. The
  form refuses unchanged retries older than 23 hours. Edited notes, changed
  canonical catalog data, a reopened form, or another device may produce a new
  email. There is no permanent exactly-once guarantee or server-side history.
- Without stored reports, failures are only recoverable by user retry. No
  delivery dashboard, webhook or database recovery is provided.

### Verification

Run `npm run build && npm test` from `functions/`, and `npx expo lint` plus
`npx tsc --noEmit` from the repository root. The report tests mock catalog reads
and Resend; they never write to Firestore or send live email. For emulator testing,
use the existing Functions/Firestore emulators with test catalog data and a stubbed
email transport. Do not configure a real API key unless a live send is explicitly
intended. Check both report entry points, keyboard/back/cancel behavior, offline
errors, retries, and unchanged claim/team selection on iOS and Android.
