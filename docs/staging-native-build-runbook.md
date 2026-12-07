# La Posta Staging Native Build Runbook

This document is the operator handoff for producing the first real Android and iOS development builds. It does not submit to either store and does not write to production.

## Verified repository state (Dec 7, 2026)

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Authoritative staging-native branch: `codex/staging-native-final`
- Native validation commit: `1c5f7dcc2e59340f5a02c6608bf890939159f264` (documentation-only commits may follow this commit).
- CI: [La Posta CI run 180](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47777490099) — passed API tests/typecheck and Expo config/typecheck for the adaptive Apple-first shell.
- Native status: Android EAS development build [`af6391ed`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) is available with [APK artifact](https://expo.dev/artifacts/eas/y4wtFrXimozDACDRa7Wl-mArXrTOqfdBw50HnvfoyTM.apk). No physical-device evidence exists yet. iOS development build remains pending Apple Developer signing access.
- Platform direction: iPhone/iPad are the primary business surfaces; Mac uses the responsive browser/business surface; Android keeps the same catalog, staff, register, orders, inventory, people, money, payments, and guide workflows.
- Vercel staging: the project is connected and the handoff reports `DATABASE_URL` is present with health in `postgres` mode, but the schema migration and 11-product/81-unit row-count verification are not complete. The stable alias still serves an older `main` deployment, and a fresh branch deployment is currently blocked by the free deployment quota. Do not treat the live alias as proof of this branch.
- Main/production remains untouched. No App Store or Google Play submission is included in this runbook.

The development build and current Vercel deployment are staging artifacts only. Do not use them for real sales, Dana's live records, or destructive testing until the Neon migration, backup/restore, and device/pilot gates pass.

## One-time repository setup

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

1. `EXPO_TOKEN` — an Expo access token for the Expo project that owns this app. Do not paste it into chat or commit it.
2. `EXPO_PUBLIC_API_BASE_URL` — `https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app`. Do not include `/api/v1`; the native client appends that path.

For the pilot, configure `DATABASE_URL` on the Vercel staging project with a dedicated staging database. Never point staging at Dana's production database. The manual [staging database verification workflow](../.github/workflows/staging-db-verify.yml) accepts `STAGING_DATABASE_URL` and, optionally, a separate `STAGING_RESTORE_DATABASE_URL`; it requires an explicit `YES` confirmation, seeds only a fresh empty database, and checks the approved 11/81/one-priced-item invariants. Rerun the health check and require `configuredStoreMode: postgres`, `storeStatus: ready`, and `durableStoreReady: true` before Dana uses the environment. Verify backup/restore and reset/reseed before allowing write tests.

## Run the builds

1. Open **Actions → La Posta EAS development build**.
2. Choose **Run workflow** on `codex/staging-native-final`.
3. Run `android` first and record the EAS build ID and artifact URL.
4. Run `ios` separately and record the EAS build ID and artifact URL.
5. Install each development client on the intended test device. Do not use `eas submit`.
6. Complete [the device checklist](device-test-checklist.md), recording device model, OS, build ID, date, pass/fail, and screenshots or receipt IDs.
7. Attach the evidence to the PR or handoff folder; keep the PR draft until the storage, build, and device gates pass.

The workflow sets `EXPO_PUBLIC_ENVIRONMENT=staging`, initializes/links the EAS project under `@drich710/la-posta-boutique`, uses the `development` profile, and contains no store-submit step. It is a development-build workflow only; it does not submit to Apple or Google. This development profile intentionally uses Expo's default icon/splash until Dana supplies approved PNG assets; that is a release gate, not an approval to publish.

## Stop conditions

Stop and report the exact error if:

- the health endpoint is not reachable;
- health reports `configuredStoreMode: memory` during a pilot run;
- the build is not visibly marked `STAGING · Development build`;
- an API write changes production data;
- a payment state is presented as succeeded without provider confirmation;
- the build workflow proposes `eas submit` or a store upload;
- a test would use Dana's live PIN, customer data, Stripe account, or production database.

No public launch or store submission is authorized by this runbook.


## Apple-first device order

1. Validate the iPhone/iPad development client first because Dana’s business workflow is Apple-first.
2. On iPad, test both portrait and landscape, split-screen/resizable behavior, camera permission, large tap targets, receipt visibility, and the staff tab bar.
3. On Mac, use the responsive browser/business surface against the same staging API; verify keyboard entry, mouse/trackpad navigation, wide-screen layout, CSV export, and receipt printing/sharing.
4. Run the same business cases on Android: catalog, staff session, cash/check register, reservation, duplicate-tap retry, customer consent, refund, void, closeout, and truthful card-disabled states.

The Android APK is an internal development client only. The iOS build remains pending Apple signing access. Neither path submits to a store.
