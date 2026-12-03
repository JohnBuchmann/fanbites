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
