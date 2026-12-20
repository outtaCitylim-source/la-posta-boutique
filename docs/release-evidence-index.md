# La Posta Release Evidence Index

## Post-merge current evidence — December 20, 2026

- Source integration: [PR #16](https://github.com/outtaCitylim-source/la-posta-boutique/pull/16), merged commit [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428).
- Canonical staging: [health](https://la-posta-boutique-staging.vercel.app/api/v1/health) is 200 and reports Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, belt price 9890 cents.
- Post-merge checks: [CI 50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808), [smoke 50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747), [database 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764), and [backup/restore 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) are PASS.
- Android merged-source APK: [run 50664237786](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786), [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c).
- Open gates: guarded live receiving write, hosted emulator inspection, iOS physical build, Android/iOS/iPad/Mac evidence, Dana pilot, payment approval, and release approval.


**Current snapshot:** December 19, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and internal Dana pilot until the open gates below are closed.

Use [docs/launch-readiness.md](launch-readiness.md) as the single authority for the current decision and automated test count. This index links the current evidence and intentionally does not promote historical artifacts into current-code proof.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API/source CI | [Authority run 50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808); latest post-hardening validation [50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808) | PASS: 43/43 API tests, typecheck, route/isolation guards, Expo config, web export, and mobile validation |
| Canonical staging smoke | [Authority smoke 50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747); latest smoke [50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747) | PASS: Postgres health, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres/schema/durable-store ready, zero missing tables |
| Inventory migration | [Protected run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | PASS: additive inventory-sync migration applied without reseeding; two reference columns and two indexes verified |
| Backup and restore | [Run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | PASS: source and restored databases passed schema and approved-seed invariants |
| Android current-source APK | [Android local development run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786), [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841) | PASS: current branch APK retained; SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`; physical installation and device evidence remain open |
| Android EAS quota | [Quota-blocked attempt 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) | BLOCKED by Expo Free-plan Android quota until January 1, 2027; do not keep retrying EAS Android |
| Android emulator evidence | [Current-source run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) | IN PROGRESS: APK build passed and emulator inspection is active; no hosted UI pass is claimed until terminal evidence is uploaded |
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
