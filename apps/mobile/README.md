# La Posta Mobile (Expo)

## Current source and staging evidence

- Approved launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [Staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711). Newer candidate runs 52631064037, 52631070509, and 52631063911 are recorded below as additional green evidence; they do not replace the approved authority without root README approval.

- Current SDK 54 staging branch: [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2) at [9023b433](https://github.com/outtaCitylim-source/la-posta-boutique/commit/9023b43323f0ac2cc41aa8951f559e870d53dfd6). The runtime candidate is deployed from `0941b42f`; the branch head is now fully CI-tested.
- Latest green source authority: [Push CI run 52631064037](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52631064037) and [PR CI run 52631070509](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52631070509) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and light Muse-directed visual parity on `9023b433`. The older 523466 runs remain historical evidence.
- Canonical staging API: [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). The SDK 54 branch is a staging candidate; it has not been deployed to the canonical runtime.
- [Current staging smoke run 52631063911](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52631063911) is the verified durable Postgres baseline: 11 products, 81 units, public reads, and protected admin routes. The older 523466 smoke remains historical evidence.
- The candidate includes a read-only [deployment identity workflow](../.github/workflows/staging-deployment-identity.yml); the current runtime candidate is deployed on the READY [preview](https://la-posta-boutique-staging-9zb94nl0r.vercel.app) at `0941b42f`, while canonical promotion remains open. [Staging smoke 52631063911](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52631063911) passed; no write was performed.
- [Android Gradle run 51928188553](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188553) passed and uploaded [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326), containing `la-posta-android-development-local.apk`, its SHA-256 file, and a staging manifest. SHA-256: `dcab1042c95457ada0b1b4b7b97295fcb4f55869342ed5aca4f91c49f10cf9d3`. This is not physical-device evidence.
- Physical iOS remains open until Apple signing and a real-device install are verified.
- EAS Android cloud builds remain quota-limited; use the quota-independent Gradle path for staging and do not submit to Google Play.

## Source validation

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This runs TypeScript typecheck, Expo config validation, and web export. A passing source gate is not physical-device evidence.

## Native build commands

    export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
    export EXPO_PUBLIC_ENVIRONMENT=staging
    npm run build:ios:device
    npm run build:ios:simulator

Use `development` for a physical iPhone/iPad and `development-simulator` only for Simulator. Do not put Expo tokens, Apple credentials, certificates, private keys, or UDIDs in chat/source.

For Android, use the local Gradle workflow and the current APK artifact while EAS Android quota is unavailable. Hosted-emulator evidence is not physical-device proof.

## Apple-first device path

1. Activate Apple Developer membership.
2. Connect each iPhone/iPad to the Mac, trust the Mac, and enable Developer Mode.
3. Run `npx eas-cli@latest device:create` and `device:list`.
4. Run `npx eas-cli@latest credentials -p ios` interactively.
5. Run `npx eas-cli@latest build --platform ios --profile development --wait`, or use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml).
6. Install the internal IPA and complete [docs/device-test-checklist.md](../../docs/device-test-checklist.md).

The workflow is staging-only and never submits to Apple or Google.

## App behavior contract

The client must show a visible staging/development label. `API connected` is accepted only when the canonical staging health/catalog request succeeds. `Seed preview` is a labelled offline fallback, not live evidence. Register and Products use the authenticated full catalog; public Shop uses public catalog data. Cash/check offline retries preserve the same client reference and sync idempotently. Card/processor tenders never become a false successful payment.

## Evidence

For each device record model, OS, build ID, branch/commit, profile, API host, tester, timestamp, screenshots, receipt IDs, and pass/fail. Keep evidence sanitized and staging-only.

## Historical iOS build finding — December 24, 2026

The iOS simulator workflow reached Expo with the token and the project linked correctly. [Run 51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093) used `macos-sonoma-14.6-xcode-16.1` and failed before compilation in `INSTALL_PODS` with `spawn pod ENOENT`; [artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490) contains the redacted phase log. This is not a La Posta API/UI failure. Use the local Mac path after Apple Developer/Xcode/CocoaPods setup, and do not keep retrying cloud builds automatically.


## Historical mobile dependency alignment — December 26, 2026

[Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The SDK 54 branch uses React Native 0.81.5; its regenerated lockfile, npm ci, typecheck, Expo config, web export, and Android Gradle build are green.
