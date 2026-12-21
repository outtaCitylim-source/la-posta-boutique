# La Posta Native Build Pack

Latest source revalidation: [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed 52/52 API tests and mobile validation; [Staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed durable Postgres health and approved-seed invariants. Current code: [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f).


Current source validation: [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and the visual-parity guard on the active staging verification branch.
**Current handoff:** December 21, 2026
**Scope:** canonical staging only; no store submission.

This is the active operator handoff for building and testing the native clients. The current status and test count remain authoritative in [docs/launch-readiness.md](launch-readiness.md).

## Canonical targets

- Branch: codex/staging-native-rebased
- API: https://la-posta-boutique-staging.vercel.app
- Expo project: drich710/la-posta-boutique
- Package/bundle placeholder: com.laposta.boutique
- Environment: staging
- API/source authority: [CI run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) records 52/52 API tests passed; latest post-hardening validation is [run 1209](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629).
- Staging smoke authority: [run 50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677) passed the canonical staging health, catalog, public-read, and protected-route checks.
- Authority smoke: [50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677); latest smoke: [50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677).

## Source gate

From apps/mobile:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

The EAS, Android local, and Android emulator workflows run the staging URL guard and the source validation gate before building. A passing source gate is not physical-device evidence.

## Android path

The quota-independent Android path is currently green for staging. Do not submit it to Google Play.

- Hosted Android release/emulator proof: [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298).
- The release APK [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) has SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`.
- The emulator evidence [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339) shows the installed app at `com.laposta.boutique/.MainActivity` with `STAGING · Development build · API connected`.
- The release workflow verified that the compiled JavaScript contains `la-posta-boutique-staging.vercel.app`; the live preflight returned Postgres/schema/durable-store ready with 11 products and 81 units.
- The local development APK workflow is also green at [run 50776902782](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50776902782); it is the debug/development path and still requires physical-device installation.
- Expo EAS Android remains quota-blocked until January 1, 2027. Do not retry EAS Android while that quota is exhausted.
- Hosted-emulator evidence is not physical-device evidence. Dana's Android device and the Apple iPhone/iPad still need installation and business-flow evidence.


Run the current-code local APK workflow instead:

[Android local development](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-local-development.yml)

Then run:

[Android emulator smoke](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/android-emulator-smoke.yml)

The local workflow creates an ephemeral debug signing key, builds assembleDebug, writes a staging manifest and SHA-256, and uploads the APK. Older hosted-emulator timeout diagnostics, including package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) and package/evidence run [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968), are historical and are not current status. The current hosted UI pass is [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298), with sanitized evidence [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339). These workflows do not submit to Google Play.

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

For GitHub Actions, open the [dedicated iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) and click **Run workflow**. It is already pinned to `codex/staging-native-rebased`, `ios`, and the `development` profile.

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
