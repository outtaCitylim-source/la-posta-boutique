# La Posta P0 Launch System (staging handoff — Dec 8, 2026)

P0 only: shared catalog, customer registration, staff registration (invite-only),
product management, inventory movement ledger, cash/check register,
payment-ready architecture, receipts, refunds, voids, daily closeout,
customer signup persistence, role-based access.

Explicitly OUT of P0: AI platform, multi-client SaaS layer, full accounting
system, full offline synchronization. AI intake drafts already in the Muse
app stay held; Books exports stay operational reporting only.

Approved data only. Missing prices (10 products), real photos, and payment
credentials are BLOCKERS — never invented. Only verified price: Turquoise
Belt $98.90 (9890c), S-XL. Business: La Posta Boutique, 412 N Broadway St,
Post, TX 79356, (806) 495-2648, Mon-Sat 10-5 (holiday hours NEED DANA).

Live system today: Muse artifact `la-posta-app` (P0 upgrade builder running
Dec 3). This repo is the standalone foundation (backend schema + Expo mobile
scaffold + shared money/ledger logic) so web, iOS, and Android read one API.

## Layout
- `db/` canonical Postgres schema + approved seed (11 products, 81 units)
- `server/src/` pure money/tax/ledger/permission logic (tested)
- `apps/mobile/` Expo React Native + TypeScript source; current development builds are still pending
- `docs/` content map, registration, architecture, payments, launch checklists
- `api/` Vercel serverless API implementing `docs/api-contract.yaml` (see `api/README.md`)

## Current staging handoff

The authoritative branch is `codex/staging-native-final`. Runtime code baseline `627adb59958b4d6f4a6d87646e472acaa94a48d6` plus verified native reliability fixes (offline idempotency, bounded queue safety, and persisted photo rendering) at `6ab0bed8fe4ed9ec194e3aa899967ea4f84d42b6` is deployed at the [canonical staging API](https://la-posta-boutique-staging.vercel.app). The [CI workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/ci.yml) and [staging smoke workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-api-smoke.yml) pass on this branch. Live health reports Postgres ready with 11 products, 81 units, and the approved $98.90 belt.

Run the [staging database verification workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-db-verify.yml) after adding GitHub Actions secrets `STAGING_DATABASE_URL` and `STAGING_WRITE_CONFIRMATION=YES`. Then run the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) after adding `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app`. The EAS workflow builds development clients only, waits for completion, and uploads JSON evidence; it never submits to Apple or Google.

No production writes, live payment activation, App Store submission, or Google Play submission is part of this handoff.

## API (Vercel, P0 staging)

`api/` is the native-app backend: `GET /api/v1/health`, staff PIN auth
(`POST /auth/staff/claim|login|logout`), products, inventory ledger,
sales (idempotent on `clientRef`), orders, closeout, books CSVs, signups
with stored marketing consent, customers, business/settings, Launch
Answers (https URLs validated), launch readiness, payments connections
(stripe/square/clover always `not_connected`), audit events, devices,
dashboard, tasks, looks (4 verified), Faire orders, holds, alerts.

- Run: `npm install && npm run dev` (http://localhost:3000), `npm test` (23 tests), `npm run typecheck`.
- Env vars (names only): `DATABASE_URL` (Postgres; without it the API runs
  on the seed-backed in-memory store — per-instance, staging/demo only,
  never production), `PORT` (local dev only).
- Deploy: the staging Vercel project exists and has its managed Neon `DATABASE_URL`. Apply the canonical schema only through the manual staging database workflow; do not use runtime bootstrap and do not point this process at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 → $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays `pending`;
  card-terminal is `recorded`, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
