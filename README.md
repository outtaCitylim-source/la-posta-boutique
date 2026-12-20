# La Posta P0 Launch System (staging handoff — December 20, 2026)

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

- db/ canonical Postgres schema + approved seed (11 products, 81 units)
- server/src/ pure money/tax/ledger/permission logic (tested)
- apps/mobile/ Expo React Native + TypeScript source; source validation is green; physical-device evidence remains open
- docs/ content map, registration, architecture, payments, launch checklists, [visual parity specification](docs/visual-parity-spec.md)
- api/ Vercel serverless API implementing docs/api-contract.yaml (see api/README.md)

## Current staging handoff

The authoritative launch status and test count live in [docs/launch-readiness.md](docs/launch-readiness.md). The current verified baseline is [CI run 50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808): **43/43 API tests passed**, with typecheck, route/isolation guards, Expo config, web export, and mobile validation green. [Staging smoke run 50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747) is green.

The canonical staging API is deployed at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Live health reports Postgres ready, schema ready, durable storage ready, and zero missing tables; the approved seed remains 11 products / 81 units with one priced belt. The protected [staging migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the inventory-sync migration without reseeding, and [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) attempt 2 retained artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) with the same schema evidence.

Android packaging is proven for an app-equivalent mobile source baseline: [local Gradle run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) succeeded on the app-equivalent commit `5886ea40e2a520b65e2026f59afeb29abad0a090` and retained [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410). It is a staging-only debug-development APK; physical Android installation remains open. Hosted emulator run 25 proved installation and MainActivity launch but not a verified UI hierarchy; current-source local Android run [9](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786) built and retained [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841); SHA-256: `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. Physical installation remains open. Hosted Android run [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) built the APK and is still inspecting the emulator; no hosted UI pass is claimed yet. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) uploaded [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797), but its emulator timed out before boot and that artifact predates the latest visual-token commit. The current-code EAS Android attempt [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the Expo Free-plan Android quota is exhausted until January 1, 2027. The iOS Simulator build [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) is simulator-only. Physical Android/iPhone/iPad/Mac evidence remains open; use [docs/device-test-checklist.md](docs/device-test-checklist.md), [docs/physical-device-handoff-2026-12-20.md](docs/physical-device-handoff-2026-12-20.md), and [docs/ios-development-handoff.md](docs/ios-development-handoff.md).

No production writes, live payment activation, App Store submission, or Google Play submission is part of this handoff.

Run the [staging database verification workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-db-verify.yml) only with staging secrets and explicit confirmation. Then run the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) after EXPO_TOKEN and EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app are configured. For a physical iPhone/iPad build choose platform ios and profile development. The EAS workflow validates the mobile source, builds development clients only, waits for completion, and uploads JSON evidence; it never submits to Apple or Google.

## API (Vercel, P0 staging)

api/ is the native-app backend: GET /api/v1/health, staff PIN auth
(POST /auth/staff/claim|login|logout), products, inventory ledger,
sales (idempotent on clientRef), orders, closeout, books CSVs, signups
with stored marketing consent, customers, business/settings, Launch
Answers (https URLs validated), launch readiness, payments connections
(stripe/square/clover always not_connected), audit events, devices,
dashboard, tasks, looks (4 verified), Faire orders, holds, alerts.

- Run: npm install && npm run dev (http://localhost:3000), npm test (43 tests; current authority: docs/launch-readiness.md), npm run typecheck.
- Env vars (names only): DATABASE_URL (Postgres; without it the API runs
  on the seed-backed in-memory store — per-instance, staging/demo only,
  never production), PORT (local dev only).
- Deploy: the staging Vercel project exists and has its managed Neon DATABASE_URL. The deployed runtime can bootstrap the canonical core schema on an empty staging database with concurrency-safe tolerance; the manual migration and backup/restore workflows remain the release evidence. Never point this process at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 -> $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays pending;
  card-terminal is recorded, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
