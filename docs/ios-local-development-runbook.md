# La Posta local iOS development runbook

Scope: staging only. This runbook creates an internal development build for a registered iPhone or iPad. It does not submit to Apple, Google, or any store.

## Preconditions

- macOS with Xcode installed and opened once.
- CocoaPods available through `pod --version`.
- Apple Developer access for device signing.
- The iPhone or iPad is connected to the Mac, trusted, and has Developer Mode enabled.
- The checkout is the approved La Posta repository. Do not use production credentials.

## Staging-locked local path

From the repository root:

```bash
cd apps/mobile
npm ci
export EXPO_PUBLIC_API_BASE_URL="https://la-posta-boutique-staging.vercel.app"
export EXPO_PUBLIC_ENVIRONMENT="staging"
npm run ios:preflight
```

The preflight refuses any API host other than the canonical staging URL. It checks macOS, Xcode, and CocoaPods without printing credentials or tokens.

Generate the native iOS project and install pods:

```bash
npx expo prebuild --platform ios
npx pod-install ios
```

Build and install on the connected device:

```bash
npx expo run:ios --device
```

Do not run `eas submit`, `xcrun altool`, or any App Store Connect upload as part of this handoff.

## Device evidence

For each iPhone and iPad, record in the secure test record:

- Device model and iOS/iPadOS version
- Build/profile and commit
- Timestamp and tester
- Staging label visible
- Catalog count of 11 products and 81 units
- Turquoise Belt price of $98.90
- Cash/check flow, receipt, duplicate-tap, offline/reconnect, photo, refund, void, and closeout results
- Sanitized screenshots or logs
- Confirmation that production was not written and no store submission occurred

Never record a PIN, token, certificate, private key, database URL, UDID, or payment credential in chat or public repository files.

## Config-only CI check

The repository validation command runs:

```bash
node scripts/ios-local-preflight.mjs --config-only
```

That checks the staging URL and mobile package identity on CI without pretending that a Linux runner can produce a signed iOS device build.
