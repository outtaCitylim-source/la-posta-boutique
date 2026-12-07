# La Posta Staging Native Build Runbook

This is the operator handoff for the internal staging build. It does not submit to Apple or Google and does not write to production.

## Current evidence

As of December 7, 2026:

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Authoritative branch: `codex/staging-native-final`
- Latest verified code head: `997955023aa1cb0d3d5a38e884515c6b9ed09405`
- CI run [222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47782634392) passed API tests, Expo configuration/typecheck, and native TypeScript validation.
- Native code now includes the Apple-first adaptive shell, iPad rotation/layout support, secure staff sessions, schema-aware staging status, and a device-local cash/check offline queue with idempotent retry.
- Android EAS development APK [build af6391ed](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) exists, but it predates the latest offline-queue commits. A fresh build is required for current-device evidence.
- No iOS development build or physical-device evidence exists yet. Apple Developer signing access is still required.
- iPhone and iPad are the primary native business surfaces. Mac uses the responsive browser/business surface. Android keeps the same business workflows.
- Neon is connected to the Vercel staging project, but the current live probe reports `configuredStoreMode: postgres`, `storeStatus: schema_missing`, `schemaReady: false`, `durableStoreReady: false`, and `missingTableCount: 22`. Postgres mode alone is not durable readiness.
- A current staging deployment is READY at [`dpl_Se1xm49a6mTqiXHyawNY1ZajxyKc`](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/Se1xm49a6mTqiXHyawNY1ZajxyKc), built from commit `3b24c10c44f1ca2ac986e56d8b5d758a0c31a65d`. The stable staging alias now points to it. Its health response is `configuredStoreMode: postgres`, `storeStatus: schema_missing`, `schemaReady: false`, `durableStoreReady: false`, `missingTableCount: 22`; it is current-code evidence but not pilot-ready until migration passes.
- Production, live payments, Apple App Store, and Google Play remain untouched.

## One-time GitHub secrets

In **GitHub → Settings → Secrets and variables → Actions**, add these without putting values in chat or source control:

1. `EXPO_TOKEN`: the Expo access token for the `@drich710/la-posta-boutique` project.
2. `EXPO_PUBLIC_API_BASE_URL`: `https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app`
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
4. After migration, require the live health response to show `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
5. Do not run Dana’s write tests until the health and backup/restore gates pass.

The workflow is manual and staging-only. It does not read or write production.

## Build the current native clients

1. Confirm `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL` are saved as Actions secrets.
2. Open **Actions → La Posta EAS development build**.
3. Choose `codex/staging-native-final`.
4. Run `android`, then `ios`. Use the `development` profile.
5. Record each EAS build ID and artifact URL.
6. Install the development clients. Do not run `eas submit`.
7. Complete [device-test-checklist.md](device-test-checklist.md) with device model, OS, build ID, timestamps, screenshots, and receipt IDs.

The workflow sets `EXPO_PUBLIC_ENVIRONMENT=staging`, uses the staging API base URL, and contains no store-submit step.

## Apple-first device order

1. iPhone: open Shop, sign in as test staff, run the cash/check pilot, and verify Keychain-backed session behavior.
2. iPad: repeat in portrait, landscape, and a resized/split-screen layout; check camera permission, tap targets, staff rail, receipt visibility, and keyboard behavior.
3. Mac: use the responsive browser/business surface; verify keyboard/mouse navigation, CSV export, and receipt sharing/printing.
4. Android: repeat the same catalog, staff, register, customer, order, inventory, closeout, consent, duplicate-tap, offline, refund, void, and truthful card-disabled cases.

The P0 product-photo path now captures on-device, persists a bounded compressed data URI through the authenticated API into `media_assets`, reloads from the catalog, and supports removal. Physical-device and live Neon evidence are still required; no placeholder is counted as a photo.

## Stop conditions

Stop the pilot if health is memory mode or schema-missing, a native build is not visibly staging-labeled, a payment is shown as succeeded without provider confirmation, a write reaches production, a duplicate sale is created, or a workflow proposes an App Store/Google Play submission.

