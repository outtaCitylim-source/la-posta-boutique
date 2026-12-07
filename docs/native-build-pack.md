# La Posta Native Build Pack (Dec 3, 2026)

Goal: turn the proven Muse-space system (la-posta-app v11 + staging-verified P0) into **real native iPhone + Android apps** from one Expo/React Native codebase. This pack is preparation only — **no build has been run, no account created, no store submission made.** Pilot in the Muse app continues in parallel and is not blocked by this.

## What already exists (verified Dec 3, 2026)
- Expo scaffold `apps/mobile/` (Expo SDK 52, expo-router, expo-secure-store, expo-camera; 10 screen scaffolds: Catalog, ProductDetail, Reserve, Account, Loyalty, Register, Orders, People, Closeout, Login).
- `app.json`: name "La Posta Boutique", slug `la-posta-boutique`, scheme `laposta`, bundle/package `com.laposta.boutique` (**PLACEHOLDER — Dana must confirm**; changing it after store creation is painful, decide before first submission).
- `eas.json`: development (dev client, internal), preview (internal), production (autoIncrement) profiles; submit.production empty (needs store credentials at submit time).
- Canonical Postgres schema `db/schema.sql` (business_id on every business-owned record, inventory ledger, payment states, audit events, device registrations) + `db/seed-approved.json` (11 products / 81 units / belt 9890¢ only).
- Server logic modules `server/src/` (money, ledger, permissions, offline queue contract) with 8 passing unit tests.
- `.env.example` names only: DATABASE_URL, API_BASE_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PUBLISHABLE_KEY, EXPO_PUBLIC_API_BASE_URL. **No secret values exist anywhere in this pack.**

## The one missing piece: a hosted backend API
The Muse space's server actions cannot be called by a native app. The native app needs a public HTTPS API implementing `docs/api-spec.md` against the Postgres schema. Checked options (Dillon/Dana pick; no account created by the builder):
1. **Node/Express + Postgres on Render** (matches Dillon's existing Render history + repos `outtacitylimits-api`) — most control, moderate ops.
2. **Supabase** (Postgres + auth + storage) — fastest to stand up; auth model must be adapted to PIN/staff roles.
3. **Vercel serverless + Neon/Postgres** — fits Dillon's Next.js/Vercel history; watch cold starts for register use.
Recommendation: Option 1 or 2; decide before API build. Whichever is chosen: server-side Stripe only, webhooks + idempotency keys, no raw card storage, tax rate snapshotted onto each order, business_id enforced server-side.

## Build runbook (when accounts exist)
Prereqs (Dana's hands): Apple Developer ($99/yr) + Google Play Console ($25) in her name; Expo account (Dillon or Dana — decide; EAS builds run under it); bundle ID confirmed; privacy + support URLs live.
```
cd workspace/la-posta-p0/apps/mobile
npm install
npx eas login
npx eas build --profile development --platform android   # dev client for device testing
npx eas build --profile development --platform ios
npx eas build --profile preview --platform all           # internal test builds
npx eas build --profile production --platform all        # store builds (after gates)
npx eas submit --platform android   # only after Dana's recorded approval
npx eas submit --platform ios       # only after Dana's recorded approval
```
Android Studio note: Expo generates the native Android project (`npx expo prebuild`); it can be opened in Android Studio if ever needed, but day-to-day builds run through EAS. Pure-Kotlin Android Studio was rejected: iOS would need a second Swift codebase.

## Data migration plan (Hatch → Postgres)
1. Freeze: production backup + counts (11/81/0 sales today; re-count at cutover).
2. Export: products, settings, business, staff places, customers, ledger via Books CSVs + action reads.
3. Import into Postgres via schema + seed; verify counts, ledger balance, priced-only value 89,010¢.
4. Parallel run: native app against new API in staging mode; re-run P0-01..12 evidence against the API.
5. Cutover only after Dana pilot acceptance + device tests; Muse space stays as fallback until native closeout reconciles for ≥1 week.

## Device test checklist (physical devices only)
Install/update · PIN login + persistence · secure storage · camera → product photo upload · barcode/QR if added · offline cash/check queue + conflict display · restart mid-sale · duplicate tap · receipt share/print · Stripe Terminal pairing/tap/decline/refund (after Stripe matrix) · slow/no-network · accessibility pass with Dana (big buttons, two-tap rule).

## Gates before any store submission
Dana pilot accepted (Muse app) · backend API live + P0 evidence re-run against it · device checklist passed · Stripe test matrix passed · privacy/support URLs live · store listings approved by Dana (drafts: `docs/store-listings-draft.md`) · Dana's recorded submission approval. **No app-availability claims anywhere until store approvals actually land.**

## Decisions needed (from audit D1–D10, still open)
D1 mobile foundation (Expo recommended — scaffold assumes it) · D2 backend/hosting (above) · D4 reader hardware (M2 vs S700/S710) · D9 store-account budget/owner · bundle ID confirmation. D3 catalog lock = 11 canonical (settled). D5 gift cards, D6 AI scope, D7 shipping, D8 public voice, D10 cut-list lock — defaults already taken Dec 1 stand until Dana says otherwise.
