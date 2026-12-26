# La Posta Mobile (Expo)

Staging-only Expo SDK 52 client for the La Posta business system. The app is designed Apple-first for iPhone and iPad, with the same register, catalog, inventory, receiving, permissions, offline cash/check, and closeout workflows on Android.

## Current verified state

- Canonical staging API: `https://la-posta-boutique-staging.vercel.app`.
- Live health is Postgres-backed and ready: `schemaReady: true`, `durableStoreReady: true`, 11 products, 81 units, and the approved belt price of $98.90.
- [CI run 51554326210](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51554326210) passed **55/55 API tests**, API typecheck, Expo config validation, web export, mobile validation, and the visual-parity guard.
- [Staging smoke run 51476288951](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51476288951) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin-route checks.
- Draft PR #27 adds the manual staging-only Android EAS development workflow and the physical-device runbook.
- [PR #27 CI run 51554326210](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51554326210) passed API/typecheck plus Expo config and TypeScript validation after the visual contract was corrected.
- [Draft PR #27](https://github.com/outtaCitylim-source/la-posta-boutique/pull/27) is not merged. Do not deploy it to the canonical staging alias until it is reviewed and explicitly approved.
- [Android hosted emulator run 51493541298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51493541298) launched the APK/package, but strict inspection ended inconclusive after DNS/partial connectivity and helper timeout; it is not physical-device evidence.
- The canonical Vercel alias is still serving an older ready deployment from `main`. That is intentional while PR #27 remains draft; the candidate is not deployed.

## Visual contract

The native app and web storefront use the screenshot-led light La Posta palette: warm white, blush surfaces, magenta branding, a gold staging strip, readable ink, and turquoise no-photo art. They share brand language, behavior, and staging truth.

- [Visual parity specification](../../docs/visual-parity-spec.md)
- [iOS staging device-build runbook](../../docs/ios-eas-device-runbook.md)
- [Local Mac/Xcode staging runbook](../../docs/ios-xcode.md)
- [iOS physical-device handoff](../../docs/ios-development-handoff.md)
- [Device-test checklist](../../docs/device-test-checklist.md)

Run the source-level visual gate from the repository root:

```bash
node scripts/verify-visual-parity.mjs
```

That gate is a regression guard, not proof of pixel-perfect Muse reproduction. Physical iPhone/iPad, Android, and Mac/browser screenshots are still required.

## Source validation

From `apps/mobile`:

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run validate
```

`npm run validate` runs TypeScript typecheck, Expo config validation, and web export. A passing source gate is not physical-device evidence.

## Staging environment

```bash
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
export EXPO_PUBLIC_ENVIRONMENT=staging
```

Run `node scripts/assert-staging-env.mjs` before a native build. Never point a development build at production and never place tokens, Apple credentials, certificates, private keys, device UDIDs, staff PINs, or database URLs in source or chat.

## Android development build

Use the manual GitHub Actions workflow **La Posta Android EAS development build (staging)** from [PR #27](https://github.com/outtaCitylim-source/la-posta-boutique/pull/27). Because PR #27 is still a draft, GitHub's web **Run workflow** button will appear only after this workflow exists on the default branch; after explicit approval and merge, choose the reviewed candidate branch. It:

- checks the canonical staging API and durable-store readiness;
- uses the existing `EXPO_TOKEN` secret without printing it;
- starts and polls the exact EAS Android `development` build;
- downloads the internal artifact and writes a redacted evidence manifest;
- never submits to Google Play.

If EAS Android quota is unavailable, use the quota-independent local Gradle APK workflow. Hosted-emulator evidence and an APK artifact do not replace a real Android phone test.

## iOS development build

Use the dedicated staging-only workflow after Apple Developer access and device registration are ready:

```bash
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
export EXPO_PUBLIC_ENVIRONMENT=staging
npm run build:ios:device
```

For a physical iPhone/iPad, use the [iOS staging device-build runbook](../../docs/ios-eas-device-runbook.md). A simulator build is useful for source validation but is not physical-device evidence. The previous cloud attempt stopped before compilation because the runner could not find CocoaPods (`spawn pod ENOENT`); do not repeatedly retry that path without fixing the runner/local Mac setup.

## Device evidence required for the internal pilot

On a real iPhone/iPad and a real Android phone, record the model, OS, build ID, commit SHA, API host, tester, timestamp, screenshots, and pass/fail for:

- clean install and first launch;
- visible staging badge and API-connected state;
- staff PIN login and role permissions;
- catalog reads and inventory receiving;
- duplicate-tap retry and photo capture/upload/reload/remove;
- offline -> reconnect recovery;
- approved Turquoise Belt cash/check flow: $98.90 subtotal + $8.16 tax = $107.06; $110.00 cash -> $2.94 change;
- receipt, refund/void behavior as approved for staging, and closeout.

Remove secrets, PINs, customer PII, and payment credentials from screenshots. Do not mark the internal pilot ready from a simulator, design preview, or hosted emulator alone.

## Payment and production boundary

Card processing remains disconnected until Dana approves the processor account and the complete staging test matrix passes. Cash/check testing uses staging data only. No production writes, real card charges, App Store submission, or Google Play submission are part of this build path.
