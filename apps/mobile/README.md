# La Posta Mobile (Expo)

## Current source and staging evidence

- [CI run 50960530008](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50960530008) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity.
- [Staging smoke run 50966606813](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606813) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin routes.
- Active branch: `codex/staging-native-rebased`; application code candidate [e38ba5e0](https://github.com/outtaCitylim-source/la-posta-boutique/commit/e38ba5e0190f5e448d996c013657f17ecfe7c006); current workflow head [4b87f65c](https://github.com/outtaCitylim-source/la-posta-boutique/commit/4b87f65cc25cc39a2e39462c4cf0f7f245049596).
- Canonical API: `https://la-posta-boutique-staging.vercel.app`.
- Previous Android candidate [run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the APK but failed hosted UI evidence because the guest could not resolve the staging hostname and software installation exceeded the helper wrapper; [diagnostics artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained.
- Current Android hosted revalidation: [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) completed successfully using API 34 x86_64 software emulation with the documented full DNS list and extended bounded timeouts. [evidence artifact 17512354222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17512354222) contains the API-connected UI marker and screenshot. This is not physical-device evidence.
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
    npx eas-cli@latest build --platform ios --profile development --wait
    npx eas-cli@latest build --platform ios --profile development-simulator --wait

Use \`development\` for a physical iPhone/iPad and \`development-simulator\` only for Simulator. Do not put Expo tokens, Apple credentials, certificates, private keys, or UDIDs in chat/source.

For Android, use the local Gradle workflow and the current APK artifact while EAS Android quota is unavailable. Hosted-emulator evidence is not physical-device proof.

## Apple-first device path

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
