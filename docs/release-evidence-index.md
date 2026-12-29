# La Posta release evidence index\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-29
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Current branch head: [3f4eb1c2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/3f4eb1c2797552bb7e2b668b1f34d4c94572748d)
- Runtime source covered by the latest full validation: [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957b2690249da0c6d0c56f4346fc44ef36c)
- Latest push CI: [run 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681)
- Preceding PR CI: [run 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632)
- Latest staging smoke: [run 52634145608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145608)
- Automated result: **52/52 API tests passed**
- Current branch preview: [https://la-posta-boutique-staging-ov5ec2fxy.vercel.app](https://la-posta-boutique-staging-ov5ec2fxy.vercel.app) · [dpl_CnRydQam8ov1wy1FsJ4deAu7bkNg](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/CnRydQam8ov1wy1FsJ4deAu7bkNg)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Current snapshot:** December 29, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and Dana's internal pilot until the open gates in [launch-readiness.md](launch-readiness.md) close.

Use [docs/launch-readiness.md](launch-readiness.md) as the only current authority for launch status and automated test count. This index intentionally separates current evidence from historical artifacts.

The approved authority links used by the launch-doc verifier remain [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [Staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711). Newer candidate runs 52634145681, 52633534632, and 52634145608 are additional green evidence pending root README approval.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API and source CI | [Latest green push CI run 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681) + [preceding green PR CI 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632) | **PASS** — 52/52 API tests, typecheck, Expo config, web export, mobile validation, isolation/health/payment/public-storefront guards, and visual parity; later branch commits are documentation-only and earlier 523466 runs remain protected authority |
| Canonical staging smoke | [Current staging smoke run 52634145608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145608) | **PASS** — Postgres/schema/durable store ready, 11 products, 81 units, public reads, protected admin routes |
| Candidate deployment identity | [current preview](https://la-posta-boutique-staging-oljh71i9i.vercel.app) from runtime source [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957), plus [manual workflow](../actions/workflows/staging-deployment-identity.yml) | **PASS on non-canonical preview** — HTTP 200, exact deployment commit identity, Postgres/schema/durable-store ready, 11 products, 81 units, belt 9890 cents, and the approved Muse-directed light storefront markers; documentation follow-ups continue after the code-bearing source `d59fe957`; canonical alias promotion remains pending |
| Live durable storage | [Canonical health](https://la-posta-boutique-staging.vercel.app/api/v1/health) | **PASS** — zero missing tables and approved seed invariants |
| Inventory migration | [Run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | **PASS** — additive migration applied without reseeding |
| Backup and restore | [Run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | **PASS** — source and restored schema/invariants verified |
| Current SDK54 local Android build | [run 51928188553](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188553) | **PASS** — [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326) contains the staging APK, SHA-256, and manifest; SHA-256 `dcab1042c95457ada0b1b4b7b97295fcb4f55869342ed5aca4f91c49f10cf9d3` |
| Latest Android hosted revalidation | [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) | **PASS** — retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) passed; [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the API-connected staging marker and screenshot, and [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) is retained |
| Latest Android retry diagnostics | [run 51108484027](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51108484027), [artifact 17571791174](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17571791174) | **DIAGNOSTIC** — the app launched and rendered the seed preview, but hosted-emulator DNS could not resolve the staging host; not a source crash and not a replacement for the passing hosted record |
| Previous Android hosted emulator | [Run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850), [artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) | **FAILURE** — guest DNS failed and slow software install exceeded the helper wrapper |
| Prior hosted Android diagnostic | [Run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400), [artifact 17452249579](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452249579) | **HISTORICAL FAILURE** — macOS hosted emulator network path did not reach staging |
| Responsive storefront visual guard | [Visual evidence run 51924283670](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51924283670), [artifact 17903075708](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17903075708) | **PASS** — Chromium desktop/tablet/phone capture; not physical-device proof |
| Latest candidate visual attempt | [run 51928188539](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188539), [artifact 17904042543](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17904042543) | **DIAGNOSTIC** — canonical alias did not serve candidate hero copy; the workflow now waits for exact deployment identity and does not run on candidate pushes |
| iOS Simulator | [Existing Expo build](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) | **PASS** — simulator only |
| Physical iOS/iPadOS | [iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) | **OPEN** — Apple Developer access, registration, credentials, build, and device evidence |
| Guarded write/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml), [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | **OPEN** — requires synthetic secrets and explicit YES |
| Physical-device milestone | [Device checklist](device-test-checklist.md) | **OPEN** — Android, iPhone, iPad, and Mac records not complete |
| Dana business data and pilot | [Internal pilot matrix](internal-pilot-readiness.md) | **OPEN** — Dana-owned inputs and approval required |
| Payment and store release | [Launch readiness](launch-readiness.md) | **OPEN** — separate authorization and release approval required |

## Historical evidence

Older reports and workflow artifacts remain useful for chronology and troubleshooting. They do not override the authoritative fully green CI 52631930855 / 52631936433, current staging smoke 52631930870, or hosted Android run 50988698303. The earlier 523466 and 526223 runs remain historical evidence. The old hosted Android failures remain historical. Run 50972214418 remains a prior passing hosted-emulator record; run 50988698303 is the latest passing revalidation in this snapshot. Neither substitutes for physical-device evidence.