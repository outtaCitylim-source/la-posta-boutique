# La Posta — Codex Brief (Dec 6, 2026)
Copy-paste this whole brief to Codex. Do not start a public launch, live Stripe, or production writes from it.

## 0. GitHub — LIVE Dec 6, 2026
Repo: **outtaCitylim-source/la-posta-boutique** — https://github.com/outtaCitylim-source/la-posta-boutique — PRIVATE.
Commit `c074dd1e907db6244d6d81cc8320d413aa0e36d5` — "La Posta P0: Vercel API + Expo app, approved seed 11/81" — 67 files. Pull this repo first; do not start from a fresh scaffold. Binary icons (icon.png/splash.png, la-posta-brand-icon.webp) were excluded from the text push — add via git clone / web upload after.

## 0.1 UPDATE Dec 7, 2026 — debug + run, all green
Latest commit `a17248d54ab3908b41650820d661a38b0668481a` — "Attach La Posta staging space to repo" (`docs/la-posta-space.md`). Staging space is now `la-posta-staging` v5 (not v1), fonts bundled locally (Pinyon Script + Great Vibes + Anton + Archivo, no Google Fonts dependency — the script wordmark now renders even offline).
Tests re-run Dec 7, all pass, nothing fixed because nothing failed:
- API: `npm test` **23 pass / 0 fail**; `npm run typecheck` clean.
- Server logic: `bun test` (server uses bun:test) **8 pass / 0 fail**. Note: `node --test` on server tests fails with `bun:` import errors — that is the wrong runner, not a code failure. Use bun.
- Expo app: `npx tsc --noEmit` clean; `npx expo export --platform ios` succeeded.
- Android: `npx expo prebuild --platform android --clean` succeeded (no Expo token needed for prebuild). Real native project at `apps/mobile/android/` — namespace/applicationId `com.laposta.boutique`, MainActivity.kt + MainApplication.kt. Text files are in this repo; binaries (launcher icons, splash, debug.keystore, gradle-wrapper.jar) are excluded from the text push — regenerate with `npx expo prebuild --platform android` after cloning. See `docs/android-studio.md` for how to open it in Android Studio. The old `la-posta-android.zip` (Nov 20) is a WebView wrapper loading a URL — NOT the real POS, do not use or present it as the app.
- Costs (Dec 6, Dillon's words): app fee **$1,000**, Apple Developer **$99/yr** + Google Play **$25** = $124, total **$1,124** to start. **Stores are in DILLON's name now** (changed Dec 6 — earlier drafts said Dana's name; superseded). Play Console: Dillon believes he already has a login (saved google.com login d***un@g***.com) — he signs in himself, builder never enters credentials. Bundle `com.laposta.boutique` is still a placeholder — confirm before submission.
- Vercel: **STILL BLOCKED Dec 7 — see §0.3, which supersedes this bullet.** No Vercel project named `la-posta-boutique` exists yet (only `la-posta-boutique-staging`, under the personal Hobby scope). No Postgres, no DATABASE_URL, no migrate, no deploy until a saved Full Account token can list projects. API runs on the seed-backed in-memory store only (staging/demo, never production).
- Manus brief exists alongside this one: `la-posta-manus-brief-2026-12-06.md` (same folder). Manus = review/architecture + must-fix list. Codex = implement/deploy.

## 0.3 UPDATE Dec 7, 2026 — Vercel browser diagnosis (CORRECTS the team story)
- **There is NO separate "outtacitylim-source" team.** Browser check Dec 7, 00:14 UTC, signed in as outtacitylim@icloud.com: the team switcher shows only the personal Hobby scope, "outtacitylim-source's projects". The ID `team_3wSWO7I3ZstA8zLwCugDuo0E` is that personal account's default team ID, not a team anyone can switch into or approve access to. **The earlier instruction "approve team access in Muse Settings → Connectors → Vercel" is WRONG and superseded — stop chasing it.** The OAuth scope was only openid/email/offline_access/profile, and `authorize_team_access` does not exist in this Vercel server's tool list.
- **21 projects exist under that personal scope**, including `la-posta-boutique-staging` (connected to GitHub `outtaCitylim-source/la-posta-boutique`, last deployment ~22 min before the check). **NO project named exactly `la-posta-boutique` exists yet** — only the staging one. Deployments go to the personal Hobby scope, not a team.
- **Token:** no token named "Muse La Posta" existed before the browser check; the only personal access token was "OCL Deployment" (created Feb 7, never expires). A NEW token "Muse La Posta", Full Account scope, No Expiration (Dillon chose No Expiration), was created in the browser Dec 7. The "Muse" entries seen earlier on the Tokens page were OAuth app authorizations, not API tokens, limited to the one scope.
- **BUT the saved token STILL cannot see projects via the API** (tested Dec 7 after the new token was saved via Secure Vault): projects list empty in team and personal scope, `la-posta-boutique-staging` 404, deployments forbidden, teams 403. **Do NOT deploy until a saved token can list projects.** Likely cause: the token saved on the secure page is not the new Full Account one (the "Token Created" dialog shows the value once only — if it closed before copying, that token is lost and must be recreated). Dillon's hands: recreate the Full Account / No Expiration token if needed and save it immediately via the secure page.
- **Staging is FRESH Dec 7** (reset/reseed verified): 11 products / 81 units, Turquoise Belt back to 9 at $98.90 only priced, 0 sales / 0 holds / 0 signups, 2 test customers, staff places unclaimed (no PIN set), cards not_connected, ledger balanced, P0 evidence board back to not_run.
- Latest commit `202b127` — "Codex + Manus briefs, Android Studio project (prebuild Dec 7), Vercel blocked". Tests re-run Dec 7, all green: API 23/23, server bun test 8/8, API typecheck clean, Expo tsc clean.

## 0.4 UPDATE Dec 7, 2026 — Vercel UNBLOCKED, API LIVE (supersedes §0.3's block)
- **Token works now.** The saved "Muse La Posta" Full Account token lists all 21 projects via the API, including `la-posta-boutique-staging` (`prj_a9oB6nbdXxkyz8JZrRkvqMbwJD4r`). Do NOT ask Dillon for the token again.
- **Root cause of the failed production deploy:** `vercel.json` pinned `{"functions":{"api/**/*.ts":{"runtime":"nodejs22.x"}}}` — Vercel CLI 68.6.0 rejects it (`invalid_function_runtime`, build step). The production deploy of `0ad7638` (`dpl_H46Bz1Fp5XffskpkCny5rHJ8jGxf`) errored on exactly this.
- **Fix (commit `f639eea`, on `main`):** cherry-picked the API packaging from Codex PR #1 onto main — `scripts/vercel-build.mjs` (transpiles the TS API graph to JS at build time), `api/_lib/seed.ts` (seed embedded as TS, generated from `db/seed-approved.json`), `api/v1/health.ts`, `public/index.html` (noindex staging status page), `vercel.json` now only sets `buildCommand: node scripts/vercel-build.mjs`. `api/_lib/store.ts` + `api/_lib/db.ts` now import `SEED_APPROVED` from `./seed.ts` instead of the JSON file. PR #1 itself is still a DRAFT — GitHub refuses to merge drafts (405) — do NOT merge it as-is; its API packaging is already on main via `f639eea`. Its Expo/EAS parts are NOT on main yet.
- **LIVE — deployment `dpl_FAFMPqDDKjKsGCWktZMf9hhhb7Mv`, READY, commit `f639eea`:**
  - Production alias: https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app
  - Deployment URL: https://la-posta-boutique-staging-8yy5g9xrd.vercel.app
  - `GET /api/v1/health` → 200 `{"ok":true,"service":"la-posta-staging-api","contractVersion":"0.1.0","configuredStoreMode":"memory"}` on both hosts. Root `/` → staging status page, 200.
  - Products/dashboard without a staff session → 401 `UNAUTHENTICATED` ("Sign in with a staff PIN first.") — auth guard is live. No live sale was run; sale math verified by the test suite on the deployed commit (23/23): $98.90 + 8.25% = $107.06, $110 tender → $2.94 change.
- **Vercel Authentication (SSO protection) was ON and blocked all public access; it is now OFF on this staging project** (`ssoProtection: null`) so the Expo app, Codex, and Manus can reach the API. The API's own auth still guards everything except `/health` — do not re-enable SSO protection without telling Strider, or the app goes dark.
- **Expo: set `EXPO_PUBLIC_API_BASE_URL` to the production alias above** (https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app).
- **Postgres: NOT live, and do NOT provision via API — there is no route.** Vercel Postgres as a first-party product is discontinued (moved to Neon, Dec 2024); `POST /v1/storage/stores` with type postgres → 404. Postgres now comes from the Neon Marketplace integration (dashboard flow). Neon Free exists ($0/mo, no card, 1 GB storage + 100 CU-hours per project per month, scales to zero) — a NEW Neon database must be created from the Vercel dashboard (Storage → Create → Neon Postgres). The account already has 9 Neon integration stores from other projects — **do NOT repurpose one for La Posta**. Once a La Posta Neon DB exists: set `DATABASE_URL` in the Vercel project env vars (never in code/chat), run `npm run migrate` once, verify `configuredStoreMode: postgres` on `/api/v1/health`. Until then the live API is **in-memory per instance — staging/demo only**, exactly as P0 allows. That is Dillon's hands (dashboard click) + a verify step, not a Codex decision.
- Tests re-run Dec 7 on the deployed commit: API 23/23, typecheck clean, build script verified locally (8 modules transpiled, store loads, 11 products, belt 9890¢).

## 0.5 UPDATE Dec 7, 2026 — EAS Android development build FINISHED; iOS blocked on Apple credentials
- **Expo token VERIFIED.** EAS `whoami` returned drich710 (authenticated using EXPO_TOKEN), outtacitylim@icloud.com, accounts drich710 (Owner) + drich710s-team (Owner). Do NOT ask Dillon for the token again.
- **EAS project created + linked:** `@drich710/la-posta-boutique`, project ID `3e1f9a1a-17d5-4a25-bf43-ffecef500213` — https://expo.dev/accounts/drich710/projects/la-posta-boutique — now in `apps/mobile/app.json` (`extra.eas.projectId`). Do NOT create a second project.
- **`EXPO_PUBLIC_API_BASE_URL` is now SET** (supersedes the §0.4 instruction): `apps/mobile/eas.json` development + preview profiles carry `"env": {"EXPO_PUBLIC_API_BASE_URL": "https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app"}`. The app reads it in `apps/mobile/src/api.ts`. Do not hardcode the URL elsewhere.
- **Android development build FINISHED Dec 7, 2026, 07:30 UTC** — build `af6391ed-2f67-4a1f-8446-e76d6720a253`, profile `development`, distribution internal, SDK 52.0.0, version 0.1.0 (code 1), package `com.laposta.boutique`:
  - Download (APK): https://expo.dev/artifacts/eas/y4wtFrXimozDACDRa7Wl-mArXrTOqfdBw50HnvfoyTM.apk
  - Build page: https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253
  - Install on a physical Android device (development client — open the APK, then run `npx expo start --dev-client` from `apps/mobile/` to load the app). This is a DEV build, not a store build; do NOT submit it anywhere.
- **First Android build FAILED and was fixed (build `2a71a6d7`, errored 07:21 UTC):** `EAS_BUILD_UNKNOWN_GRADLE_ERROR` — `:expo-modules-core:compileDebugKotlin` failed: "Compose Compiler 1.5.15 requires Kotlin 1.9.25 but you appear to be using Kotlin 1.9.24". Root cause: the unpinned `classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')` in `apps/mobile/android/build.gradle` resolved to 1.9.24 (the `ext.kotlinVersion = '1.9.25'` default did NOT control the compiler version). Fix, in this push: pinned `classpath('org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.25')`. Do NOT unpin it. Also added in this push: `expo-dev-client@~5.0.20` (required by the development profile — the first build attempt failed without it), and a local git repo was initialized in `workspace/la-posta-p0/` because EAS requires one (local-only commits; GitHub pushes still go through the snapshot flow, do NOT `git push` from that local repo — its history is not the GitHub history).
- **iOS development build BLOCKED — Apple credentials needed (Dillon's hands).** Attempted Dec 7: EAS failed at credentials setup — "couldn't find any credentials suitable for internal distribution. Run this command again in interactive mode." An iOS dev build needs an Apple Developer account ($99/yr, in Dillon's name) + Apple ID sign-in for provisioning. Do NOT create Apple credentials yourself; Dillon signs in himself. Until then: Android only.
- **Still pending:** Neon Postgres migration (see §0.6 — DB created, bootstrap is the new path); Play Console sign-in by Dillon himself; Apple Developer $99 in Dillon's name; bundle ID `com.laposta.boutique` still placeholder — confirm before any submission. No store submission until Dana's pilot passes.

## 0.6 UPDATE Dec 7, 2026 — Neon created; in-runtime schema bootstrap (supersedes the `npm run migrate` instruction)
- **Neon `la-posta-neon` CREATED Dec 7** (browser, Vercel dashboard): Free plan ($0/mo, no card), Washington DC (East), Status Available, linked to `la-posta-boutique-staging` for Production + Preview. `DATABASE_URL` + `DATABASE_URL_UNPOOLED` are set on the project by the integration. No existing Neon store was reused. **BUT the schema was NOT in the database yet** — Vercel withholds integration-managed secret values from its API (even with `decrypt=true`), so no migration could run from outside. Live `/api/v1/health` already said `configuredStoreMode: postgres`, but that only proves the env var is present, not that tables exist.
- **The GitHub-secrets copy/paste route was ABANDONED Dec 7 (Dillon: "go").** 2 of 4 secrets did land in the repo (`STAGING_WRITE_CONFIRMATION`, `EXPO_PUBLIC_API_BASE_URL`); `STAGING_DATABASE_URL` and `EXPO_TOKEN` were never added — the cloud browser cannot paste and its clipboard is separate from Dillon's phone, so his pastes came up empty twice. Do NOT chase the clipboard paste anymore. The `staging-db-verify` workflow therefore still cannot run (it needs `STAGING_DATABASE_URL`).
- **Fix (this push): in-runtime schema bootstrap.** `PostgresStore.init()` (`api/_lib/db.ts`) now checks `to_regclass('public.businesses')` and, only when the core tables are missing, applies `db/schema.sql` from an embedded copy (`api/_lib/schema.ts`, generated by `scripts/gen-schema-ts.mjs` — re-run it after any schema change; `db/schema.sql` stays canonical). Idempotent: a migrated DB skips the apply; a concurrent cold-start race is tolerated (duplicate-table `42P07` swallowed, anything else rethrown). Seeding still runs only when the businesses row is absent — no double-seed. `scripts/vercel-build.mjs` now also transpiles `schema.ts` (9 modules).
- **Verification without a PIN:** `/api/v1/health` now carries a public read-only `db` probe — `{schemaReady, products, units, beltPriceCents}` — so anyone can confirm the migration from outside (catalog counts are public already). Expected live: `products: 11, units: 81, beltPriceCents: 9890`. Unauthenticated `/api/v1/products` is still 401 as designed.
- Tests on this push: API `npm test` **29/29** (6 new bootstrap tests: schema-match, empty-DB apply-once + seed, second-store no-reapply, migrated-DB skip, 42P07 tolerated, other-error fails), server `bun test` **37 pass**, API + Expo typechecks clean. Build script verified in a scratch copy (9 modules, `schema.js` = 22 CREATE TABLEs).

## 0.2 Collaboration rules — Codex + Manus + Strider (Muse), together
- **GitHub `main` is the source of truth.** All three work from the same repo, same branch. No side copies, no second catalog, no second seed.
- **Vercel deploys from `main`** once a saved Full Account token can list projects. No direct production writes anywhere.
- **Roles:** Codex implements + deploys (API, Expo, EAS, Android Studio). Manus reviews architecture + keeps the must-fix list (Dec 1 review: build the core, launch La Posta narrow first, client-2 gate before selling to anyone else). Strider (Muse) owns the Muse app/staging spaces + Dana pilot + the briefs.
- **Hard lines for everyone:** no live Stripe until Dana's pilot passes + Stripe test matrix passes; no PIN ever set/stored/seen by a builder; no secrets in code/chat/files; production `la-posta-app` untouched until pilot passes + recorded approval; verified facts only (11/81, belt $98.90 only priced, cards not_connected).
- Each step ends with: files changed, tests run + pass/fail counts, remaining blockers, exact hands-on steps for Dillon/Dana.

## 1. What this is
One actual app for Dana Bird's La Posta Boutique, Post, TX — not 6 separate spaces.
Consolidate into ONE system:
- La Posta App (`la-posta-app`, v11) — THE source of truth, live P0 system
- La Posta Staging (`la-posta-staging`, v5) — test clone, isolated DB, cards disabled. Shop now matches the uploaded HTML design section by section; brand fonts bundled locally.
- La Posta Business Hub (`la-posta-business-hub`, v5) — older duplicate hub, fold in, then retire
- La Posta Boutique (`la-posta-boutique`, v2) — static public storefront, fold its look in
- La Posta (`la-posta`, v10) — earlier public site, fold its look in
- La Posta Marketing Plan (`la-posta-marketing-plan`, v1) — fold in as a Marketing tab

A consolidation edit is already running in Muse on `la-posta-staging` only. Production `la-posta-app` is untouched during Dana's pilot.

## 2. What the app looks like now
- Brand: pink / blush pink + hot pink, script wordmark, turquoise accents pulled from her real LA POSTA BOUTIQUE sign (turquoise letters on black marquee, cacti + dress forms). Sign is the hero brand mark, large and centered.
- Shop: La Posta Boutique, women's clothing + accessories, 412 N Broadway St, Post, TX 79356, (806) 495-2648, dana.emiliano@yahoo.com, Mon–Sat 10–5. Motto: "In order to be irreplaceable one must be different." — Coco Chanel. Social proof: 8.2K followers, 92% recommend (49 reviews). Facebook LapostaBoutique, Instagram @boutiquelaposta, TikTok @LaPostaBoutique.
- Two modes, one catalog / one database:
  - Customer (no sign-in): browse by occasion/category (Jeans, Jackets, Boots, Accessories, rodeo / wedding guest / date night / game day / church / photoshoot), product photos, sizes, stock, "Almost gone" badges, cart, Reserve — Pay in Store, signup rewards.
  - Owner/staff (PIN sign-in, 4–8 numbers, Dana sets her own, nobody else sees it): tabs Today, Shop, Register, Orders, Products, People, Money (Books), Faire, Payments, Guide.
- Today: open orders, today's sales, low stock, unpriced products, open tasks, unclaimed rewards, launch checklist (11 tap-through blockers in v11).
- Register (Clover-style): quick-tap product grid, ticket with qty steppers, subtotal, tax 8.25% (Post, TX: 6.25% state + 2.00% city), total, rewards lookup by phone, Cash (change due), Check (pending, not paid, with check number), Card (recorded only — never paid — until a provider is connected), receipt, voids/refunds, daily closeout.
- People: customers, signups, staff invite/claim, Launch Answers (holiday hours, shipping, returns, holds, privacy/support URLs, loyalty wording, Facebook Live slot — all blank until Dana writes them, owner-gated, audited).
- Money / Books: money in by payment way, tax collected, best sellers, cost, bills, what's left, shelf value, CSVs for Excel/QuickBooks. Zeros until first real sale.
- Faire: wholesale orders, net-60 due dates, Receive Stock (adds to existing product, keeps photo/details — no re-photographing).
- AI intake (draft only): photo → AI draft name/category/sizes/description/price range/Facebook post + labeled AI pictures. Nothing on sale until Dana approves and sets price/cost, with her real photo.
- Loyalty: $5 per $100 standard, $10 per $100 VIP (Dana marks VIP). Signup incentives: phone 5% off, +email another 5%, share + tell us 20% off first order.
- Marketing (to add from Hub/Plan): public shop link field, launch post copy for Facebook/Instagram/TikTok, Week 1 blitz, weekly Live, weekly drop Reels, 3 grid posts/week, owned email/SMS list + QR at register, Google Business Profile, Small Business Saturday Nov 28, Post Stampede Rodeo + IYKYK Cook-Off, La Posta Beauty Shop cross-promotion.

## 3. The real data — approved only, never invent
- Catalog: 11 products / 81 units. ONLY priced item: Turquoise Belt $98.90, S–XL.
- 10 products have NO price until Dana names them: Embroidered Jeans, Fringed Jacket, Embroidered Jacket, Silver Heeled Boots, Turquoise Heels, Beige Booties, Sparkly Black Boot, Knit Sweater, Western Top, Leather Roses.
- Live production counts (Dec 3, re-verified): 0 sales, 0 orders, 0 customers, 0 signups. Tax 8.25%. Delivery $8.95, free at $150. No live card payments. Stripe/Square/Clover: not_connected.
- No invented prices, photos, policies, review quotes, or customers. Real photos only — built-in pictures are placeholders.

## 4. Repo / source of truth for Codex
Work in `workspace/la-posta-p0/` — this is the standalone foundation, so web + iOS + Android read ONE API:
- `db/schema.sql` + `db/seed-approved.json` — canonical Postgres schema + approved seed (11/81, belt 9890c)
- `server/src/` — pure money/tax/ledger/permission logic, tested (money.ts, ledger.ts, offline.ts, permissions.ts)
- `apps/mobile/` — Expo 52, React Native + TypeScript scaffold, 10 screens, app.json/eas.json ready, bundle `com.laposta.boutique` (placeholder — confirm before submission)
- `docs/api-spec.md` — every current Muse app action mapped to a REST endpoint, with auth, idempotency, payment-state, ledger, and consent rules. Implement the API to this spec, do not redesign it.
- `docs/native-build-pack.md` — master plan, backend/hosting options, EAS runbook, Hatch→Postgres migration, device checklist, submission gates, open decisions D1/D2/D4/D9
- `docs/store-listings-draft.md` — Play/App Store drafts from verified facts only; privacy/support URLs + final wording NEEDS DANA APPROVAL
- `.env.example` (names only, no values): DATABASE_URL, API_BASE_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PUBLISHABLE_KEY, EXPO_PUBLIC_API_BASE_URL

Live Muse system for reference: artifact `la-posta-app`, space_id d88762ad-a5c9-4929-b78c-db296d6e3187, goal goal_f2a35731d427. Its server actions are in `server/src/actions.ts` (4,590 lines, 80+ actions). Do not edit the Muse artifact's `app.db` directly — use its declared actions, or the scaffold in `workspace/la-posta-p0/`.

## 5. Scope — P0 only
IN P0: shared catalog, customer registration, staff registration (invite-only), product management, inventory movement ledger, cash/check register, payment-ready architecture, receipts, refunds, voids, daily closeout, customer signup persistence, role-based access.
OUT of P0: AI platform, multi-client / reusable POS core for other clients, full accounting system, full offline sync. Offline cash/check queue + conflict display is in device testing only, not a full sync build.
The reusable POS core is the long-term direction (La Posta is client #1, Stripe per client), but DO NOT build the multi-client layer now. Launch La Posta narrow and dependable first.

## 6. What to do, in order
1. **Backend/hosting pick — DECIDED Dec 6, 2026: Vercel.** Build the API there. This is open decision D1, now closed.
   Entry split (also decided Dec 6): customers land DIRECTLY on Shop, no chooser tap; staff enter via a slim Staff sign-in link to Today behind the PIN. Icon: custom brand icon from her branding/marketing — pink script "La Posta," turquoise from her sign, belt/buckle + boot details, elegant western boutique — not a generic boot.
2. **Build the API** from `docs/api-spec.md` against Postgres (`db/schema.sql`). Auth = staff PIN token (30 days), customer signup by phone. Idempotency on every sale. Payment states must be exact: cash = paid, check = pending, card = recorded (never paid) until Stripe is connected and succeeds.
3. **Migrate** Hatch `app.db` → Postgres in staging only. Verify: 11 products / 81 units, ledger balanced, 0 sales/orders/customers/signups, Launch Answers blank. Backup + export/restore into a clean DB, verify counts.
4. **Wire the Expo app** (`apps/mobile/`) to the staging API. Screens: Today, Shop, Register, Orders, Products, People, Money, Faire, Payments, Guide. Customer mode needs no sign-in; owner mode needs PIN.
5. **EAS dev builds** — iOS + Android, staging API only. Needs: Expo account (drich710, already created Dec 3 — get the access token from Dillon via Secure Vault, do not ask for it in chat), Apple ($99/yr) + Google Play ($25) accounts in DILLON's name before store testing. Do not submit to stores yet. Android Studio path: `apps/mobile/android/` is prebuild-generated — open that folder in Android Studio, sync Gradle, run on a physical Android device; see `docs/android-studio.md`.
6. **Device tests** (physical iPhone + physical Android, simulators don't count for camera/storage/payments): install/update, PIN persistence, secure storage, camera photo → product, offline cash/check queue, restart mid-sale, duplicate tap, receipt share/print, slow/no-network, big-button accessibility with Dana.
7. **Stripe test matrix — only after Dana's pilot passes**: Dana opens Stripe in her name (her ID + bank, on Stripe's site — builder never sees them). Test mode first. $1 test sale → refund, decline card, duplicate submission, reader disconnect/restart mid-sale, offline attempt (must refuse card, offer cash/check), webhook delay, payout vs Books reconciliation, recorded-vs-succeeded wording on every screen. Reader decision pending: M2 ($59 class) vs S700/S710 ($299 class).
8. **Dana pilot in staging first** (see pilot pack): Dana claims Test Owner PIN herself, loads only Dana-approved prices/stock/photos/policies, unaided cash sale ($98.90 + $8.16 tax = $107.06, tender $110 → $2.94 change), check sale, refund, void, signup + reward, stock adjustment, daily closeout + reconcile. Pass = every step unaided, closeout reconciles, she can explain "pending" (check) and "recorded" (card).

## 7. Non-negotiables
- Production untouched during pilot. Staging only until Dana passes the pilot and gives recorded approval.
- No live charge before the Stripe test matrix passes + Dana's recorded go-live approval.
- No test accounts, sales, or signups in production. Ever.
- PINs: Dana/staff set their own. Builder never knows, writes down, or stores a PIN.
- No secrets in code, chat, or files. Env names only.
- At the end of each step return: files changed, DB changes, routes/screens, tests run + evidence (P0-01..P0-12), remaining blockers, exact steps Dana/Dillon must do by hand.

## 8. What to tell Strider (Muse) instead
"I already started the consolidation in La Posta Staging — finish it there, verify the customer shop + register + Books still work, then promote to La Posta App after Dana's pilot passes, and retire the Business Hub / Boutique / La Posta duplicates."
Strider does the Muse-app side. Codex does the standalone Expo/API side in `workspace/la-posta-p0/`. They share the same P0 spec and the same approved seed — do not let them drift into two catalogs.
