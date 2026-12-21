# La Posta P0 Launch System — staging handoff

## Current status

The authoritative status and automated test count are in [docs/launch-readiness.md](docs/launch-readiness.md).

- [CI run 50837900335](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900335) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity.
- [Staging smoke run 50837900338](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900338) passed Postgres/schema/durable-store checks, 11 products, 81 units, public reads, and protected admin-route checks.
- The current Android release APK is [artifact 17452729378](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452729378) from [run 50837900349](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900349), SHA-256 \`aa2703dbed8d31180378721a2c746c41e0f99a1451a612bdb76c391d850a857c\`.
- The Android hosted-emulator job [156906335900](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900349/job/156906335900) is still in progress. No hosted Android UI pass is claimed until that job produces terminal evidence.
- **Decision: NO-GO** for public release and Dana's internal pilot until device, guarded-write/photo, Dana, payment-approval, and release gates pass.

P0 includes the shared catalog, customer/staff registration, product management, inventory movement ledger, cash/check register, payment-ready truthful states, receipts, refunds, voids, closeout, consent, roles, and audit behavior. Stripe, Square, and Clover remain intentionally \`not_connected\` in P0.

Approved data only. The seed remains 11 products and 81 units; only the Turquoise Belt is priced at $98.90. Ten prices, real photos, policies, launch answers, and other business inputs are Dana-owned and must not be invented.

## Layout

- \`db/\`: canonical Postgres schema and approved seed
- \`server/src/\`: money, tax, ledger, permission, and API logic
- \`apps/mobile/\`: Expo React Native + TypeScript client
- \`api/\`: Vercel serverless API
- \`docs/\`: contract, visual parity, native build, device, pilot, and release evidence

Dana's primary business surface is Apple-first: iPhone, iPad, and Mac usability receive the deepest physical review. Android uses the same API, catalog, register, permissions, inventory, and offline cash/check behavior.

## Validation

From the repository root:

    npm install
    npm test
    npm run typecheck

From \`apps/mobile/\`:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

The current authoritative count is 52/52 in [CI run 50837900335](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900335). These are source/config/export checks, not physical-device proof.

## Native handoff

- [Native build pack](docs/native-build-pack.md)
- [Device checklist](docs/device-test-checklist.md)
- [Internal pilot matrix](docs/internal-pilot-readiness.md)
- [Release evidence index](docs/release-evidence-index.md)
- [iOS development handoff](docs/ios-development-handoff.md)
- [Visual parity specification](docs/visual-parity-spec.md)
- [La Posta Muse reference](https://muse.ai/s/la-posta-boutique-ei74x0uxe6xyxzm/SNnjcUBqNZNqz_3zJPjaxXfgcHsUE3rPpOhkx9-N9lw)

After Apple Developer access is active, register the iPhone/iPad, establish EAS-managed iOS credentials, and run the iOS development profile. Android EAS remains quota-limited; the local Gradle APK path is the current staging route.

## API and safety

Canonical staging API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). Never point local or CI work at production. Do not put tokens, PINs, database URLs, certificates, private keys, or payment credentials in chat, source, screenshots, or artifacts. Do not submit to Apple App Store or Google Play.
