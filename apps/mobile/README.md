# La Posta Mobile (Expo)

The mobile app is an Expo SDK 52 staging client for the shared La Posta API. Dana's primary business surface is Apple-first: iPad/iPhone layout and physical-device verification are the release priority, while Android uses the same API, permissions, catalog, register, inventory, and offline cash/check behavior.

## Current staging build state

- Branch: codex/staging-native-final.
- Canonical branch: codex/staging-native-final. It includes the durable inventory-reference migration, staging workflow hardening, mobile build validation guard, launch-documentation drift guard, and post-evidence approved-catalog assertions.
- API: https://la-posta-boutique-staging.vercel.app.
- Current source baseline: [CI run 50432246608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246608), 43/43 API tests passed, typecheck/config/export validation passed.
- Current staging smoke: [run 50432246769](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50432246769), Postgres/schema/durable-store ready, 11 products / 81 units, public reads passed, admin guards protected.
- Live schema evidence: [migration run 50417990922](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990922) and successful [backup/restore run 50417990932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990932), artifact [17280695411](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17280695411).
- Expo project: drich710/la-posta-boutique.
- Bundle/package identity: com.laposta.boutique. Treat it as a staging placeholder until Dana approves the final identity.
- Existing iOS Simulator development build: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd). Simulator-only; it is not physical-device evidence.
- Current-code Android EAS rebuild: [workflow 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the Expo Free-plan Android quota is exhausted until January 1, 2027. Do not retry it while the quota is exhausted.
- Historical Android packaging: hosted emulator [run 23](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417991152) and local Gradle [run 6](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50417990898) were built from older commit `01260e1f41493478cc9f52cbd3da5a189ef06fe2`, not the current branch source. Run 23 launched `MainActivity` but lost UI instrumentation before a La Posta UI dump. Artifacts [17283097978](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17283097978) and [17281355127](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17281355127) remain useful historical evidence only; the current-branch Android APK gate is open.
- No App Store Connect or Google Play submission has been made. Production remains untouched.

## Repeatable source validation

From apps/mobile:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

npm run validate runs, in order:

1. npm run typecheck
2. npx expo config --json
3. npx expo export --platform web

The repository CI workflow runs the same command. This is a source/config/export gate, not physical-device evidence.

## Repeatable native build commands

These commands are staging development builds only and require the Expo token in the local environment or CI secret manager. Never paste the token into source or chat.

    export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
    export EXPO_PUBLIC_ENVIRONMENT=staging
    npx eas-cli@latest build --platform ios --profile development --wait
    npx eas-cli@latest build --platform ios --profile development-simulator --wait
    npx eas-cli@latest build --platform android --profile development --wait

Use development for a physical iPhone/iPad internal build. Use development-simulator only for an iOS Simulator. Android EAS development is currently blocked by the Expo Free-plan quota; the retained local Gradle APK is historical because it was built from an older commit, so rerun the local Gradle workflow from the current branch before treating an APK as current-code evidence.

## Apple-first physical-device path

Read [docs/ios-development-handoff.md](../../docs/ios-development-handoff.md) before building a physical iPhone/iPad version.

The one-time order is:

1. Activate Apple Developer membership for the signing account.
2. Connect each iPhone/iPad to the Mac, trust the Mac, and enable Developer Mode.
3. From this project, run npx eas-cli@latest device:create for each device and confirm with npx eas-cli@latest device:list.
4. Run npx eas-cli@latest credentials -p ios interactively and let EAS manage the development credentials.
5. Run the physical build with platform ios and profile development.
6. Install the internal .ipa from the EAS build page or Expo Orbit.
7. Record device model, OS, build ID, staging label/API host, test results, and sanitized screenshots in [docs/device-test-checklist.md](../../docs/device-test-checklist.md).

Apple passwords, certificates, private keys, UDIDs, and Expo tokens stay in the secure prompts/secret manager. They do not belong in chat, source, or artifacts.

## CI build path

The [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) is manual and staging-only. It validates the source, refuses a non-canonical API host, waits for EAS completion, and uploads JSON evidence. To prepare the physical iOS build, choose:

    Branch: codex/staging-native-final
    Platform: ios
    Profile: development

The workflow never submits to Apple or Google. The Android nonblocking workflow must not be treated as a current-build pass while the Expo quota is exhausted.

## Device-testing milestone

The app is not release-ready until a tester records real-device/browser evidence:

- Android: install a current APK when Expo capacity allows it; verify staging label/API host, login through SecureStore, camera/photo flow, offline cash/check queue, receipt, restart, and duplicate-tap behavior.
- iPhone: install a signed internal development build and run the same business flow.
- iPad: verify the wide business layout, rotation, keyboard-safe register, camera/photo flow, and staff permissions.
- Mac: run the responsive storefront and business workflow against staging and retain screenshots/receipt IDs.

Card and processor-backed tenders remain disabled or truthful until the separate authorized payment matrix passes.
