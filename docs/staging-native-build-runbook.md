# La Posta Staging Native Build Runbook

This document is the operator handoff for producing the first real Android and iOS development builds. It does not submit to either store and does not write to production.

## Verified repository state (Dec 7, 2026)

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Working branch: `codex/staging-native-build-prep`
- Pull request: [#1 — Prepare staging-native build verification](https://github.com/outtaCitylim-source/la-posta-boutique/pull/1)
- CI: [La Posta CI run 117](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47770433915) — completed successfully for the exact branch head `fcaf0a1`, including API tests/typecheck, public storefront/reserve-order tests, and Expo config/typecheck.
- Vercel staging deployment: [READY deployment dpl_HZT7qakYMsKnovdutZx73jW1iKL9](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/dpl_HZT7qakYMsKnovdutZx73jW1iKL9)
- Exact staging deployment URL: https://la-posta-boutique-staging-ju3qb7fmx.vercel.app
- Stable staging alias for native configuration: https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app
- Read-only health check: https://la-posta-boutique-staging-ju3qb7fmx.vercel.app/api/v1/health — HTTP 200, contractVersion `0.1.0`, configuredStoreMode `memory`.
- Public storefront checks on the current deployment: `GET /api/v1/catalog`, `/business`, `/settings`, and `/looks` each return HTTP 200. The catalog is 11 visible products / 81 total units; only product ID 8 (Turquoise Belt) is priced at $98.90.
- Protected admin checks on the current deployment: guest `GET /api/v1/products` and guest `GET /api/v1/orders` each return HTTP 401. Public reserve-order success, customer-linking, duplicate-tap, and unpriced-item rejection cases are covered by CI; the connector used for this audit is read-only for HTTP GET, so a live POST receipt is not claimed here.
- Current native artifact status: no APK, AAB, or IPA has been produced by this workflow; no physical-device evidence exists yet.

The current Vercel staging deployment is intentionally memory-backed because no `DATABASE_URL` has been configured. It is a deployable integration target and API smoke-test environment, not a pilot-ready durable system. Do not use it for real sales, Dana's live records, or destructive testing.

## One-time repository setup

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

1. `EXPO_TOKEN` — an Expo access token for the Expo project that owns this app. Do not paste it into chat or commit it.
2. `EXPO_PUBLIC_API_BASE_URL` — `https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app`. Do not include `/api/v1`; the native client appends that path.

For the pilot, configure `DATABASE_URL` on the Vercel staging project with a dedicated staging database. Never point staging at Dana's production database. The manual [staging database verification workflow](../.github/workflows/staging-db-verify.yml) accepts `STAGING_DATABASE_URL` and, optionally, a separate `STAGING_RESTORE_DATABASE_URL`; it requires an explicit `YES` confirmation, seeds only a fresh empty database, and checks the approved 11/81/one-priced-item invariants. Rerun the health check and require `configuredStoreMode: postgres` before Dana uses the environment. Verify backup/restore and reset/reseed before allowing write tests.

## Run the builds

1. Open **Actions → La Posta EAS development build**.
2. Choose **Run workflow** on `codex/staging-native-build-prep`.
3. Run `android` first and record the EAS build ID and artifact URL.
4. Run `ios` separately and record the EAS build ID and artifact URL.
5. Install each development client on the intended test device. Do not use `eas submit`.
6. Complete [the device checklist](device-test-checklist.md), recording device model, OS, build ID, date, pass/fail, and screenshots or receipt IDs.
7. Attach the evidence to the PR or handoff folder; keep the PR draft until the storage, build, and device gates pass.

The workflow sets `EXPO_PUBLIC_ENVIRONMENT=staging`, initializes/links the EAS project under `@drich710/la-posta-boutique`, uses the `development` profile, and contains no store-submit step. This development profile intentionally uses Expo's default icon/splash until Dana supplies approved PNG assets; that is a release gate, not an approval to publish.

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
