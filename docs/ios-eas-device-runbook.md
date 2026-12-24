# La Posta iOS development build runbook

Staging-only internal build path for Dillon's iPhone/iPad testing. This runbook does not submit to Apple, does not create an App Store release, and must not use production API data.

## Current state

- The iOS workflow is `.github/workflows/eas-ios-device.yml`.
- The Expo project is `drich710/la-posta-boutique`.
- The staging API is `https://la-posta-boutique-staging.vercel.app`.
- The native app is configured for bundle identifier `com.laposta.boutique`.
- The workflow requires the repository secret `EXPO_TOKEN`; it does not print the token.
- A physical iPhone or iPad still requires Apple Developer membership, device registration, signing credentials, and Developer Mode.
- A simulator build is not physical-device evidence.

## One-time Apple setup on the Mac

1. Install or update Xcode from the Mac App Store and open it once.
2. In Xcode, accept the license and allow the required components to install.
3. Sign in to Xcode with the Apple Developer account that will own the internal test signing.
4. On each iPhone or iPad, enable Settings > Privacy & Security > Developer Mode, connect it to the Mac, unlock it, and trust the Mac.
5. From `apps/mobile`, run `npx eas-cli@latest device:create` and follow the device-registration prompts. Do not paste UDIDs or credentials into chat.
6. Confirm the Expo project is linked with `npx eas-cli@latest project:info`.

## Local Mac build

Run these commands from the repository root:

```bash
cd apps/mobile
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
export EXPO_PUBLIC_ENVIRONMENT=staging
npm ci --ignore-scripts --no-audit --no-fund
npm run validate
npx eas-cli@latest build --platform ios --profile development --wait
```

Install the resulting internal build on the registered device. If EAS asks for credentials, complete that prompt locally in the authenticated terminal or Expo dashboard. Do not put certificates, private keys, Apple passwords, or device UDIDs in source or chat.

## GitHub Actions path

Important GitHub limitation: the **Run workflow** button is shown in the web UI only after this workflow file exists on the repository's default branch. It currently exists on draft PR #27, not on `main`, so the button may be absent right now. That is a GitHub workflow-registration limitation, not an Apple signing failure.

After PR #27 is explicitly approved and merged:

1. Open the repository's Actions tab.
2. Select **La Posta iOS EAS internal development build (staging)**.
3. Choose `feat/eas-android-development-build-main` for the reviewed candidate, or another reviewed staging branch.
4. Confirm the staging API secret is exactly `https://la-posta-boutique-staging.vercel.app` and `EXPO_TOKEN` is present.
5. Watch the EAS build link in the job summary. The workflow polls the exact build and uploads a redacted evidence manifest.
6. Do not click any App Store Connect, `submit`, or production release action. This workflow has no store submission step.

If the workflow has already been registered on `main` and you have authenticated GitHub CLI access, the equivalent branch-specific command is:

`gh workflow run eas-ios-device.yml --ref feat/eas-android-development-build-main`

Owner-supplied evidence dated Dec. 24, 2026 shows App Store Connect API access is approved. The API key has not been generated or configured in this repository session; Apple signing credentials, device registration, and an installed iOS build still must be confirmed before calling the iOS build ready.

Known cloud limitation: the previous iOS cloud attempt reached Expo but stopped before compilation when the runner could not find CocoaPods (`spawn pod ENOENT`). If that repeats, use the local Mac path after opening Xcode and installing CocoaPods, then record the exact error rather than repeatedly spending cloud build attempts.

## Physical-device test evidence

On the actual iPhone and iPad, record:

- device model, iOS/iPadOS version, build ID, commit SHA, tester, and timestamp;
- clean install and first launch;
- staging badge and API-connected state;
- staff PIN login and role-appropriate navigation;
- catalog read, receiving, duplicate-tap retry, photo capture/upload/reload/remove;
- offline -> reconnect recovery;
- cash and check flow for the approved Turquoise Belt math: $98.90 subtotal, $8.16 tax, $107.06 total, $110.00 cash, $2.94 change;
- closeout, receipt, and permission behavior;
- screenshots with secrets, PINs, customer PII, and payment credentials removed.

Do not mark the iOS release gate complete from a simulator, screenshot mockup, or hosted emulator. The internal pilot requires one real iPhone or iPad record and the Android device record as separate evidence.

## Stop conditions

Stop and report the exact failure if:

- the app points anywhere except the canonical staging URL;
- the staging health response is not `schemaReady: true` and `durableStoreReady: true`;
- the app shows production, fake card success, or an unexplained seed fallback;
- the build requests App Store submission or production credentials;
- a device cannot be verified without exposing a secret.
