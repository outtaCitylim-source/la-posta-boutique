# La Posta Staging Native Build Runbook

This document is the operator handoff for producing the first real Android and iOS development builds. It does not submit to either store and does not write to production.

## Verified repository state

- Repository: [outtaCitylim-source/la-posta-boutique](https://github.com/outtaCitylim-source/la-posta-boutique)
- Working branch: `codex/staging-native-build-prep`
- Pull request: [#1 — Prepare staging-native build verification](https://github.com/outtaCitylim-source/la-posta-boutique/pull/1)
- CI run: [La Posta CI run 6](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47755278304) — passed API tests/typecheck and Expo config/typecheck.
- EAS attempt: [development build run 2](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47755278244) — stopped before build because `EXPO_TOKEN` was missing.
- Current native artifact status: no APK, AAB, or IPA has been produced by this workflow; no device evidence exists yet.

## One-time repository setup

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

1. `EXPO_TOKEN` — an Expo access token for the Expo project that owns this app. Do not paste it into chat or commit it.
2. `EXPO_PUBLIC_API_BASE_URL` — the HTTPS root of the isolated staging API, for example `https://staging-api.example.com`. Do not include `/api/v1`; the native client appends that path.

The staging API must be backed by its own database. A Vercel deployment without `DATABASE_URL` uses the in-memory seed store and is demo-only; it is not suitable for the pilot.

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
- health reports `storeMode: memory`;
- the build is not visibly marked `STAGING · Development build`;
- an API write changes production data;
- a payment state is presented as succeeded without provider confirmation.

No public launch or store submission is authorized by this runbook.
