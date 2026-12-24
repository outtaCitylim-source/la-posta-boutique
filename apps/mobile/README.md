# La Posta Mobile (Expo)

## Current source and staging evidence

- [PR #19 CI run 51481487580](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51481487580) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity.
- [staging smoke run 51476288951](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51476288951) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin routes.
- Canonical branch: `main`; current deployment baseline [711295c0](https://github.com/outtaCitylim-source/la-posta-boutique/commit/711295c0ea292180ffa73948687a588a7fa3d812); latest tested mobile/workflow candidate [6d13c0e2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/6d13c0e2bc7c487082f7ea8dec8edad0d4ad1131) from PR #19.
- Canonical API: `https://la-posta-boutique-staging.vercel.app`.
- Previous Android candidate [run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the APK but failed hosted UI evidence because the guest could not resolve the staging hostname and software installation exceeded the helper wrapper; [diagnostics artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained.
- Latest Android hosted revalidation: [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed on retry after a transient hosted-emulator DNS failure. [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the strict API-connected UI marker and screenshot; [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) is retained. This is not physical-device evidence.
- The earlier ARM64 experiment failed because that image architecture was unsupported on the x86_64 host; the workflow now uses the host-matching x86_64 image.
- Existing iOS Simulator build is [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd); simulator-only.
- Expo Android EAS remains quota-blocked until January 1, 2027. Use the quota-independent local Gradle path and do not repeatedly retry EAS Android.

The app is an Expo SDK 52 staging client. Dana's primary business surface is Apple-first: iPhone, iPad, and Mac receive the deepest visual and workflow review. Android uses the same API, permissions, catalog, register, inventory, and offline cash/check behavior. The cross-platform visual contract is [docs/visual-parity-spec.md](../../docs/visual-parity-spec.md), with the Muse design reference listed in [docs/device-test-checklist.md](../../docs/device-test-checklist.md).

## Source validation

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This runs TypeScript typecheck, Expo config validation, and web export. A passing source gate is not physical-device evidence.

## Native build commands

    export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
    export EXPO_PUBLIC_ENVIRONMENT=staging
    npm run build:ios:device
    npm run build:ios:simulator

Use \`development\` for a physical iPhone/iPad and \`development-simulator\` only for Simulator. Do not put Expo tokens, Apple credentials, certificates, private keys, or UDIDs in chat/source.

For Android, use the local Gradle workflow and the current APK artifact while EAS Android quota is unavailable. Hosted-emulator evidence is not physical-device proof.

## Apple-first device path

To generate and open the existing app in Xcode on a Mac, including simulator
and local device setup, see [docs/ios-xcode.md](../../docs/ios-xcode.md).
The `ios/` directory is generated locally and is not committed.

Read [docs/ios-development-handoff.md](../../docs/ios-development-handoff.md) before building a physical iPhone/iPad version.

1. Activate Apple Developer membership.
2. Connect each iPhone/iPad to the Mac, trust the Mac, and enable Developer Mode.
3. Run \`npx eas-cli@latest device:create\` and \`device:list\`.
4. Run \`npx eas-cli@latest credentials -p ios\` interactively.
5. Run \`npx eas-cli@latest build --platform ios --profile development --wait\`, or use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml).
6. Install the internal IPA and complete [docs/device-test-checklist.md](../../docs/device-test-checklist.md).

The workflow is staging-only and never submits to Apple or Google.

## App behavior contract

The client must show a visible staging/development label. \`API connected\` is accepted only when the canonical staging health/catalog request succeeds. \`Seed preview\` is a labelled offline fallback, not live evidence. Register and Products use the authenticated full catalog; public Shop uses public catalog data. Cash/check offline retries preserve the same client reference and sync idempotently. Card/processor tenders never become a false successful payment.

## Evidence

For each device record model, OS, build ID, branch/commit, profile, API host, tester, timestamp, screenshots, receipt IDs, and pass/fail. Keep evidence sanitized and staging-only.

## Current iOS build finding — December 24, 2026

The iOS simulator workflow reached Expo with the token and the project linked correctly. [Run 51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093) used `macos-sonoma-14.6-xcode-16.1` and failed before compilation in `INSTALL_PODS` with `spawn pod ENOENT`; [artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490) contains the redacted phase log. This is not a La Posta API/UI failure. Use the local Mac path after Apple Developer/Xcode/CocoaPods setup, and do not keep retrying cloud builds automatically.


## Mobile dependency alignment — December 24, 2026

[Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The active branch now uses the Expo SDK 52-compatible React Native patch; the earlier `0.76.5` warning is resolved.
