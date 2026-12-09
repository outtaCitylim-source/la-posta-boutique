# La Posta Mobile (Expo)

Run locally: `npm install`, then `npx expo start`. Development, preview, and production profiles are managed through EAS.

## Current staging build state

- Branch: `codex/staging-native-final`
- API: `https://la-posta-boutique-staging.vercel.app`
- The Expo Actions token is configured and accepted: the current workflow passed dependency installation, Gradle-wrapper preparation, and Expo project initialization/linking.
- Current staging Android debug APK: [workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) passed and retained [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) (57.6 MB, CI-only debug signing). Expo-managed fallback [48406025951](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48406025951) is still polling https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/62b7ca59-308c-4b43-a2fd-9cf53cb86345.
- Earlier Android artifact [build af6391ed](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) predates the current native code and is not current-branch evidence.
- iOS simulator development build is verified: [EAS build `bc0f1b10`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). A physical iPhone/iPad build will require Apple signing access.
- No App Store Connect or Google Play submission has been made. Production remains untouched.

## Device testing

Physical iPhone, iPad, and Android testing is required for camera, secure storage, offline cash/check queue, receipts, and the post-P0 payment surface. The current Android APK is retained as [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425). Use [the device-test checklist](../../docs/device-test-checklist.md) and record device model, OS version, build number, date, screenshots, and receipt IDs. Backup/restore is verified in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).

The native app uses the staging API only for this work. It supports the shared catalog, register, inventory, orders, people, money, payment-state, and guide workflows. Card and processor-backed tenders remain disabled until the separate Stripe test matrix passes.

