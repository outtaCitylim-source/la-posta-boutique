# La Posta Release Checklist

## Post-merge evidence update — December 20, 2026

The current release evidence is listed in [docs/launch-readiness.md](launch-readiness.md). The receiving reliability update is merged and source-validated, but this remains an internal staging NO-GO until the guarded live write, physical-device evidence, Dana pilot, payment approval, and release approval are complete.

- [x] Retry-safe receiving source integrated in [PR #16](https://github.com/outtaCitylim-source/la-posta-boutique/pull/16), merged at [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428).
- [x] Post-merge CI, staging smoke, database verification, and backup/restore passed: runs [50706162297](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50706162297), [50706162177](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50706162177), [50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764), and [50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861).
- [x] Merged-source Android development APK retained in [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841).
- [ ] Guarded live receiving/idempotency/refund/void/closeout evidence. Requires explicit `YES`; not silently run.
- [ ] iOS physical development build and iPhone/iPad evidence.
- [ ] Android physical installation and business-flow evidence.
- [ ] Dana's pilot, real catalog/photos/policies, payment approval, and final release sign-off.


This checklist follows [docs/launch-readiness.md](launch-readiness.md), which is the authoritative current status and test-count source. This file records gates; it does not authorize production writes, card activation, or store submission.

## Current gate state

- [x] **API and source CI:** [CI run 50706162297](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50706162297) passed **52/52 API tests**, 0 failures, API typecheck, route guards, staging isolation, Expo config, web export, and mobile TypeScript validation.
- [x] **Canonical staging smoke:** [smoke run 50706162177](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50706162177) passed against the canonical Vercel staging host.
- [x] **Mobile API contract boundary:** the Expo client unwraps API envelopes and normalizes server field names; authenticated staff Register/Products use the full staff catalog, while the public Shop remains limited to public catalog data.
- [x] **Durable staging storage:** health reports Postgres/schema/durable-store ready with zero missing tables; catalog remains 11 products / 81 units.
- [x] **Schema, seed, invariants, backup/restore:** protected [staging migration run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the canonical schema plus the additive inventory-sync migration without reseeding; [backup/restore run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) attempt 2 retained [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926) and verified the same two inventory reference columns and two indexes in both source and restored databases. Re-run after any later schema or seed change.
- [x] **Android staging packaging baseline:** [local Gradle run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) succeeded on app-equivalent commit `5886ea40e2a520b65e2026f59afeb29abad0a090` and retained [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410). It is staging-only and debug-development signed.
- [x] **Current-source Android staging bundle:** [local run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786) built and retained [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841); SHA-256: `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. It is staging-only and debug-development signed; physical installation remains open.
- [ ] **Hosted Android UI evidence:** current-source [Android emulator run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) built the APK and is still inspecting the emulator. No hosted UI pass is claimed until the run terminates and uploads sanitized evidence; physical Android verification remains required.
- [ ] **Current-code Android EAS development build:** [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) passed its source prerequisites but Expo refused to queue the Android build because the Free-plan monthly Android quota is exhausted until January 1, 2027. The prior staging Android artifact [workflow 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065) remains historical packaging evidence. Do not retry Android EAS while the quota is exhausted.
- [ ] **Physical iOS/iPadOS development build:** the prior iOS Simulator artifact [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) is simulator-only. Activate Apple Developer access, register the test devices, establish EAS-managed iOS credentials, and run the development profile using [docs/ios-development-handoff.md](ios-development-handoff.md).
- [ ] **Physical-device milestone:** Use the [physical-device handoff](physical-device-handoff-2026-12-20.md) and the [physical-device test record template](physical-device-test-record-template.md). Install the current APK on a real Android device, complete signed physical iPhone/iPad install/evidence, and record Mac browser evidence.
- [ ] **Product-data milestone:** Dana supplies and approves ten missing prices, real photos, policies, and launch answers.
- [ ] **Guarded staging write evidence:** run the manual [guarded staging evidence workflow](../actions/workflows/staging-write-evidence.yml) with synthetic owner credentials and an explicit `YES`; it covers cash/check sale math, receipt, duplicate tap, concurrent reservation oversell protection, full refund, void cleanup, closeout, and synthetic photo persist/reload/restore. Confirm the post-run seed invariants before pilot approval.
- [ ] **Guarded photo evidence:** synthetic photo write/reload/remove workflow plus separate physical camera capture/reload/remove evidence.
- [ ] **Dana pilot approval:** Dana claims her test owner place/PIN herself and completes the approved cash/check run sheet.
- [x] **P0 payment truth:** provider connections remain intentionally not_connected; cash/check behavior is implemented and card-terminal recording cannot report a successful processor payment.
- [ ] **Public card-payment gate:** only after Dana/provider explicitly authorizes test mode, add staging test credentials through the secret manager and run the Stripe matrix for terminal pairing, tap/chip, decline, refund, reader restart, webhook delay, and recorded-versus-succeeded wording. This is not part of the approved P0 pilot.
- [ ] **Store/release approval:** confirm package/bundle identity, icon/splash, privacy/support metadata, Apple signing, store accounts, and final release approval.

## Mobile source validation

From the repository root:

    cd apps/mobile
    npm install --no-audit --no-fund
    npm run validate

npm run validate is the repeatable source gate: TypeScript typecheck, Expo config validation, and web export. It does not claim a physical-device test.

## Physical iPhone/iPad build path

Use the manual [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) on branch codex/staging-native-final with:

    Platform: ios
    Profile: development

Before the first non-interactive CI build, complete the one-time Apple/EAS steps in [docs/ios-development-handoff.md](ios-development-handoff.md): active Apple Developer membership, device registration, Developer Mode, and Expo-managed iOS credentials. Never put Apple credentials, private keys, or Expo tokens in source or chat. The workflow validates the staging API URL and never submits to either store.

## Payment scope

The P0 approval is cash/check-first. The API contract intentionally reports Stripe, Square, and Clover as not_connected. Do not turn an API route, a manually recorded card tender, or a stored secret into a claim that card payments are live. Card credentials and Stripe testing are a later, separately authorized public-launch gate.

## Safety rules

- No production writes.
- No live customer data, Dana's production PIN, or live payment credentials.
- No App Store or Google Play submission in this workstream.
- Keep every workflow and build pointed at the canonical staging host.
- Record the device model, OS, build ID, tester, timestamp, pass/fail, and retained evidence for every closed gate.
