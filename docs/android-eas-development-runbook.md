# Android EAS development build runbook

This is the internal staging build path for La Posta. It produces an installable Android development artifact through Expo Application Services and does not submit to Google Play.

## Preconditions

- The repository secret `EXPO_TOKEN` is present and belongs to the Expo account `drich710`.
- The repository secret `EXPO_PUBLIC_API_BASE_URL` is exactly:
  `https://la-posta-boutique-staging.vercel.app`
- The staging API health response reports `schemaReady: true` and `durableStoreReady: true`.
- The workflow remains on a non-production branch or a reviewed staging candidate.

## Run it

1. Open **Actions** in GitHub.
2. Select **La Posta Android EAS internal development build (staging)**.
3. Select **Run workflow**.
4. Choose the branch `feat/eas-android-development-build` or another reviewed staging branch.
5. Start the workflow.
6. Wait for the EAS build link in the job summary.
7. Download the uploaded artifact named `la-posta-eas-android-development-evidence-<run>`.

The workflow validates the backend and mobile source before starting EAS. It polls the exact EAS build, downloads the finished APK/AAB, and writes `eas-android-evidence.json`.

## Device checklist

On a physical Android phone, use the downloaded APK and record:

- Clean install succeeds.
- App shows the staging environment.
- Staff PIN login succeeds using the private staging test account.
- Catalog loads from staging.
- Receiving inventory succeeds once.
- Duplicate-tap retry does not double-receive.
- Camera photo upload, reload, and remove work.
- Offline/reconnect behavior is truthful and recoverable.
- Cash sale, check sale, refund, void, and closeout work with approved synthetic data.
- No real card is charged.
- No production URL appears in the app configuration.

This workflow does not create a Play Console release, submit anything to Google Play, or connect live payment credentials.
