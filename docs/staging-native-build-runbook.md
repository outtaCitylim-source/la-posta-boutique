# La Posta Staging Native Build Runbook

This is the operator handoff for the internal staging build. It does not submit to Apple or Google and does not write to production.

Current status and the authoritative test count live in [docs/launch-readiness.md](launch-readiness.md).

## Current evidence

As of December 10, 2026:

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Authoritative branch: `codex/staging-native-final`
- Native app source is verified at `be62296f392b06c0440dbf5c03b4f4e1e91f3b11`; staging workflow/evidence commit: `78d0e0cd7f3dea76a1c7df505539988bdabb8aa1` on `codex/staging-native-final`. Documentation-only commits may advance the branch head.
- CI run [48488230494](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488230494) passed API tests, Expo configuration/typecheck, and native TypeScript validation.
- CI 48488230494 passes 37 API tests, Expo config/typecheck, and native TypeScript validation; those tests cover canonical schema parity, empty-database bootstrap, durable hashed staff sessions, BIGINT IDs, and the existing API matrix.
- Native code now includes the Apple-first adaptive shell, iPad rotation/layout support, secure staff sessions, schema-aware staging status, and a device-local cash/check offline queue with idempotent retry.
- Current Android EAS internal development build [run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065) completed successfully. Retained [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314) contains Expo build [72dcde15-9918-4d7d-a278-33f2e2f55d5b](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/72dcde15-9918-4d7d-a278-33f2e2f55d5b), package `com.laposta.boutique`, and the downloaded staging APK; no store submission.
- iOS Simulator development build [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is verified. The first physical-device EAS attempt [run 48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) reached Expo but could not find an iOS distribution certificate/profile, so no `.ipa` was produced. Physical iPhone/iPad development-device evidence still requires Apple signing access and installation.
- iPhone and iPad are the primary native business surfaces. Mac uses the responsive browser/business surface. Android keeps the same business workflows.
- Neon is connected to Vercel staging. Final-branch live health, catalog invariants, protected-route smoke, and backup/restore are verified; retain [backup/restore artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223) before pilot approval.
- The final-branch staging deployment is READY at [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app); latest canonical smoke [run 48488230593](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488230593) passed.
- Production, live payments, Apple App Store, and Google Play remain untouched.

## One-time GitHub secrets

In **GitHub → Settings → Secrets and variables → Actions**, add these without putting values in chat or source control:

1. `EXPO_TOKEN`: the Expo access token for the `@drich710/la-posta-boutique` project.
2. `EXPO_PUBLIC_API_BASE_URL`: `https://la-posta-boutique-staging.vercel.app`
3. `STAGING_DATABASE_URL`: the pooled connection string for the dedicated `la-posta-neon` staging database.
4. `STAGING_WRITE_CONFIRMATION`: exactly `YES`.

For backup/restore evidence, also add a separate disposable restore database:

5. `STAGING_RESTORE_DATABASE_URL`
6. `STAGING_BACKUP_RESTORE`: exactly `YES`

The database workflow rejects missing confirmation, apparently production URLs, and restore requests without a separate restore database.

## Migrate the isolated staging database

1. Run **Actions → La Posta staging database verification → Run workflow** on `codex/staging-native-final`.
2. The workflow runs `npm run migrate`, seeds only an empty database, checks the approved invariants, and optionally performs `pg_dump`/restore verification.
3. Require the verification report to show 11 visible products, 81 inventory units, one priced variant, belt inventory retail value 89,010 cents ($890.10), and all required tables.
4. After the final-branch deployment is live, require the health response to show `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
5. Do not run Dana’s write tests until the health and backup/restore gates pass.

The workflow is manual and staging-only. It does not read or write production. Before upload, it generates an ephemeral Android debug signing keystore required by this native Gradle configuration; it is never a store or production credential.

## Build the current native clients

1. Confirm `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL` are saved as Actions secrets.
2. The current Android staging APK is available from [workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425); install it for device testing.
3. The verified Expo-managed Android EAS build is [run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065). The iOS Simulator build is [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190).
4. Choose `codex/staging-native-final` and use the `development` profile.
5. For a physical iOS build, first configure Apple credentials interactively with `eas credentials --platform ios`; the manual staging-only workflow is [eas-ios-device.yml](../.github/workflows/eas-ios-device.yml). Record each EAS build ID and artifact URL when terminal.
6. Install the development clients. Do not run `eas submit`.
7. Complete [device-test-checklist.md](device-test-checklist.md) with device model, OS, build ID, timestamps, screenshots, and receipt IDs.

The workflow sets `EXPO_PUBLIC_ENVIRONMENT=staging`, uses the staging API base URL, and contains no store-submit step.

## iOS physical-device unblock (Dillon's Mac)

The earlier physical-device attempt stopped before compilation because Expo had no iOS distribution certificate or provisioning profile. This is an Apple credential/device-registration gate, not an application-source failure.

1. In `apps/mobile`, sign in to the Expo account that owns `@drich710/la-posta-boutique` and confirm the project is the La Posta staging project.
2. Register each test device interactively so Expo has its UDID:

   ```bash
   npx eas-cli@latest device:create
   ```

   Register Dana's iPhone and iPad when prompted. Do not paste Apple passwords, Expo tokens, device PINs, or provisioning secrets into chat, GitHub files, or screenshots.
3. Configure the iOS credentials interactively:

   ```bash
   npx eas-cli@latest credentials --platform ios
   ```

   Select the La Posta project and bundle identifier `com.laposta.boutique`. Generate or repair the Apple Distribution certificate and ad hoc provisioning profile when EAS asks.
4. Run the first device build interactively so EAS can include the newly registered devices in the ad hoc profile:

   ```bash
   npx eas-cli@latest build --platform ios --profile development
   ```

   This produces an internal-development `.ipa`; it does not submit to App Store Connect.
5. After the interactive build succeeds, the GitHub [iOS device workflow](../.github/workflows/eas-ios-device.yml) may be used for repeat builds. Its non-interactive path reuses the existing profile. If a newly registered device is missing, refresh the ad hoc profile interactively or add the required App Store Connect API-key secrets before adding a CI refresh flag.
6. On iOS 16 and later, enable **Settings → Privacy & Security → Developer Mode** on each test device after installing the development build. Then complete the iPhone/iPad sections of `device-test-checklist.md`.

Apple credentials remain Dillon's hands. No Apple App Store submission is part of this runbook.

## Apple-first device order

1. iPhone: open Shop, sign in as test staff, run the cash/check pilot, and verify Keychain-backed session behavior.
2. iPad: repeat in portrait, landscape, and a resized/split-screen layout; check camera permission, tap targets, staff rail, receipt visibility, and keyboard behavior.
3. Mac: use the responsive browser/business surface; verify keyboard/mouse navigation, CSV export, and receipt sharing/printing.
4. Android: repeat the same catalog, staff, register, customer, order, inventory, closeout, consent, duplicate-tap, offline, refund, void, and truthful card-disabled cases.

The P0 product-photo path now captures on-device, persists a bounded compressed data URI through the authenticated API into `media_assets`, reloads from the catalog, and supports removal. Physical-device and live Neon evidence are still required; no placeholder is counted as a photo.

## Synthetic receipt evidence workflow

The first live receipt evidence is intentionally manual because it performs reversible writes in isolated staging. In GitHub repository settings, add these Actions secrets without putting their values in chat or files:

- `STAGING_OWNER_ID`: `1` for the approved seed's Dana Bird owner staff place.
- `STAGING_OWNER_PIN`: the staging-only owner PIN that was claimed for testing; never paste it into chat.

Then open **Actions → Staging write evidence → Run workflow**, select `codex/staging-native-final`, type `YES` in the confirmation field, and run it. The workflow is hard-locked to `https://la-posta-boutique-staging.vercel.app`; it creates synthetic cash and check sales, checks the exact receipt math and duplicate-tap behavior, voids both sales, verifies inventory returned to its starting count, captures closeout, and uploads only sanitized JSON evidence. It does not touch production, submit a store build, or print the PIN/token.

Do not mark the receipt gate passed from a green CI run alone. Link the successful workflow run and its retained artifact in `docs/release-evidence-index.md` after the run completes.

## Live photo persistence workflow

After the owner secrets exist, open **Actions → Staging photo evidence → Run workflow** on `codex/staging-native-final`, type `YES`, and run it. The verifier targets only the canonical staging URL, captures the existing Turquoise Belt photo state, writes a synthetic JPEG data URI, reloads the catalog to prove persistence, restores the original photo or null value exactly, and uploads sanitized JSON. It is reversible and does not submit builds or touch production.

This workflow proves live database persistence. It does not replace the physical-device camera test in `device-test-checklist.md`.

## Stop conditions

Stop the pilot if health is memory mode or schema-missing, a native build is not visibly staging-labeled, a payment is shown as succeeded without provider confirmation, a write reaches production, a duplicate sale is created, or a workflow proposes an App Store/Google Play submission.

