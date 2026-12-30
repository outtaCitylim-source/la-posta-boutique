# La Posta Native Build Pack\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [fd578ba2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/fd578ba24f8526193f81097146804065c7acefca)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52677808960](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808960)
- Preceding PR CI: [run 52677814281](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677814281)
- Latest staging smoke: [run 52677808973](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808973)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Current snapshot:** December 28, 2026  
**Scope:** canonical staging only; no store submission.

## Canonical targets

- Candidate branch: [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2), source baseline [`1dc7b9bf`](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1dc7b9bf3f9572851b3af852a9fe44d3353eaa10). The branch is reconciled with current `main` in draft PR [#33](https://github.com/outtaCitylim-source/la-posta-boutique/pull/33).
- API: `https://la-posta-boutique-staging.vercel.app`.
- Expo project: `drich710/la-posta-boutique`.
- Package/bundle placeholder: `com.laposta.boutique`.
- Current SDK54 local Android build: [run 52646936253](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936253), [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986), SHA-256 `713bb9ea63ad2428821b81a4cf97fc87157d1decdfb804dcf8c7e7b3d47a163b`.
- The canonical staging runtime remains deployed from `main` until this candidate is reviewed and deliberately deployed; the smoke links below are runtime evidence, not proof that this candidate is live.
- [Push CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [PR CI run 52346620694](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346620694) are the current source authority at **52/52 API tests**.
- [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711) is the current staging authority.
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

## Historical native cloud result — December 24, 2026

The source/config gate remains green at [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and staging remains green at [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711). The latest iOS simulator diagnostic is [EAS run 51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093), [artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490): Expo accepted the project and explicit `macos-sonoma-14.6-xcode-16.1`, but its `INSTALL_PODS` phase failed with `spawn pod ENOENT`. The failure occurs before Xcode compilation and is not evidence of an app-source failure. Cloud EAS is now manual-dispatch only to prevent repeated quota/build consumption.

The next valid iOS evidence is a local Mac build after Apple Developer access, Xcode, and CocoaPods are available, or one deliberate EAS retry after Expo confirms the builder fix. Do not call the iOS gate passed until a simulator or physical device actually installs and runs the staging build.


## Historical mobile dependency alignment — December 24, 2026

[Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The active branch uses Expo SDK 54 with React Native 0.81.5; the earlier SDK52/React Native 0.76.x wording is historical and does not describe this candidate.
