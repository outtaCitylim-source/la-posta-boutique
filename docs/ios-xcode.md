# La Posta iOS development build on a Mac

Scope: staging only. This is the command-by-command path for the SDK 54 candidate. It does not authorize production writes, real payment data, App Store submission, or Google Play submission.

## 1. Prepare the Mac once

Install Xcode from the Mac App Store, open it once, and finish the first-run setup. In Xcode, open Settings > Platforms and install an iOS Simulator runtime if one is missing.

Install Node.js 22, Git, and CocoaPods. Confirm the tools in Terminal:

```bash
node --version
git --version
pod --version
```

If Xcode is not selected, run:

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

Do not paste Apple credentials, certificates, private keys, Expo tokens, or device UDIDs into chat or commit them to the repository.

## 2. Check out the exact staging branch

From the Mac:

```bash
cd "$HOME"
git clone https://github.com/outtaCitylim-source/la-posta-boutique.git
cd la-posta-boutique
git checkout codex/expo-sdk54-api36-staging-v2
git pull --ff-only origin codex/expo-sdk54-api36-staging-v2
cd apps/mobile
npm ci
npm run validate

# Run this on the Mac before generating native files.
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
export EXPO_PUBLIC_ENVIRONMENT=staging
npm run ios:preflight
```

If the repository already exists, do not use a destructive reset. Fetch and switch to the branch explicitly:

```bash
git fetch origin
git checkout codex/expo-sdk54-api36-staging-v2
git pull --ff-only origin codex/expo-sdk54-api36-staging-v2
```

## 3. Set only the local staging configuration

Create `apps/mobile/.env.local` with these non-secret values:

```dotenv
EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
EXPO_PUBLIC_ENVIRONMENT=staging
```

Expo embeds `EXPO_PUBLIC_` values in the app. Never put credentials or tokens in this file. The file is local and ignored by Git.

## 4. Generate the iOS workspace

From `apps/mobile`:

```bash
npx expo prebuild --platform ios --no-install
cd ios
pod install
cd ..
npm run ios:preflight:workspace
open ios/LaPostaBoutique.xcworkspace
```

Open the `.xcworkspace`, not the `.xcodeproj`, so CocoaPods is included. The `ios/` directory is generated and ignored by Git. Do not use `--clean` if you have native changes you need to keep.

## 5. Run the simulator

In a second Terminal window, from `apps/mobile`:

```bash
npx expo start --dev-client
```

In Xcode, select the **La Posta** scheme and an iPhone or iPad simulator, then press Run. If the development client asks for a server, select the Metro server shown in Terminal.

Verify the visible label says `STAGING` and `Development build`, the host is the canonical staging URL, and catalog/login requests reach staging. A simulator result is not physical-device evidence.

### If the screen shows “Development servers” or `localhost`

That screen is the Expo development client waiting for Metro; it is not the La Posta storefront and it does not mean the staging API is broken.

- Keep Metro running from the repository's `apps/mobile` directory with `npx expo start --dev-client`.
- For an iOS Simulator, choose the Metro entry shown by the terminal. `localhost:8081` is the development-server address, not the API address.
- For a physical iPhone or iPad, start Metro with `npx expo start --dev-client --lan`, then choose the LAN URL shown by the terminal. The Mac and device must be on the same network.
- The app's API must still be `https://la-posta-boutique-staging.vercel.app`; never replace `EXPO_PUBLIC_API_BASE_URL` with `localhost`.
- If you are testing an installed EAS or Xcode development build rather than launching from Metro, close the server picker and open the La Posta app icon again. A valid app launch should show the gold `STAGING · Development build` strip and then the La Posta catalog.

## 6. Run on a real iPhone or iPad

Apple Developer membership and signing access are required for this step.

1. Connect the device to the Mac, choose Trust, and enable Developer Mode in Settings > Privacy & Security > Developer Mode.
2. In Xcode, open the La Posta target's Signing & Capabilities and select the intended development team. Use automatic signing for the development build.
3. If the placeholder bundle identifier conflicts, use a unique development identifier for testing only; do not change the final release identity without approval.
4. Select the connected device and press Run while Metro is running.
5. Complete the [device checklist](device-test-checklist.md), including catalog, login, register, cash/check, photo, offline/reconnect, restart, and truthful card-disabled behavior.

Keep the test data synthetic. Do not use a real card. Do not submit the build to either store.

## 7. Evidence required

Record the build ID, branch/commit, device model, OS version, profile, timestamp, sanitized screenshots, receipt IDs, and pass/fail for each flow. Do not record secrets, PINs, UDIDs, certificates, or production identifiers. A green source CI or simulator build does not close the physical-device gate.
