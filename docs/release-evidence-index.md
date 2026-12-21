# La Posta release evidence index

**Current snapshot:** December 21, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and Dana's internal pilot until the open gates in [launch-readiness.md](launch-readiness.md) close.

Use [docs/launch-readiness.md](launch-readiness.md) as the only current authority for launch status and automated test count. This index intentionally separates current evidence from historical artifacts.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API and source CI | [CI run 50845488471](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488471) | **PASS** — 52/52 API tests, typecheck, Expo config, web export, mobile validation, isolation/health/payment/public-storefront guards, visual parity |
| Canonical staging smoke | [Staging smoke run 50845488497](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488497) | **PASS** — Postgres/schema/durable store ready, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health](https://la-posta-boutique-staging.vercel.app/api/v1/health) | **PASS** — zero missing tables and approved seed invariants |
| Inventory migration | [Run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | **PASS** — additive migration applied without reseeding |
| Backup and restore | [Run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | **PASS** — source and restored schema/invariants verified |
| Android release APK | [Run 50845488495](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495), [artifact 17455604906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17455604906) | **PASS** — release APK built and canonical staging host embedded; APK SHA-256 \`a43c167666b3df361252c87f4d9abd793c9c39557ffbc52ce6ec7d7ff66fefa2\` |
| Android hosted emulator | [Job 156932960503](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495/job/156932960503) | **PENDING** — job is still in progress; no terminal UI/evidence result |
| Prior hosted Android diagnostic | [Run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400), [artifact 17452249579](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452249579) | **HISTORICAL FAILURE** — macOS hosted emulator network path did not reach staging |
| Responsive storefront visual guard | [Visual evidence run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524), [artifact 17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057) | **PASS** — Chromium desktop/tablet/phone capture; not physical-device proof |
| iOS Simulator | [Existing Expo build](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) | **PASS** — simulator only |
| Physical iOS/iPadOS | [iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) | **OPEN** — Apple Developer access, registration, credentials, build, and device evidence |
| Guarded write/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml), [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | **OPEN** — requires synthetic secrets and explicit YES |
| Physical-device milestone | [Device checklist](device-test-checklist.md) | **OPEN** — Android, iPhone, iPad, and Mac records not complete |
| Dana business data and pilot | [Internal pilot matrix](internal-pilot-readiness.md) | **OPEN** — Dana-owned inputs and approval required |
| Payment and store release | [Launch readiness](launch-readiness.md) | **OPEN** — separate authorization and release approval required |

## Historical evidence

Older Dec. 3–20 reports and workflow artifacts remain useful for chronology and troubleshooting. They do not override the current run 50845488471, smoke 50845488497, or the pending Android run 50845488495. Run 72 [50837900349](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900349) is the immediately prior hosted attempt and is historical failure evidence. The old hosted Android pass cited in earlier documents is not current-code evidence for this snapshot.

## Required evidence record

For every closed gate retain the workflow/build URL, run/build ID, branch/commit, artifact URL, platform/profile, device model/OS when applicable, tester/timestamp, sanitized pass/fail output, and confirmation that production and stores were untouched. Never retain a token, PIN, database dump, certificate, private key, UDID record, or payment credential.
