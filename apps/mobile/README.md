# La Posta Mobile (Expo)\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [fd578ba2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/fd578ba24f8526193f81097146804065c7acefca)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52677808960](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808960)
- Preceding PR CI: [run 52677814281](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677814281)
- Latest staging smoke: [run 52677808973](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808973)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

## Current source and staging evidence

- The generated evidence block above is the current branch snapshot. Protected historical authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711); neither is a substitute for the newer current-branch validation.

- Current SDK 54 staging branch: [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2). Current branch head is [a1d9a080](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a1d9a080a28b8682dc312ec1c6615870786a5e85) (documentation-only); the validated runtime candidate is [a0dec859](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a0dec859f6c8ebd2ab2ce4fb2e0ebe14519744d0) on the READY [preview](https://la-posta-boutique-staging-etzua9mp0.vercel.app).
- Latest green source authority: [Push CI run 52645200366](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200366) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and light Muse-directed visual parity. The preceding PR validation [run 52645207689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645207689) was also green; the older 523466 runs remain approved historical evidence.
- Canonical staging API: [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). The SDK 54 branch is a staging candidate; it has not been deployed to the canonical runtime.
- [Current staging smoke run 52645200300](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200300) is the verified durable Postgres baseline: 11 products, 81 units, public reads, and protected admin routes. The older smoke runs remain historical evidence.
- The candidate includes a read-only [deployment identity workflow](../.github/workflows/staging-deployment-identity.yml); the validated runtime preview is READY, while canonical promotion remains open. The verified runtime candidate is [a0dec859](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a0dec859f6c8ebd2ab2ce4fb2e0ebe14519744d0) at [the preview](https://la-posta-boutique-staging-etzua9mp0.vercel.app); no write was performed.
- [Android Gradle run 52646936253](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936253) passed and uploaded [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986), containing `la-posta-android-development-local.apk`, its SHA-256 file, and a staging manifest. SHA-256: `713bb9ea63ad2428821b81a4cf97fc87157d1decdfb804dcf8c7e7b3d47a163b`. This is not physical-device evidence.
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
