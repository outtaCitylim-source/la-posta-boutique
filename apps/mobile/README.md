# La Posta Mobile (Expo)

Run locally: `npm install`, then `npx expo start`. Development, preview, and production profiles are managed through EAS.

## Current staging build state

- Branch: `codex/staging-native-final`
- API: `https://la-posta-boutique-staging.vercel.app`
- The Expo Actions token is configured and accepted: the current workflow passed dependency installation, Gradle-wrapper preparation, and Expo project initialization/linking.
- Current staging Android development APK: [EAS workflow 48446723264](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48446723264) passed and retained [artifact 16355366301](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16355366301) (57.6 MB, staging-only debug signing). The finished Expo build is [7de5efbc-5ef3-4ab5-8db7-c4f9ee6f24ec](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/7de5efbc-5ef3-4ab5-8db7-c4f9ee6f24ec).
- Earlier failed and retry runs remain historical evidence only; they are not the current build.
- iOS simulator development build is verified: [EAS build `bc0f1b10`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). A physical iPhone/iPad build will require Apple signing access.
- The Android build is staging-only and uses an ephemeral debug signing keystore; it is not a production/store credential.
- No App Store Connect or Google Play submission has been made. Production remains untouched.

## Device testing

Physical iPhone, iPad, and Android testing is required for camera, secure storage, offline cash/check queue, receipts, and the post-P0 payment surface. The current Android APK is retained as [artifact 16355366301](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16355366301). Use [the device-test checklist](../../docs/device-test-checklist.md) and record device model, OS version, build number, date, screenshots, and receipt IDs. Backup/restore is verified in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).

The native app uses the staging API only for this work. It supports the shared catalog, register, inventory, orders, people, money, payment-state, and guide workflows. Card and processor-backed tenders remain disabled until the separate Stripe test matrix passes.
