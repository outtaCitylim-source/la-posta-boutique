# La Posta Physical Device Handoff — December 20, 2026

## Post-merge handoff — December 20, 2026

Use the merged-source Android APK from [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), produced by [run 50664237786](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237786). SHA-256: `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`. The old run 11 artifact is no longer the current receiving-fix APK.

The backend source is merged at [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428), and canonical staging health, smoke, database verification, and backup/restore all passed after the merge. Hosted Android inspection [run 50664237790](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237790) is pending. This handoff still requires physical installation, iOS/iPad build/evidence, and the guarded synthetic receiving test before staff use.


## Purpose

This handoff is the gate before staff use the current staging fix. It is staging-only. It does not authorize production writes, real card payments, or store submission. Record each surface with the [physical-device test record template](physical-device-test-record-template.md); a checklist without device/build/evidence metadata is not a pass.

## Current evidence

- Canonical branch: `codex/staging-native-final`
- Canonical staging API: https://la-posta-boutique-staging.vercel.app
- Current source/config CI: [run 50651933719](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933719) passed.
- Current staging smoke: [run 50651933633](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50651933633) passed.
- Current Android package workflow: [local development run 11](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50661835999) passed and retained the current-source APK.
- Android APK build: passed.
- Current Android APK artifact: [artifact 17380786507](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17380786507). SHA-256: `2fb1223fd38e68120a655c4b77498af52b61484f587ef2e942339415ec4dcbac`.
- Hosted Android emulator: [run 33](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50657458968) built the APK and is still inspecting the emulator; no hosted UI pass is claimed yet.
- Database migration: [staging verification run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) passed.
- Database backup/restore: [run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932) passed with [artifact 17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411).
- No database schema or migration file changed after the successful migration/backup commit, so no new migration is required for the current mobile/CI fix. If a future change touches `db/schema.sql` or `db/migrations/*`, repeat the backup/migration/restore gate before staff use.

## Android physical-device test

1. Download [artifact 17380786507](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17380786507) and unzip it. This is the current-source staging APK from local run 11.
2. Use only the staging APK from the artifact.
3. On the Android device, enable Developer options and USB debugging.
4. Connect the device to the Mac and accept the device trust/debugging prompt.
5. Install the APK with Android Studio or:
   
       adb install -r la-posta-android-development-local.apk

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
