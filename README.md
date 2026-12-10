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
- `apps/mobile/` Expo React Native + TypeScript source; Android EAS and iOS Simulator development builds are verified; physical-device evidence remains open
- `docs/` content map, registration, architecture, payments, launch checklists
- `api/` Vercel serverless API implementing `docs/api-contract.yaml` (see `api/README.md`)

## Current staging handoff

The authoritative branch is `codex/staging-native-final`. The canonical staging API is deployed at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Live health reports Postgres ready, schema ready, durable storage ready, and zero missing tables. The latest verified [CI run 48455260668](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48455260668) and [staging smoke run 48455260645](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48455260645) are green.

The Android EAS development build is verified in [workflow 48456402837](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48456402837), with [artifact 16359486718](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16359486718) and Expo build [d5ad921d-a5d0-4760-8ba8-c97db7b7e688](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/d5ad921d-a5d0-4760-8ba8-c97db7b7e688). The iOS Simulator build [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is verified. Physical Android/iPhone/iPad testing remains open.

No production writes, live payment activation, App Store submission, or Google Play submission is part of this handoff.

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
- Deploy: the staging Vercel project exists and has its managed Neon `DATABASE_URL`. The deployed runtime can bootstrap the canonical core schema on an empty staging database with concurrency-safe tolerance; the manual migration and backup/restore workflows remain the release evidence. Never point this process at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 → $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays `pending`;
  card-terminal is `recorded`, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
