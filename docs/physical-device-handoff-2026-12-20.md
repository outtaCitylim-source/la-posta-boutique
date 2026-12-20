# La Posta Physical Device Handoff — December 20, 2026

## Purpose

This handoff is the gate before staff use the current staging fix. It is staging-only. It does not authorize production writes, real card payments, or store submission. Record each surface with the [physical-device test record template](physical-device-test-record-template.md); a checklist without device/build/evidence metadata is not a pass.

## Current evidence

- Canonical branch: `codex/staging-native-final`
- Canonical staging API: https://la-posta-boutique-staging.vercel.app
- Current source/config CI: [run 50651933719](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933719) passed.
- Current staging smoke: [run 50651933633](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933633) passed.
- Current Android package workflow: [run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968), still in progress on the latest mobile source.
- Android APK build: passed.
- Current Android APK artifact: NOT AVAILABLE YET. The previous [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797) came from run 31 before the latest visual-token alignment and is historical only.
- Hosted Android emulator: not passed. The runner timed out waiting for `sys.boot_completed` and reported TCP port 5554 connection refused before the app could be inspected. This is infrastructure evidence, not proof of an app crash.
- Database migration: [staging verification run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) passed.
- Database backup/restore: [run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932) passed with [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411).
- No database schema or migration file changed after the successful migration/backup commit, so no new migration is required for the current mobile/CI fix. If a future change touches `db/schema.sql` or `db/migrations/*`, repeat the backup/migration/restore gate before staff use.

## Android physical-device test

1. Wait for [run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) to complete, then download its new Android artifact. Do not use the historical [artifact 17378645797](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17378645797) as the final current-source package.
2. Use only the staging APK from the artifact.
3. On the Android device, enable Developer options and USB debugging.
4. Connect the device to the Mac and accept the device trust/debugging prompt.
5. Install the APK with Android Studio or:
   
       adb install -r la-posta-staging-release.apk

6. Confirm the app shows STAGING and Development build.
7. Confirm it uses:
   
       https://la-posta-boutique-staging.vercel.app

8. Use synthetic staging credentials only.
9. Record evidence for:
   - app launch
   - staff sign-in
   - catalog load
   - register
   - cash sale
   - check sale
   - tax and change
   - receipt
   - inventory decrement
   - refund
   - void
   - closeout
   - duplicate-tap protection
   - offline cash/check queue
   - restart
   - card-disabled/truthful state
10. Record device model, Android version, build ID, tester, timestamp, screenshots, receipt IDs, and pass/fail.
11. Do not use Dana's production PIN or real customer/payment data.
12. After testing, return staging to the approved seed/invariant state.

## iPhone and iPad physical-device test

Apple Developer access is required for this step.

1. Activate Apple Developer membership for the signing account.
2. Connect each iPhone/iPad to the Mac and trust the Mac.
3. Enable Developer Mode on each device.
4. From `apps/mobile` on `codex/staging-native-final`:

       npm ci
       npm run validate
       npx eas-cli@latest device:create
       npx eas-cli@latest device:list
       npx eas-cli@latest credentials -p ios
       npx eas-cli@latest build --platform ios --profile development --wait

5. Install the internal development `.ipa` using the EAS install flow or Expo Orbit.
6. Verify the same staging flows listed in the Android section.
7. On iPad, additionally verify portrait, landscape, wide register layout, keyboard-safe layout, camera/photo flow, and staff permissions.
8. Do not choose `development-simulator` for physical-device evidence.
9. Do not submit to App Store Connect.

## Mac browser evidence

Use the canonical staging URL and record:

- storefront layout
- staff sign-in
- catalog
- register
- inventory
- closeout
- customer/staff permissions
- responsive behavior
- no production host or real payment state

## Staff-use rule

Staff must not use the current fix until:

- the staging migration/backup evidence is accepted;
- the staging API smoke is green;
- the updated APK is installed on a real Android device and the checklist passes;
- the physical iPhone/iPad build is installed and tested, or the pilot explicitly records an iOS exception;
- the Mac browser flow is checked;
- the evidence is sanitized and linked from the release checklist;
- production, real payments, and both app stores remain untouched.
