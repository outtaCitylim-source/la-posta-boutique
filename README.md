# La Posta P0 Launch System — staging handoff

## Current status

The authoritative status and automated test count are in [docs/launch-readiness.md](docs/launch-readiness.md).

- Current SDK 54 staging branch: [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2) at [fb8dfeab](https://github.com/outtaCitylim-source/la-posta-boutique/commit/fb8dfeab94e03d890635d692288ea49f3e52bae4).
- [CI run 51922276636](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51922276636) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and light Muse-directed visual parity.
- [Staging smoke run 51922276668](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51922276668) remains the verified durable Postgres baseline: 11 products, 81 units, public reads, and protected admin-route checks.
- [SDK 54 Android Gradle run 51922982624](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51922982624) produced [artifact 17903001448](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17903001448) for staging-only physical Android installation. SHA-256: `de041774e6dc06e14ead8bab18042b0cc03748ba9621bdc75d8137a496812ec1`.
- **Decision: NO-GO** for public release and Dana's internal pilot until physical-device, guarded-write/photo, Dana, payment-approval, and release gates pass.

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

The current authoritative count is 52/52 in [CI run 51922276636](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51922276636). These are source/config/export checks, not physical-device proof.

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
