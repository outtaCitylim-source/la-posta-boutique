# La Posta Mobile (Expo)

The mobile app is an Expo SDK 52 staging client for the shared La Posta API. Dana's primary business surface is Apple-first: iPad/iPhone layout and physical-device verification are the release priority, while Android uses the same API, permissions, catalog, register, inventory, and offline cash/check behavior.

## Current staging build state

- Branch: `codex/staging-native-final`
- API: `https://la-posta-boutique-staging.vercel.app` (latest [staging smoke 48707319334](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48707319334) passed; latest [CI 48707319180](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48707319180) passed)
- Expo project: `drich710/la-posta-boutique`
- Current Android EAS development build: [workflow 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314), and [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c). It is package `com.laposta.boutique`, staging-only, and uses development signing.
- iOS Simulator development build: [Expo build fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd), verified by [EAS workflow 48706655642](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48706655642) and [evidence artifact 16483573564](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16483573564). It is a simulator-only development build, not a physical iPhone/iPad install.
- Physical iOS requires Apple distribution/signing access. Physical Android, iPhone, iPad, and Mac browser evidence remain open.
- No App Store Connect or Google Play submission has been made. Production remains untouched.
- Repeat-build capacity: [workflow 48490170415](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170415) passed prerequisites, signing, upload, and fingerprint, then Expo refused the new Android build because the Free-plan monthly Android quota was exhausted. The existing build above is still valid; a new Android EAS build needs the Jan. 1, 2027 quota reset or an approved Expo plan/credits.

## Repeatable source validation

From `apps/mobile/`:

```bash
npm install --no-audit --no-fund
npm run validate
```

`npm run validate` runs, in order:

1. `npm run typecheck`
2. `npx expo config --json`
3. `npx expo export --platform web`

The repository CI workflow runs this same command. This is a source/config/export gate, not physical-device evidence.

## Repeatable native build commands

These commands are staging development builds only and require the Expo token in the local environment or CI secret manager. Never paste the token into source or chat.

```bash
export EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
export EXPO_PUBLIC_ENVIRONMENT=staging
npm run build:android:staging
npm run build:ios:simulator
```

The build scripts now refuse to run unless both variables are set to the canonical staging values above.

The [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) is the repeatable CI path. It refuses a non-canonical API host, validates the source, waits for EAS completion, and uploads JSON evidence. It does not submit to Apple or Google.

## Device-testing milestone

The app is not release-ready until a tester records real-device/browser evidence using [docs/device-test-checklist.md](../../docs/device-test-checklist.md):

- Android: install the current APK, verify staging label/API host, login through SecureStore, camera/photo flow, offline cash/check queue, receipt, restart, and duplicate-tap behavior.
- iPhone: install a signed development build and run the same business flow.
- iPad: verify the wide business layout, rotation, keyboard-safe register, camera/photo flow, and staff permissions.
- Mac: run the responsive storefront and business workflow against staging and retain screenshots/receipt IDs.

A green CI job, simulator build, hosted emulator compile, or design preview cannot substitute for this milestone. Card and processor-backed tenders remain disabled or truthful until the separate authorized payment matrix passes.
