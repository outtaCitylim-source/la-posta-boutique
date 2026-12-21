# La Posta Native Build Pack

**Current snapshot:** December 21, 2026  
**Scope:** canonical staging only; no store submission.

## Canonical targets

- Branch: \`codex/staging-native-rebased\`, head [aadc691c](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aadc691c99fd5bdb33cfd4a9b68d4ad7b47f171d).
- API: \`https://la-posta-boutique-staging.vercel.app\`.
- Expo project: \`drich710/la-posta-boutique\`.
- Package/bundle placeholder: \`com.laposta.boutique\`.
- [CI run 50845488471](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488471) is the current source authority at **52/52 API tests**.
- [Staging smoke run 50845488497](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488497) is the current staging authority.
- Migration: [run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764).
- Backup/restore: [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

## Source gate

    cd apps/mobile
    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This is a source/config/export gate, not physical-device evidence.

## Android

- Release APK build: [run 50845488495](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495).
- APK: [artifact 17455604906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17455604906).
- APK SHA-256: \`a43c167666b3df361252c87f4d9abd793c9c39557ffbc52ce6ec7d7ff66fefa2\`.
- Hosted emulator job: [156932960503](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495/job/156932960503), **pending**. It is not a pass until the strict UI marker \`STAGING · Development build · API connected\` is present in a terminal evidence artifact.
- Prior run 50832827400 failed in the hosted macOS emulator network path and is historical.
- Android EAS remains quota-blocked until January 1, 2027; do not retry it while exhausted.
- After the hosted job, install the APK on a real Android device and complete the device checklist.

## iOS/iPadOS

After Apple Developer access is active:

    cd apps/mobile
    npm ci
    npm run validate
    npx eas-cli@latest device:create
    npx eas-cli@latest device:list
    npx eas-cli@latest credentials -p ios
    npx eas-cli@latest build --platform ios --profile development --wait

Use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) for a staging-only development build. Do not select a Simulator profile for physical-device evidence.

## Evidence

Record build ID, URL, branch/commit, platform/profile, API host, device model/OS, tester, timestamp, screenshots, receipt IDs, and pass/fail. Keep all evidence sanitized.

## Release boundary

Native packaging is not pilot readiness. Physical devices, guarded writes/photos, Dana approval, payment authorization, metadata, and final release approval remain open. No App Store Connect or Google Play submission.
