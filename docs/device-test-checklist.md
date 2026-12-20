# La Posta Device-Test Checklist

## Post-merge device baseline — December 20, 2026

The current app source is [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428). The merged-source Android development APK is [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), built by [run 50664237786](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786) with SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. Install that artifact for the current Android test; older run 11 artifacts are superseded for this fix.

The hosted Android UI check is [run 50664237790](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237790) and remains pending. Do not mark Android UI evidence until its inspection step and artifact complete. The iOS simulator artifact is not physical-device proof; the physical iPhone/iPad build and device record remain required.


This is the required device-testing milestone before the app can be called release-ready. It is staging-only and uses synthetic test data. A green CI job, simulator build, hosted emulator compile, or design preview is not physical-device proof.

Current operator handoff: [[physical-device handoff](physical-device-handoff-2026-12-20.md)](physical-device-handoff-2026-12-20.md). Use the [physical-device test record template](physical-device-test-record-template.md) for one sanitized record per device or browser surface.

## Current verification baseline

- Canonical branch: codex/staging-native-final.
- Canonical branch: codex/staging-native-final. The branch includes the durable inventory-reference migration, mobile build validation guard, launch-documentation drift guard, and post-evidence approved-catalog assertions.
- Current source gate: [CI run 50660935778](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50660935778), 43/43 API tests passed, typecheck passed, Expo config/web export/mobile validation passed.
- Current staging smoke: [run 50660935835](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50660935835), health/catalog/public reads passed and unauthenticated admin routes returned 401.
- Staging schema migration: [run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) applied the additive inventory-sync migration and verified two reference columns and two indexes.
- Backup/restore: [run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932) attempt 2 passed with [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411).
- Canonical API: https://la-posta-boutique-staging.vercel.app.
- Health contract: Postgres, schemaReady=true, durableStoreReady=true, missingTableCount=0. The migration run also verified the live reference schema without reseeding.
- Approved staging seed: 11 products, 81 units, one priced belt at $98.90; ten prices remain blank by design.
- Existing iOS artifact: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd), simulator-only.
- Android EAS remains blocked by the Expo Free-plan quota until January 1, 2027; do not retry it while exhausted. The current-source local Gradle build in [run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50661835999) with [artifact 17380786507](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17380786507) is retained for physical installation; SHA-256: `2fb1223fd38e68120a655c4b77498af52b61484f587ef2e942339415ec4dcbac`. Physical installation remains open. Current-source hosted Android run [33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) has built the APK and is inspecting the emulator; no hosted UI pass is claimed until terminal evidence is uploaded. Previous package run [31](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933606) produced [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797), but its emulator timed out before boot and the artifact is historical; do not use it as the final current-source package.
- Exact physical iPhone/iPad preparation: [docs/ios-development-handoff.md](ios-development-handoff.md).

## 0. Build and environment gates

- [x] CI source/config gate is green: 43/43 API tests and mobile validation.
- [x] Canonical staging API is reachable and schema-ready.
- [x] EAS workflow refuses a non-canonical API URL before a native build.
- [x] Android staging APK packaging is proven for the app-equivalent source in [run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) with [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410); it is staging-only and debug-development signed.
- [x] Current-source Android staging APK is built in [local run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50661835999) and retained as [artifact 17380786507](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17380786507); SHA-256: `2fb1223fd38e68120a655c4b77498af52b61484f587ef2e942339415ec4dcbac`. Physical installation and evidence remain open.
- [ ] Hosted emulator UI evidence passes with a La Posta screen.
- [ ] Physical Android install/evidence passes on a real device.
- [ ] Apple Developer membership is active for the signing account.
- [ ] iPhone and iPad are registered for the internal development profile.
- [ ] Expo-managed iOS development credentials are created or confirmed.
- [ ] Physical iOS development build is created with platform ios and profile development.
- [ ] Physical-device evidence is captured for iPhone and iPad.
- [ ] Mac browser evidence is captured against staging.
- [ ] Dana-approved icon, splash, bundle identity, and support/privacy metadata are supplied before any preview or store build.

## 0.1 Physical iOS/iPadOS handoff

Complete the full sequence in [docs/ios-development-handoff.md](ios-development-handoff.md).

1. Activate Apple Developer membership. An individual team requires the Account Holder. An organization team requires the Account Holder, Admin, or the appropriate certificate/profile permission.
2. Connect each iPhone/iPad to the Mac, trust the Mac, and enable Developer Mode under Settings > Privacy & Security > Developer Mode.
3. From a local checkout of codex/staging-native-final, run:

       cd apps/mobile
       npm ci
       npm run validate

4. Register each device with Expo/EAS:

       npx eas-cli@latest device:create
       npx eas-cli@latest device:list

5. Complete the one-time interactive iOS credential setup:

       npx eas-cli@latest credentials -p ios

   Keep the Apple login and credential prompts in the terminal. Do not paste Apple passwords, certificates, private keys, or Expo tokens into chat or source.
6. Build locally or run the GitHub workflow:

       npx eas-cli@latest build --platform ios --profile development --wait

   In GitHub Actions, choose branch codex/staging-native-final, platform ios, profile development. Do not choose development-simulator for physical-device evidence.
7. Install the internal .ipa from the EAS build page using its Install/QR flow or Expo Orbit. No App Store or Google Play submission is involved.

## 1. Install and environment

For each device, record device model, OS version, build ID, tester, date/time, and evidence location.

- [ ] App installs cleanly and opens as La Posta Boutique.
- [ ] Visible label says STAGING and Development build.
- [ ] App uses https://la-posta-boutique-staging.vercel.app, not localhost or production.
- [ ] Shop/catalog opens without an API error.
- [ ] Reopen after force quit keeps the app usable.
- [ ] Uninstall/reinstall removes the local session and requires PIN again.
- [ ] iPad wide layout, rotation, keyboard-safe register, and split-width behavior are usable.
- [ ] Mac browser responsive storefront and business workflow are usable.

## 2. Authentication and session

Use a synthetic staging owner/staff account. Never use Dana's production PIN.

- [ ] Claim a staging test owner place with a test PIN.
- [ ] Wrong PIN is refused with plain words.
- [ ] Login persists across an app restart using SecureStore/Keychain/Keystore.
- [ ] Staff without the required role cannot refund, void, change settings, delete, or connect a provider.
- [ ] Owner can reach the approved staging settings and closeout actions.
- [ ] Deactivated staff access is rejected after the session is refreshed.
- [ ] No secret, PIN, token, or production identifier appears in screenshots or artifacts.

## 3. Catalog, photos, and stock

- [ ] Catalog reads exactly 11 products and 81 units from staging.
- [ ] Only the Turquoise Belt is priced at $98.90; unpriced products cannot be sold or reserved.
- [ ] iPhone camera capture saves a synthetic product photo to staging.
- [ ] iPad camera capture saves a synthetic product photo to staging.
- [ ] Photo reload after app restart shows the saved photo.
- [ ] Photo removal restores the original/empty state and does not change product count.
- [ ] Stock adjustment writes a ledger line and the visible count matches web staging.
- [ ] Refresh/restart does not invent, duplicate, or lose stock.

## 4. Register: approved cash/check pilot

- [ ] Cash sale for the priced belt totals $107.06 after 8.25% tax.
- [ ] Tendering $110 calculates $2.94 change.
- [ ] Receipt ID is shown and can be found in the staff history.
- [ ] Duplicate tap or double-submit rings once using the same clientRef.
- [ ] Check sale with a check number remains pending, never paid.
- [ ] Owner refund restores the expected stock and records the reason.
- [ ] Owner void restores the expected stock and records the reason.
- [ ] Daily closeout reconciles counted cash with the synthetic sale.
- [ ] Restarting mid-sale does not create a second sale or silently lose a completed one.
- [ ] Airplane mode queues cash/check work visibly as waiting to send.
- [ ] Reconnecting/foregrounding syncs the queued item once.
- [ ] Card attempt is refused or recorded truthfully; it never displays a successful processor payment.

## 5. Customer and public flows

- [ ] Customer registration phone-only stores the 5% consent/reward choice correctly.
- [ ] Customer registration phone plus email stores the 10% consent/reward choice correctly.
- [ ] Reward lookup by phone works at the register.
- [ ] Public reservation appears in staff Orders with the correct status transition.
- [ ] Two concurrent synthetic reservations cannot oversell the same staging stock, and the successful reservation cancels cleanly.
- [ ] Caller-supplied discount and arbitrary internal customer ID are ignored by the public route.
- [ ] No customer, staff, reservation, sale, or photo write touches production.

## 6. Evidence and closeout

- [ ] Capture screenshots for install, login, catalog, register total, receipt, photo persistence, offline queue, and closeout.
- [ ] Record build ID, platform, profile, device model, OS, tester, timestamp, pass/fail, and receipt IDs.
- [ ] Retain only sanitized evidence. Do not upload credentials, raw tokens, PINs, or private Apple files.
- [ ] Link the completed record from the release checklist and the active staging handoff.
- [ ] Confirm the staging database is back to the approved seed/invariant state after synthetic tests.
- [ ] Confirm no production write, real card, App Store submission, or Google Play submission occurred.

## Release rule

No internal Dana pilot is called ready until the source gate, schema-ready staging, backup/restore evidence, physical device evidence, guarded staging write/photo evidence, and Dana's approved pilot scope pass. No public card-payment or store release is called ready until the separate provider matrix, business data, metadata, and final approval gates pass.
