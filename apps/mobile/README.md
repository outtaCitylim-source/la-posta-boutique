# La Posta Mobile (Expo)

The staging API URL is supplied by `EXPO_PUBLIC_API_BASE_URL`, embedded by `app.config.js`, and read from either source at runtime. A native build must show `API connected` before it is accepted as live staging evidence; `Seed preview` is only the labelled offline fallback.

Latest hosted Android evidence — [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208) passed strict UI inspection on API 35; artifacts [17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629) and [17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092). Physical iOS/Android device evidence remains open.


Current source validation: [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and the visual-parity guard on the active staging verification branch.
## Latest staging/native build evidence — December 21, 2026

The canonical branch is `codex/staging-native-final`. The latest application-source hardening baseline is [e2f62fd](https://github.com/outtaCitylim-source/la-posta-boutique/commit/e2f62fd0f017ba77a23dc83affde8d2f86bd9e7c). Documentation-only commits may be newer than that source baseline; they do not change the deployed application. The latest hosted Android attempt is [run 50724469429](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469429) / [job 156523978892](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469429/job/156523978892).

- APK packaging passed and the package installed.
- `com.laposta.boutique/.MainActivity` returned `Status: ok`.
- The hosted emulator did not display a La Posta screen. The launcher remained focused and UiAutomator reported permission/no-file and system-UI failures.
- [Artifact 17407146718](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17407146718) is retained for diagnostics only; it is not physical-device evidence or a hosted UI pass.
- The latest application/source baseline is [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867), **52/52 API tests passed** with typecheck/config/export/mobile validation green.
- Staging remains the only target. Production, App Store Connect, Google Play, real payment data, and guarded live writes remain untouched.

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
- Current source baseline: [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) is the latest verified application baseline at **52/52 API tests**; the branch also includes staging-only emulator/CI hardening.
- Current staging smoke: [run 50724469389](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469389), Postgres/schema/durable-store ready, 11 products / 81 units, public reads passed, admin guards protected.
- Live schema evidence: [migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) and successful [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).
- Expo project: drich710/la-posta-boutique.
- Bundle/package identity: com.laposta.boutique. Treat it as a staging placeholder until Dana approves the final identity.
- Existing iOS Simulator development build: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd). Simulator-only; it is not physical-device evidence.
- Current-code Android EAS rebuild: [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the Expo Free-plan Android quota is exhausted until January 1, 2027. Do not retry it while the quota is exhausted.
- Current Android hosted evidence: [run 50724469429](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469429) packaged and installed the APK, but hosted UI inspection still failed after disabling the optional crashing packages; diagnostic [artifact 17407146718](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17407146718) is retained. Physical Android installation remains open.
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

Use development for a physical iPhone/iPad internal build. Use development-simulator only for an iOS Simulator. Android EAS development is currently blocked by the Expo Free-plan quota; the quota-independent local Gradle workflow produced the current-source staging APK in [run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50721968284), retained in [artifact 17405172101](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17405172101), SHA-256 `6a5a2d6c111fe88d4b4727651a8e01bf1f7724d06989fea4dcea98583992be1d`. It still needs physical-device verification.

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
