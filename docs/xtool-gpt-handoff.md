# La Posta Boutique — xTool GPT Handoff

**Purpose:** Continue the existing La Posta Boutique staging project toward a verified internal pilot. Do not restart or replace the application.

## Repository and branch

- Repository: https://github.com/outtaCitylim-source/la-posta-boutique
- Pull request: https://github.com/outtaCitylim-source/la-posta-boutique/pull/33
- Branch: `codex/expo-sdk54-api36-staging-v2`
- Current app-code source: [c04737a1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c04737a1e6a014098f27f7324bafd28593723522). The branch may have later documentation-only commits; use PR #33 for the current branch head.
- Validated runtime source: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- PR #33 is draft, open, and unmerged. Do not merge without Dillon's explicit approval.

## Non-negotiable safety boundary

- Staging only. Do not write to production.
- Do not submit to Apple App Store or Google Play.
- Do not connect live Stripe/Square/card credentials or process real payments.
- Never place PINs, secrets, tokens, database passwords, Apple credentials, certificates, private keys, or device UDIDs in chat, source, documentation, or logs.
- Use synthetic staging data only.
- If a secret, physical device, or Apple signing capability is missing, report the gate honestly. Do not invent evidence.

## Verified current state

- Latest push CI: [52673783820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673783820) — green.
- Latest PR CI: [52673788664](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673788664) — green.
- Latest staging smoke: [52673783828](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673783828) — green.
- Automated API result: **52/52 tests passed**.
- CI also passed typecheck, Expo/mobile validation, launch-doc verification, visual parity, staging isolation, health/deployment guards, payment guards, and public-storefront guards.
- Stable staging API: https://la-posta-boutique-staging.vercel.app
- Stable staging health is HTTP 200 with Postgres ready, schema ready, durable store ready, zero missing tables, 11 products, 81 units, and Turquoise Belt price 9890 cents.
- Runtime preview: https://la-posta-boutique-staging-9kbk1t3eu.vercel.app
- Runtime preview deployment: `dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt`.

## Mobile API behavior

Commit `aa6e5ab1` pins all non-production Expo metadata and mobile runtime requests to:

`https://la-posta-boutique-staging.vercel.app`

Staging must not be redirected by a local `EXPO_PUBLIC_API_BASE_URL` override. Production remains separately configurable.

The manual iOS device workflow now pins the same public canonical staging URL directly; it still requires `EXPO_TOKEN` and EAS/Apple signing, and it never submits to a store.

## Android evidence

- Build run: [52646936253](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52646936253)
- APK artifact: [18198820986](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18198820986)
- APK SHA-256: `713bb9ea63ad2428821b81a4cf97fc87157d1decdfb804dcf8c7e7b3d47a163b`
- The APK passed Expo prebuild, staging configuration verification, Gradle compilation, signing, APK verification, and artifact upload.
- This is a build artifact, not physical-device evidence.
- Fresh Android local-development run [52651914625](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52651914625) completed successfully against app-code parent [c04737a1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c04737a1e6a014098f27f7324bafd28593723522).
- Current non-expired [artifact 18200327277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18200327277) contains the staging APK; APK SHA-256 is `0680ca942b2ef471c874d2f9dd9b6e3cb2a2324b9c01ec5185e0d6a7cdd1aa30`.
- The current `c07cca87` head only refreshes documentation after that build, so the APK artifact remains valid for the app code. This is still not physical-device evidence.

## Exact next work order

The backup/restore evidence workflow now follows the selected workflow ref instead of silently hard-coding `main`; it remains manual-only, staging-guarded, and refuses production-looking database URLs.

1. Verify PR #33 is still draft, open, and unmerged; use its displayed head SHA as the current documentation branch head. The validated app-code source remains `c04737a1e6a014098f27f7324bafd28593723522`.
2. Verify the three current runs above remain green and verify stable staging health.
3. Install the Android APK on a physical Android phone and record sanitized evidence for staging marker, login, catalog, receiving, duplicate tap, camera/photo upload, photo reload/remove, offline/reconnect, cash/check sale, receipt, refund, void, and closeout.
4. Prepare the Mac for iOS:

```bash
cd ~/la-posta-boutique
git status --short
git fetch origin
git switch codex/expo-sdk54-api36-staging-v2
git pull --ff-only origin codex/expo-sdk54-api36-staging-v2
npm ci
cd apps/mobile
npm ci
npm run validate
npm run ios:preflight
npx expo prebuild --platform ios --no-install
cd ios
pod install
open LaPostaBoutique.xcworkspace
```

Create `apps/mobile/.env.local` locally with:

```text
EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
EXPO_PUBLIC_ENVIRONMENT=staging
```

Run Metro from a second terminal:

```bash
cd ~/la-posta-boutique/apps/mobile
npx expo start --dev-client
```

Then run the La Posta scheme from Xcode on an iPhone/iPad simulator and, after signing, on a physical iPhone/iPad.

5. Run guarded staging receiving and photo workflows only if the private synthetic staging secret gate is complete.
6. Run current staging backup/restore evidence; historical backup evidence does not prove the current release.
7. Record all evidence in `docs/device-test-checklist.md` and update launch docs only from real evidence.
8. Keep PR #33 draft/open. Do not merge, deploy production, activate cards, or submit stores.

## Private staging secret gate

Do not print values. The guarded workflows may require private GitHub Actions secrets such as:

- `STAGING_OWNER_ID`
- `STAGING_OWNER_PIN`
- `STAGING_DATABASE_URL`
- `STAGING_WRITE_CONFIRMATION`

If the gate is incomplete, report that no authenticated writes were attempted. Never ask Dillon to paste a PIN into chat.

## Definition of done

Do not call the project complete until current backup/restore, authenticated receiving, photo evidence, physical Android evidence, physical iPhone/iPad evidence, staff login, catalog, receiving, duplicate-tap retry, offline/reconnect, cash/check sale, receipt, refund, void, closeout, and Dana's unaided pilot approval are all evidenced.

Cards must remain disconnected until separately authorized. No production deployment or store submission is part of this staging work.