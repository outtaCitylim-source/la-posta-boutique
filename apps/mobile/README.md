# La Posta Mobile (Expo)

Latest source revalidation: [CI run 50802107719](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107719) passed 52/52 API tests and mobile validation; [Staging smoke run 50802107651](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107651) passed durable Postgres health and approved-seed invariants. Current code: [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f).

The staging API URL is supplied by `EXPO_PUBLIC_API_BASE_URL`, embedded by `app.config.js`, and read from either source at runtime. A native build must show `API connected` before it is accepted as live staging evidence; `Seed preview` is only the labelled offline fallback.

Latest hosted Android evidence — [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) passed strict UI inspection on API 35 and reported `API connected`; APK [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) has SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`, and sanitized evidence is [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339). Physical iOS/Android device evidence remains open.


Current source validation: [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and the visual-parity guard on the active staging verification branch.
## Latest staging/native build evidence — December 21, 2026

The active candidate branch is `codex/staging-native-rebased`; its native application remains on the validated staging baseline, and the branch now also contains the responsive visual-evidence workflow and synchronized release documentation.

- [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, staging guards, and visual-parity checks.
- [Android run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) built the release APK, verified the canonical staging host in the compiled bundle, installed `com.laposta.boutique/.MainActivity`, and captured `STAGING · Development build · API connected`.
- Release APK: [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066), SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`.
- Sanitized emulator evidence: [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339).
- The hosted emulator result is staging evidence only; it is not physical Android or iPhone/iPad evidence. iOS physical-device signing remains dependent on Apple Developer access.
- Production, App Store Connect, Google Play, real payment data, and guarded live writes remain untouched.


Stock receipts are retained on the device until the API confirms them, so
retries reuse the same reference. Apply the receiving migration and deploy the
updated API before using this flow on staging. If a receipt cannot be retried,
reconcile its reference and stock against the ledger before explicitly clearing
it; clearing an unconfirmed receipt can permit duplicate stock if re-entered.

The mobile app is an Expo SDK 52 staging client for the shared La Posta API. Dana's primary business surface is Apple-first: iPad/iPhone layout and physical-device verification are the release priority, while Android uses the same API, permissions, catalog, register, inventory, and offline cash/check behavior. The cross-platform visual contract is [docs/visual-parity-spec.md](../../docs/visual-parity-spec.md).

## Current staging build state

- Branch: codex/staging-native-rebased.
- Canonical branch: codex/staging-native-rebased. It includes the durable inventory-reference migration, staging workflow hardening, mobile build validation guard, launch-documentation drift guard, and post-evidence approved-catalog assertions.
- API: https://la-posta-boutique-staging.vercel.app.
- Current source baseline: [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) is the latest verified application baseline at **52/52 API tests**; the branch also includes staging-only emulator/CI hardening.
- Current staging smoke: [run 50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677), Postgres/schema/durable-store ready, 11 products / 81 units, public reads passed, admin guards protected.
- Live schema evidence: [migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) and successful [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).
- Expo project: drich710/la-posta-boutique.
- Bundle/package identity: com.laposta.boutique. Treat it as a staging placeholder until Dana approves the final identity.
- Existing iOS Simulator development build: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd). Simulator-only; it is not physical-device evidence.
- Current-code Android EAS rebuild: [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the Expo Free-plan Android quota is exhausted until January 1, 2027. Do not retry it while the quota is exhausted.
- Historical Android hosted diagnostic: [run 50724469429](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469429) is retained for troubleshooting only; it is superseded by the successful hosted proof in [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692). Physical Android installation remains open.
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

Use development for a physical iPhone/iPad internal build. Use development-simulator only for an iOS Simulator. Android EAS development is currently blocked by the Expo Free-plan quota; do not retry it while exhausted. The quota-independent local Gradle workflow remains available in [run 50776902782](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50776902782), with debug APK [artifact 17428180355](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17428180355), while the release-equivalent APK used for hosted proof is [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066). Both still require physical-device verification.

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

The [dedicated iOS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) is manual and staging-only. It validates the source, refuses a non-canonical API host, waits for EAS completion, and uploads JSON evidence. To prepare the physical iOS build, click **Run workflow** on the dedicated iOS workflow. It is already pinned to `codex/staging-native-rebased`, `ios`, and `development`.

The workflow never submits to Apple or Google. The Android nonblocking workflow must not be treated as a current-build pass while the Expo quota is exhausted.

## Device-testing milestone

Use the [physical-device handoff](../../docs/physical-device-handoff-2026-12-20.md) for the current APK artifact, Android installation, and iPhone/iPad evidence order.


The app is not release-ready until a tester records real-device/browser evidence:

- Android: install the current local-Gradle APK now; Expo Android capacity is not required for this path. Verify the staging label/API host, login through SecureStore, camera/photo flow, offline cash/check queue, receipt, restart, and duplicate-tap behavior.
- iPhone: install a signed internal development build and run the same business flow.
- iPad: verify the wide business layout, rotation, keyboard-safe register, camera/photo flow, and staff permissions.
- Mac: run the responsive storefront and business workflow against staging and retain screenshots/receipt IDs.

Card and processor-backed tenders remain disabled or truthful until the separate authorized payment matrix passes.
