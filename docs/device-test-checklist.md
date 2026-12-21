# La Posta Device-Test Checklist

## Latest device evidence — December 21, 2026

The active staging verification branch is `codex/staging-native-rebased` at [6822c3f](https://github.com/outtaCitylim-source/la-posta-boutique/commit/6822c3fb7f90e84ee12da0ad4b0615439efbfc6f). The original `codex/staging-native-rebased` branch remains untouched. The current Android workflow is [run 50758999092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999092) / [job 156637926451](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999092/job/156637926451) on API 35 Google APIs, x86_64 Pixel 7, software graphics, and Vulkan disabled.

- [x] APK packaging completed.
- [x] The exact release APK was installed and `com.laposta.boutique/.MainActivity` became the resumed/focused activity.
- [x] Hosted Android UI evidence passed. The UI hierarchy contained `STAGING · Development build · API connected`, `La Posta`, `Your next favorite piece is waiting.`, 11 catalog pieces, 81 pieces in stock, and Staff sign-in. The strict check rejected Expo Dev Launcher and Android Launcher markers.
- [ ] Physical Android install and sanitized evidence.
- [ ] Physical iPhone/iPad development build and evidence.
- [ ] Mac browser evidence.
- Evidence artifact: [17421282414](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421282414). APK artifact: [17419684892](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17419684892), SHA-256 `42aaf92a1be803656e3e3faad6c01f72cb551e9922db1f9ab6bb3d4c23244cb6`.

This is the required device-testing milestone before the app can be called release-ready. It is staging-only and uses synthetic test data. Hosted emulator evidence proves the installed app screen; it does not replace physical-device proof.

This is the required device-testing milestone before the app can be called release-ready. It is staging-only and uses synthetic test data. A green CI job, simulator build, hosted emulator compile, or design preview is not physical-device proof.

Current operator handoff: [[physical-device handoff](physical-device-handoff-2026-12-20.md)](physical-device-handoff-2026-12-20.md). Use the [physical-device test record template](physical-device-test-record-template.md) for one sanitized record per device or browser surface.

## Current verification baseline

- Canonical branch: codex/staging-native-rebased. The branch includes the durable inventory-reference migration, mobile build validation guard, launch-documentation drift guard, and post-evidence approved-catalog assertions.
- Current source gate: [CI run 50758999068](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999068), 52/52 API tests passed, typecheck passed, Expo config/web export/mobile validation and visual-parity guard passed.
- Current staging smoke: [run 50724469389](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469389), health/catalog/public reads passed and unauthenticated admin routes returned 401.
- Staging schema migration: [run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied the additive inventory-sync migration and verified two reference columns and two indexes.
- Backup/restore: [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) attempt 2 passed with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).
- Canonical API: https://la-posta-boutique-staging.vercel.app.
- Health contract: Postgres, schemaReady=true, durableStoreReady=true, missingTableCount=0. The migration run also verified the live reference schema without reseeding.
- Approved staging seed: 11 products, 81 units, one priced belt at $98.90; ten prices remain blank by design.
- Existing iOS artifact: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd), simulator-only.
- Android EAS remains blocked by the Expo Free-plan quota until January 1, 2027; do not retry it while exhausted. The latest hosted Android workflow [run 50724469429](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469429) packaged and installed the APK but did not produce a La Posta UI pass; diagnostic [artifact 17407146718](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17407146718) is retained. Physical installation remains open.
- Exact physical iPhone/iPad preparation: [docs/ios-development-handoff.md](ios-development-handoff.md).

## 0. Build and environment gates

- [x] CI source/config gate is green: 52/52 API tests and mobile validation.
- [x] Canonical staging API is reachable and schema-ready.
- [x] EAS workflow refuses a non-canonical API URL before a native build.
- [x] Android staging APK packaging is proven for the app-equivalent source in [run 8](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50434604538) with [artifact 17288315410](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17288315410); it is staging-only and debug-development signed.
- [x] Current-source Android staging APK is built in [local run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50721968284) and retained as [artifact 17405172101](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17405172101); SHA-256: `6a5a2d6c111fe88d4b4727651a8e01bf1f7724d06989fea4dcea98583992be1d`. Physical installation and evidence remain open.
- [x] Hosted emulator UI evidence passes with a La Posta screen in [run 50758999092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999092); evidence is retained in [artifact 17421282414](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421282414).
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
3. From a local checkout of codex/staging-native-rebased, run:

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

   In GitHub Actions, choose branch codex/staging-native-rebased, platform ios, profile development. Do not choose development-simulator for physical-device evidence.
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
