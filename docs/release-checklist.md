# La Posta release checklist\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52646936108](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936108)
- Preceding PR CI: [run 52646945375](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646945375)
- Latest staging smoke: [run 52646936093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936093)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

This checklist follows [docs/launch-readiness.md](launch-readiness.md), which is the authoritative current status and test count. It records gates; it does not authorize production writes, live cards, or store submission.

The generated evidence block above is the current snapshot. Protected historical authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [Staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711); the current candidate runs are listed below. The root README was not edited.

## Current candidate — December 30, 2026

- Branch: `codex/expo-sdk54-api36-staging-v2`; current branch head [a1d9a080](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a1d9a080a28b8682dc312ec1c6615870786a5e85) is documentation-only, with validated runtime candidate [a0dec859](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a0dec859f6c8ebd2ab2ce4fb2e0ebe14519744d0) on the READY non-canonical [preview](https://la-posta-boutique-staging-etzua9mp0.vercel.app). The branch is not merged or promoted to the canonical alias.
- Latest green authority: [push CI run 52645200366](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200366) and [PR CI run 52645207689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645207689) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity. The earlier 523466 runs remain historical evidence.
- [SDK 54 Android Gradle run 52646936253](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936253) passed and uploaded [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986); SHA-256 is `713bb9ea63ad2428821b81a4cf97fc87157d1decdfb804dcf8c7e7b3d47a163b`. This is ready for physical Android installation, not physical-device proof by itself.
- [Current staging smoke run 52645200300](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200300) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin routes. The earlier runs remain historical evidence.
- [Android run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the current staging release APK successfully; build job [157341670912](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850/job/157341670912) passed.
- Hosted Android emulator job [157344873736](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850/job/157344873736) failed with guest DNS resolution and slow-install timeout; [diagnostic artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained. It is not a UI pass.
- Corrected Android revalidation [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) completed successfully with the expanded DNS/network and timeout settings. [evidence artifact 17512354222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17512354222) contains the passing hosted UI evidence.
- [Latest Android run 50988698303 (attempt 2)](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed after the first attempt encountered transient hosted-emulator DNS failure. Retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the strict `STAGING · Development build · API connected` marker and produced [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277); the same run retained [staging APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). This is hosted-emulator evidence, not physical-device proof.
- [Latest Android retry run 51108484027](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51108484027) did not replace the hosted pass: the APK launched and rendered the La Posta hero, package, catalog seed, and truthful `STAGING · Development build · Seed preview` state, but the emulator repeatedly reported `unknown host la-posta-boutique-staging.vercel.app` during its network preflight. [Diagnostic artifact 17571791174](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17571791174) is retained. This is a hosted-runner DNS/network failure, not evidence of an app crash or source regression; keep [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) as the latest passing hosted API-connected evidence.
- Public launch and Dana pilot remain **NO-GO** until the open gates below close.

## Gate state

- [x] API/source CI, typecheck, Expo config, web export, mobile validation, route guards, and visual parity.
- [x] Canonical staging health, durable Postgres, approved seed, public reads, and protected admin guards.
- [x] Inventory migration passed.
- [ ] Current-release backup/restore rerun. Historical proof is retained at [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926); it is not current-release proof.
- [x] Current-source Android release APK packaging.
- [x] Latest hosted Android emulator terminal evidence for Android [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303); [retry job 157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the API-connected marker and [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277).
- [ ] Install the current SDK 54 APK from artifact 18198820986 on a physical Android device and record business-flow evidence.
- [x] Current branch documentation gate passed on branch head `a1d9a080`; the root README was not modified.
- [ ] Apple Developer access, registered iPhone/iPad, iOS credentials, and physical iOS development build.
- [ ] Physical iPhone/iPad and Mac browser evidence.
- [ ] Guarded synthetic write evidence: receiving, cash/check, receipt, duplicate tap, reservation oversell, refund, void, closeout, and final seed invariants.
- [ ] Guarded synthetic photo persist/reload/remove evidence.
- [ ] Dana's ten prices, real photos, policies, launch answers, URLs/hours, staff/PIN setup, and pilot approval.
- [x] P0 payment truth: Stripe/Square/Clover remain `not_connected`; card-terminal behavior never reports processor success.
- [ ] Public card-payment matrix after separate Dana/provider test-mode approval.
- [ ] Final icon, splash, package/bundle identity, privacy/support metadata, signing, store-account readiness, and written release approval.

## Exact next order

1. Treat hosted Android evidence as closed from [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303).
2. Install the current SDK54 APK from [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986) on a physical Android device and complete the Android checklist.
3. Activate Apple Developer access, register iPhone/iPad, build `ios/development`, install, and complete the iPhone/iPad checklist.
4. Test Mac browser storefront and business workflows.
5. Run guarded write/photo workflows with synthetic credentials and explicit YES.
6. Restore and verify the approved seed; inspect artifacts for secrets.
7. Dana supplies/approves business data and completes the cash/check pilot.
8. Only with separate approval, run the payment matrix and finish release metadata.

## Mobile source validation

    cd apps/mobile
    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This is a source/config/export gate, not physical-device evidence. Use [docs/ios-development-handoff.md](ios-development-handoff.md) for the Apple-first build path.

## Safety

- Staging only; no production writes.
- Synthetic data only; no Dana production PIN or real card data.
- No secrets in chat, source, logs, screenshots, or artifacts.
- No App Store or Google Play submission.
