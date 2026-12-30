# La Posta release evidence index

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [d12ce56a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d12ce56af1af1c32e74a531b27221be4d0588a46)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52721725489](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725489)
- Preceding PR CI: [run 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216)
- Latest staging smoke: [run 52721725511](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725511)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

## Current authority

Use [docs/launch-readiness.md](launch-readiness.md) as the single current authority for launch status and the **52/52** automated API-test count. This index lists the evidence that supports that decision. Historical links do not override the generated block above.

| Area | Current evidence | Status |
|---|---|---|
| API and source CI | [Push CI 52721725489](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725489) · [preceding PR CI 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216) | **PASS** — 52/52 API tests, typecheck, Expo/mobile validation, visual parity, and staging safety guards |
| Canonical staging smoke | [Run 52721725511](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725511) | **PASS** — Postgres/schema/durable store ready, 11 products, 81 units, approved belt seed, protected admin guards |
| Runtime preview | [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt) | **PASS for the verified prior runtime** — branch candidate is not promoted; production untouched |
| Inventory migration | [Run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | **PASS** — additive migration without reseeding |
| Backup and restore | [Historical run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) · [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | **OPEN for current release** — rerun required |
| Android native build | [Run 52684930227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52684930227) · [artifact 18213069535](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18213069535) | **PASS** — staging APK built; physical-phone evidence still open |
| iOS simulator native build | [Run 52721725529](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725529) · [artifact 18229637720](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18229637720) | **PASS** — unsigned simulator compile; signed physical iPhone/iPad evidence still open |
| Guarded receiving/photo writes | [Receiving workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-receiving-evidence.yml) · [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | **OPEN** — private synthetic secrets and explicit confirmation required |
| Physical devices | [Device checklist](device-test-checklist.md) | **OPEN** — real Android, iPhone, and iPad records not complete |
| Dana pilot | [Internal pilot readiness](internal-pilot-readiness.md) | **OPEN** — Dana-owned inputs and unaided approval required |
| Payments/stores | [Launch readiness](launch-readiness.md) | **OPEN** — cards disconnected; no production or store submission |

### Evidence boundary

Artifacts prove what the workflow actually built or tested. They do not prove a physical install, a signed distribution build, Dana's approval, or a public launch. The current decision remains staging-only NO-GO until the open gates close.
