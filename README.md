# La Posta P0 Launch System (staging handoff — December 21, 2026)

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

The authoritative launch status and test count live in [docs/launch-readiness.md](docs/launch-readiness.md). The latest verified baseline is [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867): **52/52 API tests passed**, with typecheck, route/isolation guards, Expo config, web export, and mobile validation green. [Staging smoke run 50724469389](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469389) is green.

The canonical staging API is deployed at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Live health reports Postgres ready, schema ready, durable storage ready, and zero missing tables; the approved seed remains 11 products / 81 units with one priced belt. The protected [staging migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the inventory-sync migration without reseeding, and [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) attempt 2 retained artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) with the same schema evidence.

Latest hosted Android evidence — run 50764442208 passed on the current app source; artifacts [17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629) and [17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092). Physical-device evidence remains open.

The active staging verification branch is `codex/staging-native-rebased` at [c7f4af3](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c7f4af3502655a6b85dae8b69f84b02eac7db131). The current-source Android release APK and hosted UI proof are recorded in [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208): the exact APK installed, `com.laposta.boutique/.MainActivity` became foreground, and the UI hierarchy showed the La Posta staging screen rather than Expo Dev Launcher or Android Launcher. Download the release APK from [artifact 17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629) and the sanitized device evidence from [artifact 17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092). This is hosted-emulator evidence, not physical-device evidence. iOS remains simulator-only until Apple Developer signing access; no store submission or production write has occurred.
Run the [staging database verification workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-db-verify.yml) only with staging secrets and explicit confirmation. Then run the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) after EXPO_TOKEN and EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app are configured. For a physical iPhone/iPad build choose platform ios and profile development. The EAS workflow validates the mobile source, builds development clients only, waits for completion, and uploads JSON evidence; it never submits to Apple or Google.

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
