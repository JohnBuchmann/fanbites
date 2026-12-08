This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Backend (Firebase)

- `functions/` contains the Cloud Functions (TypeScript, Functions v2, Node 22). See `functions/README.md` for the runbook: schedules, topics, collections, and setup (Blaze plan, `GEMINI_API_KEY` secret, seed function).
- Verify backend changes with `cd functions && npm run build && npm test` (vitest).
- Team-picker AI fallback uses the `resolveMarket` HTTPS function and server-only `GEMINI_API_KEY` secret. Deploy that function, then set `EXPO_PUBLIC_RESOLVE_LOCAL_TEAMS_URL` to its actual deployment URL and restart Metro. The endpoint name/environment variable are retained for compatibility, but its response is now `{ teamIds: string[] }`, validated against the Firestore team catalog without market constraints. The app automatically falls back after a 900 ms typing pause when neither the city map nor team text search matches, cancels stale requests, and caches successful lookups for the mounted picker. Deploy the updated endpoint alongside the app update. This does not establish promo eligibility. Its 20 requests/minute per-process limiter and bounded cache are best-effort, not global abuse protection; add App Check/shared rate limiting if needed.
- `@react-native-firebase/*` v27 uses the **modular API only** — `getMessaging()`, `requestPermission(messaging)`, `onSnapshot(query, cb)`, etc. There is no default-export namespaced API.
- Firebase is required; app hooks read Firestore without mock fallbacks or an enable flag. Native Firebase configuration and a rebuilt development client are required. `google-services.json` / `GoogleService-Info.plist` come from the user's Firebase project — never fabricate them.
- FCM topics: `nba_{teamId}` for trigger alerts, `remind_nba_{teamId}` for Pro morning reminders. Sync happens in `src/lib/notifications.ts` + `src/app/_layout.tsx`.
