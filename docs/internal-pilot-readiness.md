# La Posta Internal Pilot Readiness

**As of:** December 19, 2026  
**Environment:** canonical staging only  
**Decision:** internal pilot is **not yet approved**; public launch and store submission remain out of scope.

The authoritative current decision and test count are in [docs/launch-readiness.md](launch-readiness.md). This document is the operational pilot matrix and must agree with that authority. A green source build is not the same as a safe pilot: the pilot still requires current native artifacts, physical-device evidence, guarded staging writes, and Dana's approval of the operating rules.

## Verified foundation

| Gate | Status | Evidence |
|---|---|---|
| API/source contract | PASS | The authoritative baseline is [CI run 50530837851](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837851), with **43/43 API tests passed**. The latest post-hardening validation is the same run. |
| Expo/mobile source validation | PASS | npm run validate passed in the current CI runs, including TypeScript, Expo config, and web export. |
| Canonical staging API | PASS | [Staging smoke run 50530837970](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50530837970) passed health, catalog, public-read, and protected-route checks. |
| Durable Postgres staging | PASS | Live health reports Postgres mode, schema ready, durable storage ready, zero missing tables, 11 products, and 81 units. |
| Inventory synchronization | PASS | [Protected migration run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) applied the additive migration without reseeding. It verified two inventory reference columns and two indexes. |
| Backup/restore | PASS | [Run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932), successful attempt 2, retained [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411). Source and restored databases passed the same schema and seed invariants. |
| Payment truth | PASS for P0 | Cash/check behavior is implemented; Stripe, Square, and Clover remain not_connected; no live card payment is approved. |
| Offline cash/check queue | IMPLEMENTED; DEVICE EVIDENCE PENDING | SecureStore preserves the sale idempotency key and cash/check queue state. Card/processor tenders are never queued. |

## Open pilot gates

| Gate | Status | What is required |
|---|---|---|
| Android development packaging baseline | PASS for app-equivalent source | [Android local Gradle run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) retained [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410); it is staging-only and debug-development signed. The latest storefront-token source still needs the replacement APK from [run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) before physical installation. |
| Android emulator evidence | IN PROGRESS | Current-source [hosted Android run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) has passed setup and mobile validation and is still compiling the APK. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) uploaded [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797), but its emulator timed out before boot and that artifact predates the latest visual-token commit. No hosted UI pass is claimed; physical Android testing remains required. |
| Physical iOS/iPadOS build | OPEN | The existing [iOS Simulator build](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is simulator-only. Apple Developer membership, device registration, EAS iOS credentials, and a development iOS build are still required. |
| Physical-device evidence | OPEN | Install and test the current staging build on Dana's iPhone/iPad, an Android device, and the Mac browser. Record build ID, device/OS, tester, timestamp, screenshots, receipt IDs, and pass/fail. |
| Guarded synthetic write evidence | OPEN | Run [staging write evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) with synthetic owner secrets and explicit YES. It must pass cash/check sale math, duplicate tap, concurrent reservation oversell protection, refund, void, closeout, photo restore, and final 11/81 catalog invariants. |
| Guarded synthetic photo evidence | OPEN | Run [staging photo evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) with explicit YES. It must persist, reload, and exactly restore the original photo state and final catalog invariants. |
| Dana business-data approval | OPEN | Dana must provide and approve the ten missing prices, real product photos, policies, launch answers, privacy/support URLs, hours, staff/PIN setup, and pilot scope. |
| Public payment gate | OPEN and separately authorized | Only after Dana/provider approval may test-mode credentials be added and the Stripe matrix be run. |
| Store/release gate | OPEN | Final icon, splash, identity, privacy/support metadata, signing, account readiness, and release approval are still required. |

## Exact order for the internal pilot

1. Run the current Android local Gradle workflow and retain its APK, SHA-256, staging manifest, workflow URL, and artifact URL.
2. Run the Android emulator smoke workflow and retain the sanitized emulator evidence.
3. Activate Apple Developer access, register the iPhone and iPad, configure EAS-managed iOS credentials, and run the physical ios/development build.
4. Install the iOS, Android, and web staging surfaces and complete [docs/device-test-checklist.md](device-test-checklist.md).
5. Run the guarded staging write and photo workflows with synthetic credentials and explicit YES.
6. Confirm the staging catalog is back at the approved 11-product/81-unit state and inspect sanitized artifacts for secrets.
7. Dana reviews the evidence, supplies the business data, and approves the cash/check pilot.
8. Keep card payments and store submission out of scope until their separate approval gates pass.

## Safety boundary

- Staging only; no production database or production PIN.
- Synthetic accounts and data only.
- No real card data or provider credentials.
- No secret, token, PIN, database URL, UDID, certificate, or private key in chat, source, screenshots, or artifacts.
- No Apple App Store or Google Play submission.

The internal pilot is not ready until the source, durable schema, current-code native build, physical-device, guarded-write/photo, and Dana-approval gates all pass.
