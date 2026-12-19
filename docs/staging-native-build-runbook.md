# La Posta Native Build and Device Runbook

**Current snapshot:** December 19, 2026  
**Scope:** staging only; no production writes and no store submission.

Current status and the authoritative test count live in [docs/launch-readiness.md](launch-readiness.md). The authoritative source run is [CI 50432246608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246608), with 43/43 tests passed; the latest post-hardening validation is [CI 50432246608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246608). The authoritative smoke is [50432246769](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246769); the latest smoke is [50432246769](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246769).

## Build sequence

### Android

1. Open the [Android local development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-local-development.yml).
2. Click **Run workflow**. It is pinned to codex/staging-native-final and the canonical staging API.
3. Retain the APK, SHA-256, staging manifest, workflow URL, and artifact URL.
4. Run the [Android emulator smoke workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-emulator-smoke.yml).
5. The current local staging APK is retained in [local Gradle run 7](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50433471865), artifact [17286479382](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17286479382), built from the current branch commit `b0c6b66718dba0248284ce7da083c412271b82dd`. It is a debug-development APK; install it on a real Android device and complete [docs/device-test-checklist.md](device-test-checklist.md). Older run 6 and emulator run 23 artifacts are historical and do not replace this current build.
6. Install the retained APK on a real Android device and complete the Android section of [docs/device-test-checklist.md](device-test-checklist.md).

EAS Android is currently blocked by the Expo Free-plan quota. Do not retry it until capacity is available.

### iPhone and iPad

1. Activate Apple Developer membership for the signing Apple Account.
2. Connect each device to the Mac, trust the Mac, and enable Developer Mode.
3. From apps/mobile, run npm ci and npm run validate.
4. Register devices with npx eas-cli@latest device:create and confirm with device:list.
5. Run npx eas-cli@latest credentials -p ios interactively.
6. Build with npx eas-cli@latest build --platform ios --profile development --wait, or use the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) with ios/development.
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
