# La Posta P0 Launch System (staging handoff — December 21, 2026)

Latest source revalidation: [CI run 50802107719](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107719) passed 52/52 API tests and mobile validation; [Staging smoke run 50802107651](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107651) passed durable Postgres health and approved-seed invariants. Current code: [747d670](https://github.com/outtaCitylim-source/la-posta-boutique/commit/747d6700e58f77bac4a7c7c3ee1e539907a56c02).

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

The authoritative launch status and test count live in [docs/launch-readiness.md](docs/launch-readiness.md). The latest verified baseline is [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629): **52/52 API tests passed**, with typecheck, route/isolation guards, Expo config, web export, mobile validation, and visual-parity checks green. [Staging smoke run 50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677) is green.

The canonical staging API is deployed at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Live health reports Postgres ready, schema ready, durable storage ready, and zero missing tables; the approved seed remains 11 products / 81 units with one priced belt. The protected [staging migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the inventory-sync migration without reseeding, and [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) attempt 2 retained artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) with the same schema evidence.

Latest hosted Android evidence — [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) built and installed the exact release APK, and the emulator UI reported `STAGING · Development build · API connected`. APK [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) has SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`; sanitized evidence is [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339). Physical-device evidence remains open. Automated responsive storefront evidence passed in [run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524) with sanitized captures in [artifact 17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057); this is Chromium evidence, not physical-device proof.

The active staging verification branch is `codex/staging-native-rebased`. The native application remains on the validated staging baseline, and the current branch also contains a repeatable responsive storefront evidence workflow. The current-source Android release APK and hosted UI proof are recorded in [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692): the exact APK installed, `com.laposta.boutique/.MainActivity` became foreground, and the UI hierarchy showed the La Posta staging screen rather than Expo Dev Launcher or Android Launcher. Download the release APK from [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) and the sanitized device evidence from [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339). This is hosted-emulator evidence, not physical-device evidence. iOS remains simulator-only until Apple Developer signing access; no store submission or production write has occurred.
Run the [staging database verification workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-db-verify.yml) only with staging secrets and explicit confirmation. Then run the [dedicated iOS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) after EXPO_TOKEN and EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app are configured. For a physical iPhone/iPad build, click **Run workflow** on the dedicated iOS workflow; it is already pinned to the active branch and iOS development profile. The EAS workflow validates the mobile source, builds development clients only, waits for completion, and uploads JSON evidence; it never submits to Apple or Google.

## API (Vercel, P0 staging)

api/ is the native-app backend: GET /api/v1/health, staff PIN auth
(POST /auth/staff/claim|login|logout), products, inventory ledger,
sales (idempotent on clientRef), orders, closeout, books CSVs, signups
with stored marketing consent, customers, business/settings, Launch
Answers (https URLs validated), launch readiness, payments connections
(stripe/square/clover always not_connected), audit events, devices,
dashboard, tasks, looks (4 verified), Faire orders, holds, alerts.

- Run: npm install && npm run dev (http://localhost:3000), npm test (52 tests in the latest verified CI run; current authority: docs/launch-readiness.md), npm run typecheck.
- Env vars (names only): DATABASE_URL (Postgres; without it the API runs
  on the seed-backed in-memory store — per-instance, staging/demo only,
  never production), PORT (local dev only).
- Deploy: the staging Vercel project exists and has its managed Neon DATABASE_URL. The deployed runtime can bootstrap the canonical core schema on an empty staging database with concurrency-safe tolerance; the manual migration and backup/restore workflows remain the release evidence. Never point this process at production.
- Money rules: integer cents, tax 8.25% snapshotted per order; only the
  Turquoise Belt is priced ($98.90 -> $107.06 total, $2.94 change on $110);
  unpriced products can never be sold; check stays pending;
  card-terminal is recorded, never paid; stock changes go through the
  ledger only. No PIN/secret/token value lives in this repo.
