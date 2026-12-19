# La Posta Release Evidence Index

**Current snapshot:** December 19, 2026  
**Environment:** canonical staging only  
**Decision:** **NO-GO** for public release and internal Dana pilot until the open gates below are closed.

Use [docs/launch-readiness.md](launch-readiness.md) as the single authority for the current decision and automated test count. This index links the current evidence and intentionally does not promote historical artifacts into current-code proof.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API/source CI | [Authority run 50430411195](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50430411195); latest post-hardening validation [50430411195](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50430411195) | PASS: 43/43 API tests, typecheck, route/isolation guards, Expo config, web export, and mobile validation |
| Canonical staging smoke | [Authority smoke 50430411109](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50430411109); latest smoke [50430411109](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50430411109) | PASS: Postgres health, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres/schema/durable-store ready, zero missing tables |
| Inventory migration | [Protected run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) | PASS: additive inventory-sync migration applied without reseeding; two reference columns and two indexes verified |
| Backup and restore | [Run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932), [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411) | PASS: source and restored databases passed schema and approved-seed invariants |
| Android current-code APK | [Android local Gradle run 6](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990898), [artifact 17281355127](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17281355127) | OPEN: retained APK is historical because run 6 was built from older commit `01260e1f41493478cc9f52cbd3da5a189ef06fe2`; rerun the local Gradle workflow from the current branch before treating an APK as current-code evidence |
| Android EAS quota | [Quota-blocked attempt 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) | BLOCKED by Expo Free-plan Android quota until January 1, 2027; do not keep retrying EAS Android |
| Android emulator evidence | [Android emulator run 23](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417991152), [artifact 17283097978](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17283097978) | HISTORICAL/PARTIAL: run 23 was built from older commit `01260e1f41493478cc9f52cbd3da5a189ef06fe2`; APK built and `MainActivity` launched after an install retry, but UI instrumentation lost the emulator connection before a La Posta UI dump |
| iOS Simulator | [Expo build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS: simulator only |
| Physical iOS/iPadOS build | [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) | OPEN: Apple Developer membership, device registration, signing credentials, and ios/development build are required |
| Guarded cash/check/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | OPEN: no current run; synthetic owner secrets and explicit YES are required |
| Physical-device milestone | [Device checklist](device-test-checklist.md) | OPEN: Android, iPhone, iPad, and Mac evidence not recorded |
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
