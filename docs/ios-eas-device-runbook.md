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
npm ci --ignore-scripts --no-audit --no-fund

# Create apps/mobile/.env.local with these two non-secret lines:
# EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
# EXPO_PUBLIC_ENVIRONMENT=staging

npm run verify:ios:mac
npx expo prebuild --platform ios --no-install
cd ios
pod install
open LaPostaBoutique.xcworkspace
```

The preflight command is intentionally local-only. It checks macOS, Node 22, Git, Xcode, the selected Xcode developer directory, CocoaPods, simulator tooling, the staging-only environment values, secret hygiene in `.env.local`, the lockfile, and whether the generated workspace exists. It does not read or print Apple credentials, tokens, PINs, certificates, or database URLs.

In a second Terminal window, from `apps/mobile`, start Metro:

```bash
npx expo start --dev-client
```

For a simulator, select the La Posta scheme and an iPhone or iPad simulator in Xcode, then press Run. For a physical device, connect it, trust the Mac, enable Developer Mode, select the Apple development team under Signing & Capabilities, leave automatic signing on, and press Run.

If the preflight reports that Node is not 22.x, CocoaPods is missing, Xcode is selected to Command Line Tools, or the staging environment is wrong, fix that issue before generating the workspace. Do not use `--clean` when an existing generated directory contains native changes that must be preserved.

Install the resulting development build only on staging devices. Confirm the app shows STAGING and reaches the canonical staging API before recording evidence.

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
