# La Posta release evidence index

**Current snapshot:** December 22, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and Dana's internal pilot until the open gates in [launch-readiness.md](launch-readiness.md) close.

Use [docs/launch-readiness.md](launch-readiness.md) as the only current authority for launch status and automated test count. This index intentionally separates current evidence from historical artifacts.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API and source CI | [CI run 51063034294](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51063034294) | **PASS** — 52/52 API tests, typecheck, Expo config, web export, mobile validation, isolation/health/payment/public-storefront guards, visual parity |
| Canonical staging smoke | [Staging smoke run 51063034292](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51063034292) | **PASS** — Postgres/schema/durable store ready, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health](https://la-posta-boutique-staging.vercel.app/api/v1/health) | **PASS** — zero missing tables and approved seed invariants |
| Inventory migration | [Run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | **PASS** — additive migration applied without reseeding |
| Backup and restore | [Run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | **PASS** — source and restored schema/invariants verified |
| Latest Android hosted revalidation | [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) | **PASS** — retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) passed; [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the API-connected staging marker and screenshot, and [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) is retained |
| Latest Android retry diagnostics | [run 51030308978](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51030308978), [artifact 17563639386](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17563639386) | **DIAGNOSTIC** — the app launched and rendered the seed preview, but hosted-emulator DNS could not resolve the staging host; not a source crash and not a replacement for the passing hosted record |
| Previous Android hosted emulator | [Run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850), [artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) | **FAILURE** — guest DNS failed and slow software install exceeded the helper wrapper |
| Prior hosted Android diagnostic | [Run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400), [artifact 17452249579](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452249579) | **HISTORICAL FAILURE** — macOS hosted emulator network path did not reach staging |
| Responsive storefront visual guard | [Visual evidence run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524), [artifact 17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057) | **PASS** — Chromium desktop/tablet/phone capture; not physical-device proof |
| iOS Simulator | [Existing Expo build](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) | **PASS** — simulator only |
| Physical iOS/iPadOS | [iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) | **OPEN** — Apple Developer access, registration, credentials, build, and device evidence |
| Guarded write/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml), [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | **OPEN** — requires synthetic secrets and explicit YES |
| Physical-device milestone | [Device checklist](device-test-checklist.md) | **OPEN** — Android, iPhone, iPad, and Mac records not complete |
| Dana business data and pilot | [Internal pilot matrix](internal-pilot-readiness.md) | **OPEN** — Dana-owned inputs and approval required |
| Payment and store release | [Launch readiness](launch-readiness.md) | **OPEN** — separate authorization and release approval required |

## Historical evidence

Older reports and workflow artifacts remain useful for chronology and troubleshooting. They do not override the current CI 51063034294, smoke 51063034292, or hosted Android run 50972214418. The old hosted Android failures remain historical. Run 50972214418 remains a prior passing hosted-emulator record; run 50988698303 is the latest passing revalidation in this snapshot. Neither substitutes for physical-device evidence.