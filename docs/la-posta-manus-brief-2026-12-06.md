# La Posta — Manus Brief (Dec 6, 2026; updated Dec 7)
Copy-paste this whole brief to Manus. Do not start a public launch, live Stripe, or production writes from it.

## 0. GitHub — LIVE
Repo: **outtaCitylim-source/la-posta-boutique** — https://github.com/outtaCitylim-source/la-posta-boutique — PRIVATE.
Latest commit `f639eea` — "Fix Vercel build: transpile TS API graph (Codex PR #1 packaging)". Pull this repo first; do not start from a fresh scaffold.

## 1. Your role
You are the reviewer / architect, not the implementer. Codex implements and deploys; Strider (Muse) owns the Muse app/staging spaces and the Dana pilot. You review what they build against your Dec 1, 2026 review and keep the must-fix list. When you find a problem, name the file, the line-level issue, and the fix — do not rewrite the whole app yourself.

## 2. What this is
One actual app for Dana Bird's La Posta Boutique, Post, TX. La Posta is client #1 of a reusable POS core (Stripe per client); the core is the long-term direction, but per your Dec 1 review: **build the core, launch La Posta narrow and dependable first**. Do not let anyone build the multi-client layer now.

## 3. Your Dec 1 review — the verdict that still governs
- Build their own POS core (not Square/Clover) as the staple for future client apps; Stripe handles card processing per client.
- Launch La Posta narrow and dependable first; the '80% done' claim was corrected (~60–70% of code transfers; client 2 saves ~30–40%).
- Fees do not justify the core (Stripe/Square both ~$275 per $10,000 — workflow fit is the reason).
- Five layers (kernel / adapters / modules / tenant config / skin); AI intake a switchable module; versioned config with tax rate copied onto each order; no offline card acceptance at launch.
- **Client-2 gate (must all pass before selling to anyone else):** isolation tests, one month of real transactions, tested export/restore, written recovery + exit answers.

## 4. Current state (Dec 7, 2026, verified)
- Tests all green: API `npm test` 23 pass / 0 fail, typecheck clean; server `bun test` 8 pass / 0 fail (use bun — `node --test` fails on `bun:` imports, wrong runner, not a code failure); Expo `tsc` clean, `expo export --platform ios` ok; `expo prebuild --platform android --clean` ok (no token needed).
- Staging Shop (`la-posta-staging` v5) matches the uploaded HTML design section by section; brand fonts bundled locally (Pinyon Script, Great Vibes, Anton, Archivo).
- Catalog: 11 products / 81 units. ONLY priced: Turquoise Belt $98.90. Stripe/Square/Clover: not_connected. Production `la-posta-app` v11 untouched.
- Android: real native project at `apps/mobile/android/` (applicationId `com.laposta.boutique`). The old `la-posta-android.zip` is a WebView wrapper — NOT the real POS, ignore it. See `docs/android-studio.md`.
- Costs: app fee $1,000; Apple $99/yr + Google Play $25 = $124; total $1,124 to start. **Stores in Dillon's name** (changed Dec 6). Bundle `com.laposta.boutique` is a placeholder — confirm before submission.
- **Vercel UNBLOCKED — API LIVE Dec 7, 2026 (supersedes the old blocked note):** the saved "Muse La Posta" Full Account token now lists all 21 projects via the API. The failed production deploy of `0ad7638` was a `vercel.json` bug — `{"functions":{"api/**/*.ts":{"runtime":"nodejs22.x"}}}` is rejected by Vercel CLI 68.6.0 (`invalid_function_runtime`). Fixed in commit `f639eea` by cherry-picking Codex PR #1's API packaging onto main (`scripts/vercel-build.mjs` transpiles TS→JS, `api/_lib/seed.ts` embeds the seed, `api/v1/health.ts`, `public/index.html` status page; store.ts/db.ts now import `SEED_APPROVED`). PR #1 itself is still a DRAFT and cannot be merged as-is (GitHub 405) — its API packaging is already on main; its Expo/EAS parts are not. **Live:** https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app (deployment `dpl_FAFMPqDDKjKsGCWktZMf9hhhb7Mv`, READY) — health 200 `configuredStoreMode: memory`, products 401 without a staff session (auth guard live), root status page 200. Vercel Authentication (SSO protection) was ON and blocking all public access; it is now OFF on this staging project so the app can reach the API — the API's own auth still guards everything except `/health`.
- **Postgres: NOT live.** Vercel Postgres is discontinued (moved to Neon, Dec 2024); no API route creates one (`POST /v1/storage/stores` → 404). Neon Free exists ($0/mo, no card, 1 GB + 100 CU-hours/project/month) via the Vercel Marketplace dashboard flow — Dillon must create a NEW Neon database from the dashboard; the account's 9 existing Neon stores belong to other projects and must NOT be repurposed. Once it exists: set `DATABASE_URL` in Vercel env vars, run `npm run migrate` once, verify `configuredStoreMode: postgres`. Until then the live API is in-memory per instance (staging/demo only). Must-fix #1 (Postgres adapter never run against a real DB) is therefore still open and now testable the moment the DB exists.
- **Staging FRESH Dec 7** (reset/reseed verified): 11/81, belt back to 9 at $98.90 only priced, 0 sales / 0 holds / 0 signups, 2 test customers, staff unclaimed, cards not_connected, P0 evidence back to not_run. Latest commit `f639eea`. Tests re-run Dec 7, all green: API 23/23, server 8/8, typechecks clean.
- **EAS Android development build FINISHED Dec 7, 2026, 07:30 UTC** — build `af6391ed-2f67-4a1f-8446-e76d6720a253`, profile `development`, internal, SDK 52, version 0.1.0 (code 1), package `com.laposta.boutique`. APK: https://expo.dev/artifacts/eas/y4wtFrXimozDACDRa7Wl-mArXrTOqfdBw50HnvfoyTM.apk. EAS project `@drich710/la-posta-boutique` (ID `3e1f9a1a-17d5-4a25-bf43-ffecef500213`), linked in `app.json`. `EXPO_PUBLIC_API_BASE_URL` is now set in `eas.json` (development + preview) to the live staging alias. First build (`2a71a6d7`) errored on `:expo-modules-core:compileDebugKotlin` — Compose Compiler 1.5.15 needs Kotlin 1.9.25, unpinned plugin resolved to 1.9.24; fixed by pinning `kotlin-gradle-plugin:1.9.25` in `apps/mobile/android/build.gradle` (the `ext.kotlinVersion` default did NOT control the compiler version — review that this pin is the right long-term fix vs. expo-build-properties). `expo-dev-client@~5.0.20` was added for the development profile. **iOS dev build BLOCKED:** EAS needs Apple Developer credentials for provisioning (Dillon's hands — $99/yr in his name, he signs in himself). No store submission until Dana's pilot passes.

## 5. Must-fix list — review these, in order
1. Live Postgres adapter (`api/_lib/db.ts`) is written against `db/schema.sql` but has NEVER run against a real database. Review it, then verify it the moment Vercel/Postgres exists.
2. Faire list route assumed `GET /faire-orders` — confirm against `docs/api-contract.yaml` (no path in the contract).
3. Sessions are in-memory even in Postgres mode — flag the fix (or accept as staging-only with a written note).
4. `apps/mobile/app.json` + `eas.json` still say the bundle ID note is a placeholder and the old "requires Apple Developer account owned by Dana" — update to Dillon's name after he confirms the bundle ID.
5. Client-2 gate is NOT open: no isolation tests, no month of real transactions, no tested export/restore, no written recovery/exit answers. Keep it closed.
6. No live Stripe, no public launch, no production writes until Dana's pilot passes + Stripe test matrix passes. PINs: Dana/staff set their own; builders never see/store one. No secrets in code/chat/files.

## 6. Collaboration rules — Codex + Manus + Strider, together
- GitHub `main` is the source of truth. Vercel deploys from `main` (personal Hobby scope, not a team) — live now at https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app.
- Codex implements + deploys. Manus reviews + keeps this must-fix list. Strider owns the Muse spaces + Dana pilot.
- Each review ends with: what you checked, must-fix items (file + issue + fix), what is cleared, remaining blockers.

## 7. What to tell Strider (Muse) instead
"I already started the consolidation in La Posta Staging — finish it there, verify the customer shop + register + Books still work, then promote to La Posta App after Dana's pilot passes."
