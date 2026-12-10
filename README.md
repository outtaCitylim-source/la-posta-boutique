# La Posta P0 Launch System (staging handoff — Dec 10, 2026)

P0 only: shared catalog, customer registration, staff registration (invite-only),
product management, inventory movement ledger, cash/check register,
payment-ready architecture (provider connections intentionally disconnected in P0), receipts, refunds, voids, daily closeout,
customer signup persistence, role-based access.

Explicitly OUT of P0: AI platform, multi-client SaaS layer, full accounting
system, full offline synchronization. AI intake drafts already in the Muse
app stay held; Books exports stay operational reporting only.

Approved data only. Ten product prices, real photos, policies, and Launch
Answers are Dana-owned business-data gates and remain incomplete — never
invented. Payment credentials are not a P0 implementation requirement:
Stripe/Square/Clover remain intentionally not_connected until a separate
provider test-mode authorization and matrix. Only verified price: Turquoise
Belt $98.90 (9890c), S-XL. Business: La Posta Boutique, 412 N Broadway St,
Post, TX 79356, (806) 495-2648, Mon-Sat 10-5 (holiday hours NEED DANA).

## Layout
- `db/` canonical Postgres schema + approved seed (11 products, 81 units)
- `server/src/` pure money/tax/ledger/permission logic (tested)
- `apps/mobile/` Expo React Native + TypeScript source; Android EAS and iOS Simulator development builds are verified; physical-device evidence remains open
- `docs/` content map, registration, architecture, payments, launch checklists
- `api/` Vercel serverless API implementing `docs/api-contract.yaml` (see `api/README.md`)

## Current staging handoff

The authoritative launch status and test count live in [docs/launch-readiness.md](docs/launch-readiness.md). The current verified baseline is [CI run 48490170198](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170198): **37/37 API tests passed**, with the source guards and mobile validation job green. [Staging smoke run 48490170433](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170433) is green.

The canonical staging API is deployed at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Live health reports Postgres ready, schema ready, durable storage ready, and zero missing tables; the approved seed remains 11 products / 81 units with one priced belt. The latest Android EAS development build is [workflow 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314), and [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c). The iOS Simulator build [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is verified. Physical Android/iPhone/iPad/Mac evidence remains open; use [docs/device-test-checklist.md](docs/device-test-checklist.md).

No production writes, live payment activation, App Store submission, or Google Play submission is part of this handoff.

Run the [staging database verification workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-db-verify.yml) after adding GitHub Actions secrets `STAGING_DATABASE_URL` and `STAGING_WRITE_CONFIRMATION=YES`. Then run the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) after adding `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app`. The EAS workflow validates the mobile source, builds development clients only, waits for completion, and uploads JSON evidence; it never submits to Apple or Google.

## API (Vercel, P0 staging)

`api/` is the native-app backend: `GET /api/v1/health`, staff PIN auth
(`POST /auth/staff/claim|login|logout`), products, inventory ledger,
sales (idempotent on `clientRef`), orders, closeout, books CSVs, signups
with stored marketing consent, customers, business/settings, Launch
Answers (https URLs validated), launch readiness, payments connections
(stripe/square/clover always `not_connected`), audit events, devices,
dashboard, tasks, looks (4 verified), Faire orders, holds, alerts.

- Run: `npm install && npm run dev` (http://localhost:3000), `npm test` (37 tests; current authority: docs/launch-readiness.md), `npm run typecheck`.
- Env vars (names only): `DATABASE_URL` (Postgres; without it the API runs
  on the seed-backed in-memory store — per-instance, staging/demo only,
  never production), `PORT` (local dev only).
- Deploy: the staging Vercel project exists and has its managed Neon `DATABASE_URL`. The deployed runtime can bootstrap the canonical core schema on an empty staging database with concurrency-safe tolerance; the manual migration and backup/restore workflows remain the release evidence. Never point this process at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 → $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays `pending`;
  card-terminal is `recorded`, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
