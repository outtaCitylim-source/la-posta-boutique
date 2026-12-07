# La Posta Staging Native Build Runbook

This document is the operator handoff for producing the first real Android and iOS development builds. It does not submit to either store and does not write to production.

## Verified repository state

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Working branch: `codex/staging-native-build-prep`
- Pull request: [#1 — Prepare staging-native build verification](https://github.com/outtaCitylim-source/la-posta-boutique/pull/1)
- CI: [La Posta CI run 57](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47761194275) — passed API tests/typecheck and Expo config/typecheck.
- Vercel staging deployment: [READY deployment](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/dpl_BJ4eWqv7Q4XY5JpqcYFsXGdGZCC9)
- Staging API root: https://la-posta-boutique-staging-kscooy1vj.vercel.app
- Read-only health check: https://la-posta-boutique-staging-kscooy1vj.vercel.app/api/v1/health — HTTP 200, contractVersion `0.1.0`, configuredStoreMode `memory`.
- Protected catalog check: `GET /api/v1/products` — HTTP 401 without a staff session, confirming the route and authentication guard are live.
- Current native artifact status: no APK, AAB, or IPA has been produced by this workflow; no device evidence exists yet.

The current Vercel staging deployment is intentionally memory-backed because no `DATABASE_URL` has been configured. It is a deployable integration target and API smoke-test environment, not a pilot-ready durable system. Do not use it for real sales or Dana's live records.

## One-time repository setup

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

1. `EXPO_TOKEN` — an Expo access token for the Expo project that owns this app. Do not paste it into chat or commit it.
2. `EXPO_PUBLIC_API_BASE_URL` — `https://la-posta-boutique-staging-kscooy1vj.vercel.app`. Do not include `/api/v1`; the native client appends that path.

For the pilot, configure `DATABASE_URL` on the Vercel staging project with a dedicated staging database, then rerun the health check. The health response must report `configuredStoreMode: postgres` before Dana uses the environment. Verify backup/restore before allowing write tests.

## Run the builds

1. Open **Actions → La Posta EAS development build**.
2. Choose **Run workflow** on `codex/staging-native-build-prep`.
3. Run `android` first and wait for the artifact URL/build ID.
4. Run `ios` separately and wait for the artifact URL/build ID.
5. Install each development client on the intended test device. Do not use `eas submit`.
6. Complete [the device checklist](device-test-checklist.md), recording device model, OS, build ID, date, pass/fail, and screenshots or receipt IDs.

The workflow sets `EXPO_PUBLIC_ENVIRONMENT=staging`, uses the `development` profile, and contains no store-submit step.

## Stop conditions

Stop and report the exact error if:

- the health endpoint is not reachable;
- health reports `configuredStoreMode: memory` during a pilot run;
- the build is not visibly marked `STAGING · Development build`;
- an API write changes production data;
- a payment state is presented as succeeded without provider confirmation.

No public launch or store submission is authorized by this runbook.
