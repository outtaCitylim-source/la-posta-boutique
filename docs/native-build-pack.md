# La Posta Native Build Pack

**Current snapshot:** December 21, 2026  
**Scope:** canonical staging only; no store submission.

## Canonical targets

- Branch: \`codex/staging-native-rebased\`, head [16b449da](https://github.com/outtaCitylim-source/la-posta-boutique/commit/16b449da3b570fb6d28f1c09d527e5ea93b06bce).
- API: \`https://la-posta-boutique-staging.vercel.app\`.
- Expo project: \`drich710/la-posta-boutique\`.
- Package/bundle placeholder: \`com.laposta.boutique\`.
- [CI run 50852369166](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369166) is the current source authority at **52/52 API tests**.
- [Staging smoke run 50852369153](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369153) is the current staging authority.
- Migration: [run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764).
- Backup/restore: [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

## Source gate

    cd apps/mobile
    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This is a source/config/export gate, not physical-device evidence.

## Android

- Release APK build: [run 50852369243](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369243).
- APK: [artifact 17459418731](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17459418731).
- APK SHA-256: \`d47349f2426cb4b49a37dabcd506b6c6e39f02919144d655065d5c68f7be9d2e\`.
- Hosted emulator job: [156957278585](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369243/job/156957278585), **pending**. It is not a pass until the strict UI marker \`STAGING · Development build · API connected\` is present in a terminal evidence artifact.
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
