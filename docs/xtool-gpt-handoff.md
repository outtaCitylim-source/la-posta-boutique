# La Posta Boutique — xTool GPT Handoff

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [960fbf9a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/960fbf9a36a54adac8736286b0b52369e2cae997)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52680779232](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779232)
- Preceding PR CI: [run 52680785070](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680785070)
- Latest staging smoke: [run 52680779226](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779226)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Purpose:** Continue the existing La Posta Boutique staging project toward a verified internal pilot. Do not restart or replace the application.

## Repository and branch

- Repository: https://github.com/outtaCitylim-source/la-posta-boutique
- Pull request: https://github.com/outtaCitylim-source/la-posta-boutique/pull/33
- Branch: `codex/expo-sdk54-api36-staging-v2`
- PR #33 is draft, open, and unmerged. Do not merge without Dillon's explicit approval.

## Non-negotiable safety boundary

- Staging only. Do not write to production.
- Do not submit to Apple App Store or Google Play.
- Do not connect live Stripe/Square/card credentials or process real payments.
- Never place PINs, secrets, tokens, database passwords, Apple credentials, certificates, private keys, or device UDIDs in chat, source, documentation, or logs.
- Use synthetic staging data only.
- If a secret, physical device, or Apple signing capability is missing, report the gate honestly. Do not invent evidence.

## Verified current state

- Current push CI: [52680779232](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779232) — green.
- Current PR CI: [52680785070](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680785070) — green.
- Current staging smoke: [52680779226](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779226) — green.
- Automated API result: **52/52 tests passed**.
- CI also passed typecheck, Expo/mobile validation, launch-doc verification, visual parity, staging isolation, health/deployment guards, payment guards, and public-storefront guards.
- Stable staging API: https://la-posta-boutique-staging.vercel.app
- Stable staging health is HTTP 200 with Postgres ready, schema ready, durable store ready, zero missing tables, 11 products, 81 units, and Turquoise Belt price 9890 cents.
- Runtime preview: https://la-posta-boutique-staging-9kbk1t3eu.vercel.app
- Runtime preview deployment: `dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt`.
- The current visual candidate has not replaced that runtime preview: Vercel returned HTTP 402 `api-deployments-free-per-day` with a one-day retry window. No deployment was created, no billing/plan setting was changed, and the next attempt must target `staging` only. The candidate checks above are repository validation; they do not prove that the visual candidate is live.

The authoritative machine-readable snapshot is `docs/launch-evidence.json`; it is the single source for the 52/52 count, candidate/runtime sources, and launch-document run IDs.

## Mobile API behavior

Commit `aa6e5ab1` pins all non-production Expo metadata and mobile runtime requests to:

`https://la-posta-boutique-staging.vercel.app`

Staging must not be redirected by a local `EXPO_PUBLIC_API_BASE_URL` override. Production remains separately configurable.

The manual iOS device workflow pins the same public canonical staging URL directly; it never submits to a store. The latest guarded attempt [GitHub run 52682426128](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682426128) passed source validation and Expo project linking, then stopped before creating a build because EAS reported that the included build credits were exhausted for the billing period and no suitable internal-distribution iOS credentials were available in non-interactive mode. No build ID or IPA was created; [artifact 18212297644](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18212297644) is failure evidence only. Do not retry until credits reset or the account is upgraded and Apple internal-distribution credentials are configured.

## Android evidence

- Latest fresh build run: [52680397057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680397057)
- Current non-expired APK artifact: [18212745320](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18212745320)
- APK SHA-256: `f86fddf87681db8e46ab3b2db56a3f09a3f1388276c8344c6e5a63ffca7beffc`
- Artifact ZIP digest: `8f6fa0c4a6a9a2177335430bb74fd645eee629618b9f7075938cb815fb051cdb`
- The build checked out app-code source [fac1b39](https://github.com/outtaCitylim-source/la-posta-boutique/commit/fac1b39a51b458345c89c239cd45a8cc20ee6f62), used the canonical staging API, passed Expo prebuild, staging configuration verification, Gradle compilation, debug signing, APK verification, and artifact upload. It includes the guarded Add Product form.
- Package: `com.laposta.boutique`; build type: debug-development; environment: staging.
- This is a build artifact, not physical-device evidence. It has not been installed on a physical Android phone in this evidence set.

## Exact next work order

The backup/restore evidence workflow now follows the selected workflow ref instead of silently hard-coding `main`; it remains manual-only, staging-guarded, and refuses production-looking database URLs.

1. Verify PR #33 is still draft, open, and unmerged. The branch tip is `960fbf9a36a54adac8736286b0b52369e2cae997`; the current mobile app-code source is `fac1b39a51b458345c89c239cd45a8cc20ee6f62`, and the tip only hardens synthetic staging workflow checkout.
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