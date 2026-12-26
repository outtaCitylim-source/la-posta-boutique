# Run La Posta in Xcode

This uses the existing Expo/React Native app, not a separate Swift app. Xcode,
the iOS Simulator, and native iOS builds require a Mac. This workflow targets
staging only; it does not deploy the API or submit the app to Apple.

## Prepare the Mac

1. Install Xcode from the Mac App Store, open it once, and complete its
   first-run setup. Install an iOS Simulator runtime from Xcode Settings >
   Platforms if needed.
2. Install Node.js 22, Git, and CocoaPods. Confirm that `node --version` and
   `pod --version` work in Terminal. If necessary, select Xcode with
   `sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer`.
   With Homebrew installed, you can run:

   ```sh
   brew install node@22 cocoapods
   export PATH="$(brew --prefix node@22)/bin:$PATH"
   node --version
   pod --version
   git --version
   ```

   The PATH change applies to the current Terminal window. Git is also
   available through the Xcode command-line tools (`xcode-select --install`).
3. Clone the repository on the Mac and check out the branch you intend to
   test. The receiving reliability fixes are included in `main`. From the
   repository root, install the mobile dependencies:

   ```sh
   cd apps/mobile
   npm ci
   ```

4. Create `apps/mobile/.env.local` with these non-secret staging settings:

   ```dotenv
   EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
   EXPO_PUBLIC_ENVIRONMENT=staging
   ```

   Expo embeds `EXPO_PUBLIC_` values in the app; never put secrets there.
   The file is local and ignored by Git.

## Generate and open the iOS workspace

From `apps/mobile` on the Mac:

```sh
npx expo prebuild --platform ios --no-install
cd ios
pod install
open LaPostaBoutique.xcworkspace
```

Open the **workspace**, not the `.xcodeproj`, so Xcode includes CocoaPods.
The `ios/` directory is generated and ignored by Git. Don't use `--clean` on
an existing directory containing native changes you need to keep. Changes made
only in generated native files are local; use Expo configuration or config
plugins for changes that must survive regeneration.

## Run on a simulator

1. In a second Terminal window, from `apps/mobile`, start Metro:

   ```sh
   npx expo start --dev-client
   ```

2. In Xcode, select the La Posta scheme and an iPhone or iPad simulator, then
   press **Run**. If the development client asks for a server, connect to the
   Metro server shown in the terminal.
3. Confirm the app says **STAGING** and that catalog and login requests reach
   the staging API. Confirm the deployed API version and receiving probe
   evidence before relying on the receiving workflow.

## Run on an iPhone or iPad

Connect the device to the Mac, trust the Mac, and enable Developer Mode if
prompted. In Xcode's target **Signing & Capabilities**, select your Apple
account's development team and enable automatic signing. The configured bundle
identifier, `com.laposta.boutique`, is a staging placeholder; if Xcode reports
a signing conflict, use a unique development identifier without changing the
final release identity. A free Personal Team can support limited on-device
development, while distribution and some capabilities require Apple Developer
Program membership.

Select the connected device in Xcode and press **Run** with Metro running. On
a physical device, the Mac and device must be able to reach each other and the
staging API. Follow the [physical-device handoff](ios-development-handoff.md)
and [device checklist](device-test-checklist.md) for pilot evidence. Do not
enter real payment information or share Apple credentials, certificates, or
tokens in chat.
