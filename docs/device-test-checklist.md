# La Posta Device-Test Checklist (Dec 10, 2026)

**Status:** Final-branch CI, Vercel deployment, canonical health, catalog, protected-route smoke checks, staging database invariants, backup/restore, and the staging-only EAS API guard are green. The Expo-managed Android EAS development build is fully verified: workflow 48457681921, Expo build 72dcde15-9918-4d3d-a278-33f2e2f55d5b, and retained GitHub artifact 16359178566. The latest hardware-accelerated Android emulator workflow [48481429698](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48481429698) also compiled the debug APK successfully, but the hosted AVD never appeared as `emulator-5554` and timed out before launch evidence; [artifact 16372305648](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16372305648) records that exact result. This is reproducible across the Ubuntu 24.04, Ubuntu 22.04 software-acceleration, and Ubuntu 22.04 hardware-acceleration paths. Earlier attempts remain [48470508346](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48470508346) and [48474215946](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48474215946). iOS simulator build is verified successful. Physical Android/iPhone/iPad/Mac evidence remains open.

## 0. Build and environment gates

- [x] [La Posta CI run 48464992826](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48464992826) passed API tests, Expo config/typecheck, and native TypeScript validation.
- [ ] Historical Android emulator attempts [48419003387](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48419003387), [48422693239](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48422693239), and [48426589685](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48426589685) failed before evidence (AVD boot/Maven rate limit). Latest hardware-accelerated run [48481429698](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48481429698) compiled the debug APK successfully, but the hosted AVD never appeared as `emulator-5554` and ended with `Timeout waiting for emulator to boot`; [artifact 16372305648](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16372305648) contains the failure manifest. The result is infrastructure/device evidence, not an APK compile failure. Emulator evidence is not physical-device approval.
- [x] Current-branch Android staging APK is available from [workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) with [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425). ZIP contents were independently verified: APK (149,919,137 bytes), SHA file, and manifest with staging API/package `com.laposta.boutique`; SHA-256 `f8c73d948e6baabd5b4a6fe2b913ff5492b9956cc814c1c7ef36f28597a7f467`. It is a CI-only debug build with an ephemeral signing keystore and no store submission.
- [x] Expo-managed Android EAS development build [run 48457681921](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48457681921) finished successfully. Retained [artifact 16359178566](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16359178566) contains the FINISHED result for Expo build [72dcde15-9918-4d7d-a278-33f2e2f55d5b](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/72dcde15-9918-4d7d-a278-33f2e2f55d5b) and the downloaded staging APK; package `com.laposta.boutique`. No store submission.
- [x] Latest iPad-layout Android EAS development build [run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065) finished successfully. Retained [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314) contains the finished Expo build [23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c) and downloaded staging APK; package `com.laposta.boutique`. No store submission.
- [x] Manual [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) supports the prepared `development-simulator` profile and passed CI; [x] [iOS simulator EAS build `bc0f1b10`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) completed successfully.
- [ ] iOS physical-device EAS artifact: [run 48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) reached the Expo credential step but failed with `EAS CLI couldn't find any credentials suitable for internal distribution`; the [evidence artifact 16346808353](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16346808353) contains the failure manifest. Apple distribution credentials must be set up interactively before an `.ipa` can be built.
- [ ] Android and iOS builds show `STAGING · Development build` after installation. The Android APK artifact is ready to install; the iOS simulator artifact is verified.
- [ ] Development build may use the Expo platform-default icon/splash; do not treat that as release branding approval.
- [x] Canonical `GET /api/v1/health` returns 200 with `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
- [x] App and smoke workflow are configured to use the canonical staging host `la-posta-boutique-staging.vercel.app`, not a local or production host.
- [ ] Bundle ID/package `com.laposta.boutique` is treated as a placeholder until Dana confirms the identity; no store upload is allowed.
- [ ] Dana-approved PNG icon and splash are supplied before any preview/production/store build.
- [x] The canonical staging project [la-posta-boutique-staging](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging) remains bound to `la-posta-boutique-staging.vercel.app` and passed [smoke run 48464992841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48464992841). The iPad-layout source also has a separate READY preview at [la-posta-boutique-staging-gj718v6lj.vercel.app](https://la-posta-boutique-staging-gj718v6lj.vercel.app); it is not assigned to the canonical backend alias.
- [x] Manual EAS workflow refuses a non-canonical or production API URL before starting a native build.
- [x] Final-branch schema/seed/invariant verification passed in [run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864); [x] backup/restore passed in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).

## Secret and write-evidence status

- User-reported: GitHub staging secrets have been updated. Secret values were not read, displayed, or committed.
- Synthetic write workflows remain guarded by the staging URL, non-empty owner secrets, and an explicit `YES` input.

## Current verification snapshot

- Latest app source commit: `dded633a968cd0e606062a227bb5bb6e0d1896b6`.
- Latest CI for the iPad-layout source: [run 48473153147](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153147), passed.
- Latest staging smoke for the iPad-layout source: [run 48473153075](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153075), passed.
- Latest pinned hosted-emulator attempt: [run 48474215946](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48474215946), failed only at emulator boot; [artifact 16369150369](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16369150369) retained.
- These automated checks cover the source and canonical staging host; they do not replace physical Android, iPhone, iPad, or Mac-browser evidence.

## Latest backend gate

- [x] [CI run 48464992826](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48464992826) passed 36 API tests, including schema-bootstrap, durable staff-session, BIGINT-ID, and route-matrix coverage; Expo config/typecheck and native TypeScript validation also passed.
- [x] [Smoke run 48464992841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48464992841) passed against the canonical staging host.

## 0.1 Exact Android handoff

Use the latest staging APK from [GitHub artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314) or the [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c). It is package `com.laposta.boutique`, development/staging only, built from the iPad-layout commit `dded633a968cd0e606062a227bb5bb6e0d1896b6`, and has not been submitted to either store.

1. Download the APK on the Android test device.
2. Open the downloaded file and allow installation from that browser/files app if Android asks.
3. Install and open La Posta.
4. Confirm the screen says `STAGING · Development build` and the API host is the canonical staging host.
5. Record the device model, Android version, app build, date/time, and screenshots.
6. Continue with sections 1–7 below; do not enter Dana production credentials or real card data.

The iOS artifact currently proves the simulator build only. The first physical-device build attempt is recorded as blocked on missing Expo-managed Apple distribution credentials. A signed `.ipa`, physical iPhone/iPad install, and device evidence remain open.

## 1. Install & update (Apple-first: Dana's iPhone + iPad + Mac browser, then Android)

- [ ] App installs clean; app name/icon correct; opens to Shop/Catalog; `I work here` opens staff login.
- [ ] Update over previous build keeps login + local queue.
- [ ] Uninstall/reinstall: no stale session; PIN required again.
- [ ] Capture device model, OS version, build number, date, and screenshot.

## 2. Auth & session

- [ ] Claim Test Owner place with a test PIN; wrong PIN refused with plain words.
- [ ] Login persists across app restart; token stored in secure storage (Keychain/Keystore), not plain prefs.
- [ ] Staff role: refund/void/settings/delete/connect refused on device with same messages as web.
- [ ] Deactivated staff place is signed out everywhere.

## 3. Catalog & stock

- [ ] Public catalog reads 11 products / 81 units from the approved staging manifest; belt $98.90 only priced.
- [ ] Photo flow: native capture and bounded database-backed upload are implemented; pass only after a physical device saves, reloads, and removes a photo against schema-ready staging.
- [ ] Stock adjustment (damage −1) writes a signed ledger line; counts match web staging.
- [ ] Refresh/restart does not invent or lose stock.

## 4. Register (cash/check pilot scope)

- [ ] Cash sale belt: $107.06 total, $2.94 change on $110, receipt LP-xxxx.
- [ ] Duplicate tap / double-submit rings once (clientRef dedupe).
- [ ] Check sale with number → pending, never "paid".
- [ ] Refund + void (owner) restore stock; closeout reconciles to counted cash.
- [ ] Restart app mid-sale: no duplicate, no lost sale.
- [ ] Airplane mode: cash/check queue locally with visible "waiting to send"; card attempt refused with plain words; reconnect/foreground syncs once, conflicts shown not hidden. Native implementation now persists the queue in SecureStore with the same clientRef used by the API; physical-device evidence is still required.

## 5. Customer flows

- [ ] Customer registration phone-only (5%) and phone+email (10%); consent yes/no stored; reward found by phone at register.
- [ ] Public reserve order → appears in staff Orders → status flow → pickup.
- [ ] No customer or staff record is created in production during testing.

## 6. Payments (only after a separate Stripe test matrix)

- [ ] Terminal pairing, tap, chip, decline, refund, reader restart mid-sale, webhook delay.
- [ ] Recorded vs succeeded wording is correct on every screen.
- [ ] Cards remain disabled until Dana authorizes a test-mode account and the matrix passes.

## 7. Dana usability pass (with Dana, her taps)

- [ ] Two-tap rule: every screen reaches the next clear action in ≤2 taps.
- [ ] Big buttons / readable type at arm's length; plain words everywhere.
- [ ] She completes the 10-step pilot run sheet on the phone unaided.
- [ ] Dana signs off on the staging pilot scope and unresolved launch answers.

## 8. Record and release gate

For each box, record device model + OS version, build number, date/time, pass/fail, notes, screenshot or receipt ID, and the tester. File the results with the goal files and link them from the PR.

**No internal pilot until §§0–5 and §7 pass, staging reports `postgres`, backup/restore has passed, and Dana approves the pilot scope. No store submission until Dana separately approves release.**