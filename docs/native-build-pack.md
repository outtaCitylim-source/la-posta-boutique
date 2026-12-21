# La Posta Native Build Pack


Current source validation: [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and the visual-parity guard on the active staging verification branch.
**Current handoff:** December 19, 2026
**Scope:** canonical staging only; no store submission.

This is the active operator handoff for building and testing the native clients. The current status and test count remain authoritative in [docs/launch-readiness.md](launch-readiness.md).

## Canonical targets

- Branch: codex/staging-native-final
- API: https://la-posta-boutique-staging.vercel.app
- Expo project: drich710/la-posta-boutique
- Package/bundle placeholder: com.laposta.boutique
- Environment: staging
- API/source authority: [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) records 52/52 API tests passed; latest post-hardening validation is [run 1083](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867).
- Staging smoke authority: [run 50724469389](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469389) passed the canonical staging health, catalog, public-read, and protected-route checks.
- Authority smoke: [50432246769](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246769); latest smoke: [50432246769](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246769).

## Source gate

From apps/mobile:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

The EAS, Android local, and Android emulator workflows run the staging URL guard and the source validation gate before building. A passing source gate is not physical-device evidence.

## Android path

The current-code EAS Android attempt is blocked by the Expo Free-plan quota until January 1, 2027. Do not retry EAS Android while the quota is exhausted. The quota-independent [Android local development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-local-development.yml) produced an app-equivalent staging APK in [run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538), retained in [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410). It is debug-development signed and still needs physical installation. The older local run 6 and hosted emulator runs 23 and 25 remain historical/partial; current-source local Android run [9](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50721968284) passed and retained [artifact 17405172101](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17405172101) with SHA-256 `6a5a2d6c111fe88d4b4727651a8e01bf1f7724d06989fea4dcea98583992be1d`; physical installation remains open. Hosted Android run [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) has built the APK and is still inspecting the emulator; no hosted UI pass is claimed yet. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) produced [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797), but its emulator timed out before boot and that artifact is historical. Run the [Android emulator smoke workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-emulator-smoke.yml) for hosted diagnostics.

Run the current-code local APK workflow instead:

[Android local development](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-local-development.yml)

Then run:

[Android emulator smoke](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-emulator-smoke.yml)

The local workflow creates an ephemeral debug signing key, builds assembleDebug, writes a staging manifest and SHA-256, and uploads the APK. Hosted emulator run 25 built an embedded-JavaScript assembleRelease APK, recovered from an install-verification timeout, launched the app, then lost the emulator connection during UI instrumentation. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) was the terminal diagnostic run: APK build and artifact upload passed, but the hosted emulator timed out before boot. The current-source package/evidence run is [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) and remains in progress; no current hosted UI pass is claimed. These workflows do not submit to Google Play.

## iOS path

The existing [iOS Simulator build](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is simulator-only.

After Apple Developer access is active:

    cd apps/mobile
    npm ci
    npm run validate
    npx eas-cli@latest device:create
    npx eas-cli@latest device:list
    npx eas-cli@latest credentials -p ios
    npx eas-cli@latest build --platform ios --profile development --wait

For GitHub Actions choose the [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) with:

    Branch: codex/staging-native-final
    Platform: ios
    Profile: development

Do not choose development-simulator for physical-device evidence. Apple passwords, certificates, private keys, UDIDs, and Expo tokens stay in secure prompts or secrets.

## Evidence to retain

For each build record:

- Build ID and URL.
- Commit/branch.
- Platform and profile.
- Staging API host.
- Package/bundle identifier.
- Device model and OS for physical tests.
- Tester, timestamp, screenshots, receipt IDs, and pass/fail.
- Sanitized artifact only.

## Release boundary

A native build proves packaging, not pilot readiness. The guarded staging write/photo workflows, physical-device checklist, Dana's business-data/pilot approval, payment matrix, and final release metadata remain open. No App Store Connect or Google Play submission is part of this handoff.
