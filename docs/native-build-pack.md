# La Posta Native Build Pack (Updated Dec 7, 2026)

Goal: turn the proven La Posta system into real native iPhone/iPad and Android development clients from one Expo/React Native codebase, with a responsive browser/business surface for Mac. This pack is now an active staging handoff, not preparation-only.

## Current verified state

- Authoritative branch: `codex/staging-native-final`; final CI run [187](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47778562311) passed API tests/typecheck and Expo config/typecheck.
- Android EAS development build [`af6391ed`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) exists; physical install evidence is still required.
- iOS development build remains pending Apple Developer signing access; no IPA or iPhone/iPad evidence is claimed.
- The native configuration supports iPad, rotation, wide layouts, and camera-only permission. Android retains the same register, catalog, orders, inventory, people, money, payments, and guide workflows.
- The manual [EAS development workflow](../.github/workflows/eas-development.yml) is present on the staging branch and never submits to App Store Connect or Google Play.
- No production write, public launch, or app-store submission has occurred.

## What already exists (verified Dec 3, 2026)
- Expo scaffold `apps/mobile/` (Expo SDK 52, expo-router, expo-secure-store, expo-camera; 10 screen scaffolds: Catalog, ProductDetail, Reserve, Account, Loyalty, Register, Orders, People, Closeout, Login).
- `app.json`: name "La Pos## Hosted backend status

The staging API is implemented and covered by the branch contract/tests. It is deployed through the Vercel staging project, but the stable alias still serves an older `main` deployment while Vercel's free deployment quota is exhausted. The Neon integration is linked and health reports `configuredStoreMode: postgres`; the canonical schema, seed, row-count verification, and backup/restore workflow still must run before durable staging is approved. See [the API contract](api-contract.yaml), [the staging database workflow](../.github/workflows/staging-db-verify.yml), and [internal pilot readiness](internal-pilot-readiness.md).

secret values exist anywhere in this pack.**

## The one missing piece: a hosted backend API
The Muse space's server actions cannot be called by a native app. The native app needs a public HTTPS API implementing `docs/api-spec.md` against the Postgres schema. Checked options (Dillon/Dana pick; no account created by the builder):
1. **Node/Express + Postgres on Render** (matches Dillon's existing Render history + repos `outtacitylimits-api`) — most control, moderate ops.
2. **Supabase** (Postgres + auth + storage) — fastest to stand up; auth model must be adapted to PIN/staff roles.
3. **Vercel serverless + Neon/Postgres** — fits Dillon's Next.js/Vercel history; watch cold starts for register use.
Recommendation: Option 1 or 2; decide before API build. Whichever is chosen: server-side Stripe only, webhooks + idempotency keys, no raw card storage, tax rate snapshotted onto each order, business_id enforced server-side.

## Build runbook

The supported path is the manual GitHub Actions workflow. It creates internal development clients only.

1. Add `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL` as GitHub Actions secrets. Keep both out of chat and source control.
2. Open **Actions → La Posta EAS development build** on `codex/staging-native-final`.
3. Run `android` or `ios` (or `all`) using the `development` profile.
4. Record the EAS build ID and artifact URL.
5. Install on the target device and complete the physical-device checklist.
6. Do not run `eas submit`; store submission is outside this goal and requires separate approval.

Apple-first order: iPhone, iPad portrait/landscape and split-screen, then Mac responsive browser/business workflows; Android runs the same business cases for parity.

d --profile development --platform android   # dev client for device testing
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
