# La Posta internal pilot readiness\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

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

**As of:** December 30, 2026
**Environment:** canonical staging only  
**Decision:** **NOT READY** for Dana's internal pilot. Public launch and store submission are out of scope.

The authoritative status and count are in [docs/launch-readiness.md](launch-readiness.md). This file is the operational gate matrix and must agree with that authority.

## Foundation

| Gate | Status | Evidence |
|---|---|---|
| API/source contract | PASS | [Push CI run 52645200366](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200366) + [PR CI run 52645207689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645207689) — **52/52 API tests passed** |
| Expo/mobile source validation | PASS | Current CI passed typecheck, Expo config, web export, mobile validation, staging guards, and visual parity |
| Canonical staging API | PASS | [Staging smoke run 52645200300](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200300) — health, catalog, public reads, and protected-route checks |
| Durable Postgres staging | PASS | Postgres/schema/durable store ready, zero missing tables, 11 products, 81 units |
| Inventory migration | PASS | [Run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the additive migration without reseeding |
| Backup/restore | OPEN | Historical [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) and [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) are retained, but current-release rerun is required |
| P0 payment truth | PASS | Cash/check path exists; provider connections remain `not_connected`; no real card data |
| Android release APK | [run 52646936253](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936253) | **PASS** — current SDK54 staging APK completed; [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986) contains the APK, SHA-256, and manifest. This is not physical-device proof. |
| Android hosted emulator | [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) | **PASS** — retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) installed and launched `com.laposta.boutique`; [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains `STAGING · Development build · API connected` and the 11/81 catalog view. Hosted evidence does not replace physical-device testing. |

## Open pilot gates

| Gate | What must happen |
|---|---|
| Current Android hosted result | PASS — [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303); [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the terminal API-connected UI evidence. |
| Physical Android | Install the current APK on a real Android device and complete the Android checklist with sanitized evidence. |
| Physical iPhone/iPad | After Apple Developer access, register both devices, establish EAS-managed iOS credentials, build `ios/development`, install, and test. |
| Mac browser | Test the business and storefront flows in the supported Mac browser against the canonical staging URL. |
| Guarded writes | Run staging write evidence with synthetic owner credentials and explicit YES: cash/check, receipt, duplicate tap, receiving, refund, void, closeout, reservation oversell, and final invariants. |
| Photo evidence | Run the guarded photo workflow and separately verify camera capture/reload/remove on iPhone and iPad. |
| Dana data and approval | Dana supplies and approves prices, real photos, policies, launch answers, privacy/support URLs, hours, staff/PIN setup, and pilot scope. |
| Payment approval | Keep Stripe/Square/Clover disconnected until Dana/provider test-mode authorization and the complete matrix are approved. |
| Release approval | Confirm icon, splash, identity, metadata, signing, and final written approval. |

## Exact order

1. Record the hosted Android gate as passed from [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303); use the current SDK54 APK from [artifact 18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986) for the real-device installation.
2. Run the Android section of [device-test-checklist.md](device-test-checklist.md) and retain sanitized physical-device evidence.
3. Activate Apple Developer access, register the iPhone/iPad, build the iOS development profile, install it, and run the iPhone/iPad sections.
4. Run the Mac browser check.
5. Run the guarded staging write and photo workflows with synthetic data and explicit YES.
6. Restore the approved 11-product/81-unit invariant and inspect every artifact for secrets.
7. Dana reviews the evidence, enters her business inputs, and approves the cash/check pilot.
8. Keep live cards and store submission outside this pilot until separately authorized.

## Safety boundary

No production writes, real payment data, Dana's production PIN, App Store submission, or Google Play submission. A green CI run or design preview never substitutes for physical-device evidence.
