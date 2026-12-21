# La Posta Native Build and Device Runbook

Latest source revalidation: [CI run 50802107719](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107719) passed 52/52 API tests and mobile validation; [Staging smoke run 50802107651](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50802107651) passed durable Postgres health and approved-seed invariants. Current code: [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f).


Current source validation: [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and the visual-parity guard on the active staging verification branch.
**Current snapshot:** December 21, 2026
**Scope:** staging only; no production writes and no store submission.

The authoritative source run is [CI 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629), with 52/52 tests passed; the latest post-hardening validation is the same CI run. The authoritative smoke is [50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677); the latest smoke is the same run.

## Build sequence

### Android

1. Open the [Android local development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-local-development.yml).
2. Click **Run workflow**. It is pinned to `codex/staging-native-rebased` and the canonical staging API.
3. Retain the APK, SHA-256, staging manifest, workflow URL, and artifact URL.
4. Run the [Android emulator smoke workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-emulator-smoke.yml).
5. Retain the hosted proof in [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) and [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339). The UI must report `STAGING · Development build · API connected`.
6. Install the retained APK on a real Android device and complete the Android section of [docs/device-test-checklist.md](device-test-checklist.md).

EAS Android is currently blocked by the Expo Free-plan quota. Do not retry it until capacity is available.

### iPhone and iPad

1. Activate Apple Developer membership for the signing Apple Account.
2. Connect each device to the Mac, trust the Mac, and enable Developer Mode.
3. From apps/mobile, run npm ci and npm run validate.
4. Register devices with npx eas-cli@latest device:create and confirm with device:list.
5. Run npx eas-cli@latest credentials -p ios interactively.
6. Build with `npx eas-cli@latest build --platform ios --profile development --wait`, or open the [dedicated iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) and click **Run workflow**; it is already pinned to the active branch and iOS development profile.
7. Install the internal IPA, then complete iPhone and iPad sections of the device checklist.

The existing iOS Simulator build is not physical-device evidence.

## Guarded staging evidence

After the current native build paths are available, run:

- [Staging write evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml)
- [Staging photo evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml)

Use synthetic owner secrets and enter YES. The updated verifiers assert the final approved catalog state: 11 products, 81 units, one priced belt, and ten unpriced products. Inspect artifacts for secrets before linking them.

## Device evidence

Record model, OS, build ID, profile, tester, timestamp, screenshots, receipt IDs, and pass/fail for:

- iPhone.
- iPad.
- Android.
- Mac browser.

A successful CI, simulator build, APK artifact, hosted emulator compile, or hosted UI failure record does not replace physical-device evidence.

## Release boundary

Do not call the internal pilot ready until native/device evidence, guarded staging evidence, and Dana's business-data approval are complete. Do not activate card payments or submit to Apple/Google from this runbook.
