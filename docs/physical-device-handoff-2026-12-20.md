# La Posta Physical Device Handoff — December 20, 2026

## Current handoff — December 21, 2026

Use the active staging verification branch `codex/staging-native-rebased`. The original `codex/staging-native-final` branch remains untouched as a historical baseline.

The latest source validation is [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847), which passed 52/52 API tests and the documented source/mobile/visual gates. The latest canonical staging smoke is [run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770), which passed Postgres health, catalog, public-read, and protected-route checks.

Hosted Android proof is [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842) / [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982), with release APK [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052) and sanitized evidence [artifact 17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449). The hosted UI reported `STAGING · Development build · API connected`.

This handoff still requires physical installation, iOS/iPad build/evidence, Mac/browser evidence, guarded synthetic receiving/photo evidence, and Dana's internal-pilot approval before staff use. It does not authorize production writes, real card payments, or store submission.


## Purpose

This handoff is the gate before staff use the current staging fix. It is staging-only. It does not authorize production writes, real card payments, or store submission. Record each surface with the [physical-device test record template](physical-device-test-record-template.md); a checklist without device/build/evidence metadata is not a pass.

## Current evidence

- Canonical branch: `codex/staging-native-rebased`
- Canonical staging API: https://la-posta-boutique-staging.vercel.app
- Current source/config CI: [run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed 52/52 API tests, typecheck, Expo configuration, web export, mobile validation, and visual-parity checks.
- Current staging smoke: [run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed with Postgres/schema/durable-store ready, 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- Current Android release proof: [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842) / [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982) passed hosted UI inspection.
- Current Android APK artifact: [17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052). SHA-256: `eebdc48b97c693027068d52ea006cc1b28b2639e89c4e0ce33295da730a87351`.
- Sanitized emulator evidence artifact: [17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449).
- Database migration evidence: [run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) passed.
- Backup/restore evidence: [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) passed with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).
- No database schema or migration file changed after the successful migration/backup evidence. If a future change touches `db/schema.sql` or `db/migrations/*`, repeat the backup/migration/restore gate before staff use.

## Android physical-device test

1. Download [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052) and use the APK inside it. This is the current-source staging APK installed by the hosted Android proof.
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
4. From `apps/mobile` on `codex/staging-native-rebased`:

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
