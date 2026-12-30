# iOS physical-device development handoff

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [1ea82f4b](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1ea82f4b1f53067ae9b3ef3497fbe834d92e6771)
- Runtime source covered by the latest full validation: [1ea82f4b](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1ea82f4b1f53067ae9b3ef3497fbe834d92e6771)
- Latest push CI: [run 52730318616](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318616)
- Preceding PR CI: [run 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216)
- Latest staging smoke: [run 52730318799](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318799)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-bb567tyno.vercel.app](https://la-posta-boutique-staging-bb567tyno.vercel.app) · [dpl_G3mHEgvyfQ999ZVid3WxPq6KXLQU](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/G3mHEgvyfQ999ZVid3WxPq6KXLQU)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

Scope: staging only. This document prepares the first signed iPhone/iPad development build. It does not authorize production writes, real payment data, App Store submission, or Google Play submission.

> Mac command-by-command setup: [docs/ios-xcode.md](ios-xcode.md).

## Standalone staging install

From the SDK54 release branch, run `npm ci` in the repository root and again in `apps/mobile`. In the mobile directory, export the two public staging settings and request an internal build.

```sh
export EXPO_PUBLIC_ENVIRONMENT=staging
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
npm run build:ios:standalone
```

The authorized operator must register the test devices with the correct Apple team and complete signing through EAS. Keep credentials in the secure prompts. Use the internal install link on both devices. For Android, use `npm run build:android:standalone` to request an internal release APK. Each command consumes a build when submitted.

Stop Metro and cold-launch on each device with network access. Confirm the staging label and live catalog before any pilot activity. Record the commit, device model, OS, install result and sanitized screenshots. A development client or simulator run alone cannot establish standalone readiness.

## What is already prepared

- Active staging verification branch: `codex/expo-sdk54-api36-staging-v2`. The native application remains on the validated staging baseline; the current branch also contains the responsive visual-evidence workflow and synchronized release documentation.
- The older SDK 52 native branches are historical; this iOS handoff uses the SDK 54 staging branch codex/expo-sdk54-api36-staging-v2.
- Canonical staging API: https://la-posta-boutique-staging.vercel.app.
- Mobile bundle identifier: com.laposta.boutique.
- Expo project: drich710/la-posta-boutique.
- EAS profile for a physical device: development. It is an internal development build and is not a store submission.
- EAS profile for a simulator: development-simulator. This is simulator-only and cannot be treated as iPhone/iPad evidence.
- The dedicated iOS workflow is .github/workflows/eas-ios-device.yml. It always requests the physical-device iOS development profile and is the preferred GitHub Actions path for this handoff.
- The source gate must pass before EAS starts: npm run validate plus the staging API guard.
- The source gate and Android Gradle artifact are green, but physical iPhone/iPad evidence is still open.

## What Dillon does after Apple Developer access is active

1. Confirm the Apple Developer membership is active for the Apple Account that will sign the app. For an individual team, that account must be the Account Holder. For an organization team, use the Account Holder, Admin, or a permitted App Manager.
2. On each test device, connect the iPhone or iPad to the Mac, choose Trust when asked, and enable Developer Mode in Settings > Privacy & Security > Developer Mode when iOS/iPadOS requests it.
3. In a local checkout of the canonical branch, enter the mobile project:

    cd apps/mobile
    npm ci
    npm run validate
    export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
    export EXPO_PUBLIC_ENVIRONMENT=staging
    npm run ios:preflight

4. Register each physical device with Expo/EAS. Keep the Apple and Expo prompts in the terminal; never paste credentials, certificates, private keys, or tokens into chat.

    npx eas-cli@latest device:create
    npx eas-cli@latest device:list

   Repeat device:create for the iPhone and the iPad. EAS will provide the device-registration flow or a QR/link when required.

5. Set up or confirm Expo-managed iOS credentials once, interactively, from the terminal. The Apple login belongs in the EAS prompt, not in GitHub source or chat.

    npx eas-cli@latest credentials -p ios

   Select the development profile and allow Expo to create or reuse the signing certificate and provisioning profile. If EAS reports that the profile does not include a newly registered device, create the device first and run the credentials/build step again.

6. Run the first physical-device build locally, or use the GitHub workflow after the interactive credential setup has succeeded:

    npm run build:ios:device

   In GitHub Actions, open the [dedicated iOS device workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml) and click **Run workflow**. It is already hardcoded to `codex/expo-sdk54-api36-staging-v2`, `ios`, and the `development` profile; there are no platform/profile selectors to change.

   The workflow already uses the staging API secret and refuses a non-canonical API URL. It does not submit to either store.

7. Install the resulting internal .ipa from the EAS build page using the Install/QR flow or Expo Orbit. Open the app on the registered device and confirm:

   - The app opens as La Posta Boutique.
   - The visible environment label says STAGING and Development build.
   - The API host is the canonical staging host.
   - Shop/catalog reads the approved 11 products and 81 units.
   - The register, SecureStore login, camera/photo flow, offline cash/check queue, receipt, restart, and duplicate-tap protection behave as expected.
   - Card and processor-backed tenders remain disabled or truthful; do not enter a real card.

8. Record evidence in docs/device-test-checklist.md:

   - EAS build ID and build URL.
   - Device model, iOS/iPadOS version, and device UDID only in the secure test record, not in chat.
   - App version/profile and date/time.
   - Pass/fail for each flow and screenshots or receipt IDs.
   - Confirmation that no production write and no store submission occurred.

## If the Apple credential step still fails

- Do not retry an Android build. The Expo Free-plan Android quota is exhausted until January 1, 2027.
- Read the EAS credential error and verify that the Apple Developer membership is active, the correct Apple team is selected, the device is registered, and the development profile is selected.
- If the Apple account is an organization account, ask the Account Holder/Admin to grant the required certificate, identifier, and provisioning-profile permissions.
- Keep the workflow on platform ios and profile development. Do not choose development-simulator for physical-device evidence.

## Release boundary

A successful .ipa proves only that a staging development build can be installed on the registered test device. It does not close the Dana pilot, synthetic staging-write evidence, payment-provider matrix, business-data, privacy/support metadata, or final release-approval gates. No App Store Connect or Google Play submission is part of this handoff.
