# La Posta P0 Launch System (staging handoff — Dec. 10, 2026)

**Current decision: CONDITIONAL-GO for the internal cash/check pilot; NO-GO for public launch.** See `docs/launch-readiness.md`.

Authoritative status: **CONDITIONAL-GO for the internal cash/check pilot;
NO-GO for public launch.** See `docs/launch-readiness.md`.

P0 only: shared catalog, customer registration, staff registration (invite-only),
product management, inventory movement ledger, cash/check register,
payment-ready architecture, receipts, refunds, voids, daily closeout,
customer signup persistence, role-based access.

Explicitly OUT of P0: AI platform, multi-client SaaS layer, full accounting
system, full offline synchronization. AI intake drafts already in the Muse
app stay held; Books exports stay operational reporting only.

Approved data only. Missing prices (10 products) and real photos are pilot
blockers — never invented. Payment credentials are a future public-launch
gate, not a blocker for the internal cash/check pilot; payment integrations
remain disconnected in P0. Only verified price: Turquoise Belt $98.90
(9890c), S-XL. Business: La Posta Boutique, 412 N Broadway St, Post, TX
79356, (806) 495-2648, Mon-Sat 10-5 (holiday hours NEED DANA).

Canonical staging API: https://la-posta-boutique-staging.vercel.app — live on
Neon Postgres with schema ready. This repo is the standalone foundation
(backend schema + Expo mobile app + shared money/ledger logic) so web, iOS,
and Android read one API. Production remains untouched.

## Layout
- `db/` canonical Postgres schema + approved seed (11 products, 81 units)
- `server/src/` pure money/tax/ledger/permission logic (tested)
- `apps/mobile/` Expo SDK 52 React Native + TypeScript app; Android EAS
  development builds produced, signed physical iOS build still blocked
- `docs/` content map, registration, architecture, payments, launch checklists
- `api/` Vercel serverless API implementing `docs/api-contract.yaml` (see `api/README.md`)

## API (Vercel, P0 staging)

`api/` is the native-app backend: `GET /api/v1/health`, staff PIN auth
(`POST /auth/staff/claim|login|logout`), products, inventory ledger,
sales (idempotent on `clientRef`), orders, closeout, books CSVs, signups
with stored marketing consent, customers, business/settings, Launch
Answers (https URLs validated), launch readiness, payments connections
(stripe/square/clover always `not_connected`), audit events, devices,
dashboard, tasks, looks (4 verified), Faire orders, holds, alerts.

- Run: `npm install && npm run dev` (http://localhost:3000).
- Authoritative `main` test counts: `npm test` = **29 API tests**;
  `bun test` = **37 aggregate tests across 3 files** (29 API + 8 server).
  `npm run typecheck` and the mobile typecheck pass.
- CI: `.github/workflows/ci.yml` runs API tests/typecheck and secret-free
  mobile typecheck/config/bundle-export validation. Native EAS builds remain
  a separate manual workflow.
- Env vars (names only): `DATABASE_URL` (Postgres; without it the API runs
  on the seed-backed in-memory store — per-instance, staging/demo only,
  never production), `PORT` (local dev only).
- Deploy: the canonical staging Vercel project already exists and is linked to
  Neon Postgres. Do not point this repo at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 → $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays `pending`;
  card-terminal is `recorded`, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
