# La Posta Release Evidence Index

**Current snapshot:** December 19, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and internal Dana pilot until the open gates below are closed.

Use [docs/launch-readiness.md](launch-readiness.md) as the single authority for the current decision and automated test count. This index links the current evidence and intentionally does not promote historical artifacts into current-code proof.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API/source CI | [Authority run 50530837851](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837851); latest post-hardening validation [50530837851](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837851) | PASS: 43/43 API tests, typecheck, route/isolation guards, Expo config, web export, and mobile validation |
| Canonical staging smoke | [Authority smoke 50530837970](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837970); latest smoke [50530837970](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837970) | PASS: Postgres health, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres/schema/durable-store ready, zero missing tables |
| Inventory migration | [Protected run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) | PASS: additive inventory-sync migration applied without reseeding; two reference columns and two indexes verified |
| Backup and restore | [Run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932), [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411) | PASS: source and restored databases passed schema and approved-seed invariants |
| Android current-code APK | [Android local Gradle run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538), [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410) | PASS: current-source staging debug-development APK retained from app-equivalent commit `5886ea40e2a520b65e2026f59afeb29abad0a090`; physical install and device evidence remain open |
| Android EAS quota | [Quota-blocked attempt 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) | BLOCKED by Expo Free-plan Android quota until January 1, 2027; do not keep retrying EAS Android |
| Android emulator evidence | [Terminal hosted package run 50651933606](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) with [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797) | BLOCKED: APK build and upload passed, but the hosted emulator timed out before boot; no hosted UI pass is claimed. Prior [run 25](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604586) proved APK installation and MainActivity launch but did not capture a verified La Posta UI hierarchy |
| iOS Simulator | [Expo build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS: simulator only |
| Physical iOS/iPadOS build | [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) | OPEN: Apple Developer membership, device registration, signing credentials, and ios/development build are required |
| Guarded cash/check/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | OPEN: no current run; synthetic owner secrets and explicit YES are required |
| Physical-device milestone | [Device checklist](device-test-checklist.md); [[physical-device handoff](physical-device-handoff-2026-12-20.md)](physical-device-handoff-2026-12-20.md) | OPEN: Android, iPhone, iPad, and Mac evidence not recorded |
| Dana business data/pilot | [Internal pilot matrix](internal-pilot-readiness.md) | OPEN: prices, photos, policies, launch answers, staff/PIN setup, and Dana approval |
| Payment/store release | [Launch readiness](launch-readiness.md) | OPEN: provider test-mode matrix, final metadata, signing, and release approval |

## Historical evidence

Earlier dated snapshots, including the Dec. 10 native-build and emulator artifacts, remain useful evidence of prior packaging attempts. They do not prove that the current canonical branch has a current APK, physical iOS build, emulator result, or device test. Historical snapshots remain in their dated files and are not deleted.

## Required evidence record

For every closed gate, retain:

- Workflow or build URL.
- Run/build ID.
- Commit or branch.
- Artifact URL.
- Platform/profile.
- Device model and OS when applicable.
- Tester and timestamp.
- Sanitized pass/fail output.
- Confirmation that production and stores were untouched.

Never retain a database dump, token, PIN, Apple private key, certificate, private UDID record, or payment credential in the evidence artifact.


## Current live runtime evidence

- [Read-only live staging verification — December 19, 2026](staging-live-verification-2026-12-19.md) confirms the canonical health, catalog, authentication, and payment-connection route behavior without performing a write.
