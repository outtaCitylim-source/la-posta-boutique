# La Posta Mobile (Expo)

## Post-merge receiving build state — December 20, 2026

The retry-safe receiving client and API are merged at [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428). The current Android development APK is [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), from [run 50664237786](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786), SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. Hosted emulator inspection is still pending; this APK has not yet been installed on a physical Android device.

The API migration, source checks, staging smoke, database verification, and backup/restore passed after merge. Run the guarded live receiving evidence only after explicit `YES` authorization; production and payment providers remain untouched.


Stock receipts are retained on the device until the API confirms them, so
retries reuse the same reference. Apply the receiving migration and deploy the
updated API before using this flow on staging. If a receipt cannot be retried,
reconcile its reference and stock against the ledger before explicitly clearing
it; clearing an unconfirmed receipt can permit duplicate stock if re-entered.

The mobile app is an Expo SDK 52 staging client for the shared La Posta API. Dana's primary business surface is Apple-first: iPad/iPhone layout and physical-device verification are the release priority, while Android uses the same API, permissions, catalog, register, inventory, and offline cash/check behavior. The cross-platform visual contract is [docs/visual-parity-spec.md](../../docs/visual-parity-spec.md).

## Current staging build state

- Branch: codex/staging-native-final.
- Canonical branch: codex/staging-native-final. It includes the durable inventory-reference migration, staging workflow hardening, mobile build validation guard, launch-documentation drift guard, and post-evidence approved-catalog assertions.
- API: https://la-posta-boutique-staging.vercel.app.
- Current source baseline: [CI run 50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808), 43/43 API tests passed, typecheck/config/export validation passed.
- Current staging smoke: [run 50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747), Postgres/schema/durable-store ready, 11 products / 81 units, public reads passed, admin guards protected.
- Live schema evidence: [migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) and successful [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).
- Expo project: drich710/la-posta-boutique.
- Bundle/package identity: com.laposta.boutique. Treat it as a staging placeholder until Dana approves the final identity.
- Existing iOS Simulator development build: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd). Simulator-only; it is not physical-device evidence.
- Current-code Android EAS rebuild: [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the Expo Free-plan Android quota is exhausted until January 1, 2027. Do not retry it while the quota is exhausted.
- Android packaging baseline: [local Gradle run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) succeeded on the app-equivalent commit `5886ea40e2a520b65e2026f59afeb29abad0a090` and retained [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410). It is a staging-only debug-development APK baseline. Hosted emulator run 25 and local run 6 are historical/partial; run 25 proved install and MainActivity launch but not a verified UI hierarchy. Current-source local Android run [9](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786) built and retained [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841); SHA-256: `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. Physical installation remains open. Hosted Android run [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) built the APK and is still inspecting the emulator; no hosted UI pass is claimed yet. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) uploaded [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797), but its emulator timed out before boot and that artifact predates the latest visual-token commit.
- No App Store Connect or Google Play submission has been made. Production remains untouched.

## Repeatable source validation

From apps/mobile:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

npm run validate runs, in order:

1. npm run typecheck
2. npx expo config --json
3. npx expo export --platform web

The repository CI workflow runs the same command. This is a source/config/export gate, not physical-device evidence.

## Repeatable native build commands

These commands are staging development builds only and require the Expo token in the local environment or CI secret manager. Never paste the token into source or chat.

    export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
    export EXPO_PUBLIC_ENVIRONMENT=staging
    npx eas-cli@latest build --platform ios --profile development --wait
    npx eas-cli@latest build --platform ios --profile development-simulator --wait
    npx eas-cli@latest build --platform android --profile development --wait

Use development for a physical iPhone/iPad internal build. Use development-simulator only for an iOS Simulator. Android EAS development is currently blocked by the Expo Free-plan quota; the quota-independent local Gradle workflow produced the current-source staging APK in [run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786), retained in [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. It still needs physical-device verification.

## Apple-first physical-device path

Read [docs/ios-development-handoff.md](../../docs/ios-development-handoff.md) before building a physical iPhone/iPad version.

The one-time order is:

1. Activate Apple Developer membership for the signing account.
2. Connect each iPhone/iPad to the Mac, trust the Mac, and enable Developer Mode.
3. From this project, run npx eas-cli@latest device:create for each device and confirm with npx eas-cli@latest device:list.
4. Run npx eas-cli@latest credentials -p ios interactively and let EAS manage the development credentials.
5. Run the physical build with platform ios and profile development.
6. Install the internal .ipa from the EAS build page or Expo Orbit.
7. Record device model, OS, build ID, staging label/API host, test results, and sanitized screenshots in [docs/device-test-checklist.md](../../docs/device-test-checklist.md).

Apple passwords, certificates, private keys, UDIDs, and Expo tokens stay in the secure prompts/secret manager. They do not belong in chat, source, or artifacts.

## CI build path

The [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) is manual and staging-only. It validates the source, refuses a non-canonical API host, waits for EAS completion, and uploads JSON evidence. To prepare the physical iOS build, choose:

    Branch: codex/staging-native-final
    Platform: ios
    Profile: development

The workflow never submits to Apple or Google. The Android nonblocking workflow must not be treated as a current-build pass while the Expo quota is exhausted.

## Device-testing milestone

Use the [physical-device handoff](../../docs/physical-device-handoff-2026-12-20.md) for the current APK artifact, Android installation, and iPhone/iPad evidence order.


The app is not release-ready until a tester records real-device/browser evidence:

- Android: install a current APK when Expo capacity allows it; verify staging label/API host, login through SecureStore, camera/photo flow, offline cash/check queue, receipt, restart, and duplicate-tap behavior.
- iPhone: install a signed internal development build and run the same business flow.
- iPad: verify the wide business layout, rotation, keyboard-safe register, camera/photo flow, and staff permissions.
- Mac: run the responsive storefront and business workflow against staging and retain screenshots/receipt IDs.

Card and processor-backed tenders remain disabled or truthful until the separate authorized payment matrix passes.
