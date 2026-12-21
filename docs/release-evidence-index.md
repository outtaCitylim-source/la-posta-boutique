# La Posta Release Evidence Index

## Latest code revalidation — December 21, 2026

The current application commit is [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f). The mobile API client now aborts a network request after 15 seconds, refreshes the public catalog when the app returns to the foreground, and the hosted emulator helper requires a live API-connected marker instead of accepting seed fallback.

- [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed 52/52 API tests, typecheck, Expo config, web export, staging guards, and visual parity.
- [Staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed with Postgres/schema/durable-store ready, 11 products, 81 units, and the $98.90 belt price.
- Android local development build: [run 50802107709](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235867), [artifact 17439938037](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17439938037).
- Android release APK build: [run 50802107752](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842), [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052). The strict hosted emulator inspection passed in [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982) with [evidence artifact 17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449): the UI hierarchy reported `STAGING · Development build · API connected`, 11 catalog pieces, and 81 units. This is hosted-emulator proof, not physical-device proof.

This remains staging-only. No production write, real payment, App Store submission, or Google Play submission occurred.

## Active candidate evidence — December 21, 2026

- Active branch: `codex/staging-native-rebased`; the current application/workflow commit is [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f). The original `codex/staging-native-final` branch remains untouched.
- Source/visual validation: [CI 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) passed 52/52 API tests, typecheck, Expo config, web export, mobile validation, staging guards, and the visual-parity guard. The responsive storefront capture also passed in [visual run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524).
- Hosted Android proof: [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) passed. The release APK is [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) with SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`; sanitized emulator evidence is [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339) and reports `STAGING · Development build · API connected`.
- The release bundle guard confirmed the canonical staging host is embedded in the APK JavaScript. This proves current-code staging connectivity in the hosted emulator, not physical-device behavior.
- Automated browser evidence [run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524) captured the public staging storefront at desktop (1440×1000), tablet (1024×1366), and phone (390×844) viewports. The sanitized artifact is [17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057). It is Chromium evidence only; it does not close physical Mac/Safari or iPhone/iPad visual review.
- Remaining evidence gates: physical Android, physical iPhone/iPad, Mac browser, guarded staging writes/photo evidence, Dana pilot, payment authorization, and release approval. No production write or store submission occurred.

## Historical post-merge evidence — December 20, 2026

- Source integration: [PR #16](https://github.com/outtaCitylim-source/la-posta-boutique/pull/16), merged commit [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428).
- Canonical staging: [health](https://la-posta-boutique-staging.vercel.app/api/v1/health) is 200 and reports Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, belt price 9890 cents.
- Post-merge checks: [CI 50794778878](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50794778878), [smoke 50794778985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50794778985), [database 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764), and [backup/restore 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) are PASS.
- Android merged-source APK: [run 50721968284](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50721968284), [artifact 17405172101](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17405172101), SHA-256 `6a5a2d6c111fe88d4b4727651a8e01bf1f7724d06989fea4dcea98583992be1d).
- Open gates: physical Android/iPhone/iPad/Mac evidence, guarded staging writes/photo evidence, Dana pilot, payment approval, and release approval.


**Current snapshot:** December 21, 2026
**Environment:** canonical staging only
**Decision:** **NO-GO** for public release and internal Dana pilot until the open gates below are closed.

Use [docs/launch-readiness.md](launch-readiness.md) as the single authority for the current decision and automated test count. This index links the current evidence and intentionally does not promote historical artifacts into current-code proof.

## Current evidence

| Area | Evidence | Status |
|---|---|---|
| API/source CI | [Authority run 50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629); latest post-hardening validation [50799204629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204629) | PASS: 52/52 API tests, typecheck, route/isolation guards, Expo config, web export, and mobile validation |
| Canonical staging smoke | [Authority smoke 50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677); latest smoke [50799723677](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799723677) | PASS: Postgres health, 11 products, 81 units, public reads, protected admin routes |
| Live durable storage | [Canonical health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres/schema/durable-store ready, zero missing tables |
| Inventory migration | [Protected run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) | PASS: additive inventory-sync migration applied without reseeding; two reference columns and two indexes verified |
| Backup and restore | [Run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861), [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) | PASS: source and restored databases passed schema and approved-seed invariants |
| Android current-source APK | [Run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692), [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) | PASS: release APK built, compiled bundle contains canonical staging host, APK SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`, and exact APK was installed by hosted emulator |
| Responsive storefront visual evidence | [Run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524), [artifact 17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057) | PASS: sanitized Chromium captures at desktop, tablet, and phone viewports; staging health, 11 products, and 81 units verified first. This does not close physical Mac/Safari or iPhone/iPad review |
| Android EAS quota | [Quota-blocked attempt 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) | BLOCKED by Expo Free-plan Android quota until January 1, 2027; do not keep retrying EAS Android |
| Android emulator evidence | [Run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692), [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339) | PASS: strict UI hierarchy reports `STAGING · Development build · API connected`; hosted-emulator proof is not physical-device proof |
| iOS Simulator | [Expo build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS: simulator only |
| Physical iOS/iPadOS build | [dedicated iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) | OPEN: Apple Developer membership, device registration, signing credentials, and ios/development build are required |
| Guarded cash/check/photo evidence | [Write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) | OPEN: no current run; synthetic owner secrets and explicit YES are required |
| Physical-device milestone | [Device checklist](device-test-checklist.md); [physical-device handoff](physical-device-handoff-2026-12-20.md) | OPEN: Android, iPhone, iPad, and Mac evidence not recorded |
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
