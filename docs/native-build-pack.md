# La Posta Native Build Pack

**Current snapshot:** December 22, 2026  
**Scope:** canonical staging only; no store submission.

## Canonical targets

- Branch: [codex/staging-native-rebased](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/staging-native-rebased); mobile source head [2f67def8](https://github.com/outtaCitylim-source/la-posta-boutique/commit/2f67def82f8e182e78197ea34a05a0242f34a96c).
- API: \`https://la-posta-boutique-staging.vercel.app\`.
- Expo project: \`drich710/la-posta-boutique\`.
- Package/bundle placeholder: \`com.laposta.boutique\`.
- [CI run 51063034294](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51063034294) is the current source authority at **52/52 API tests**.
- [Staging smoke run 51063034292](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51063034292) is the current staging authority.
- Migration: [run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764).
- Backup/restore: [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

## Source gate

    cd apps/mobile
    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This is a source/config/export gate, not physical-device evidence.

## Android

- Latest Android hosted revalidation: [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed on retry after a transient guest-DNS failure. [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the strict API-connected UI marker; [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) is retained. This is hosted-emulator evidence, not physical-device proof.
- The previous hosted candidate [run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) failed guest DNS/slow-install evidence; [diagnostic artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained.
- The hosted Android gate is passed because the strict UI marker `STAGING · Development build · API connected` is present in the terminal evidence artifact. This still does not replace physical-device testing.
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
    npm run build:ios:device

Use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) for a staging-only development build. Do not select a Simulator profile for physical-device evidence.

## Evidence

Record build ID, URL, branch/commit, platform/profile, API host, device model/OS, tester, timestamp, screenshots, receipt IDs, and pass/fail. Keep all evidence sanitized.

## Release boundary

Native packaging is not pilot readiness. Physical devices, guarded writes/photos, Dana approval, payment authorization, metadata, and final release approval remain open. No App Store Connect or Google Play submission.
