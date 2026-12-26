# Android EAS development build runbook

This is the internal staging build path for La Posta. It produces an installable Android development artifact through Expo Application Services and does not submit to Google Play.

## Preconditions

- The repository secret \`EXPO_TOKEN\` is present and belongs to the Expo account \`drich710\`.
- The repository secret \`EXPO_PUBLIC_API_BASE_URL\` is exactly:
  \`https://la-posta-boutique-staging.vercel.app\`
- The staging API health response reports \`schemaReady: true\` and \`durableStoreReady: true\`.
- The workflow remains on a non-production branch or a reviewed staging candidate.

## Run it

Important GitHub limitation: the **Run workflow** button is shown in the web UI only after this workflow file exists on the repository's default branch. It currently exists on draft PR #27, not on `main`, so the button may be absent right now. That is a GitHub workflow-registration limitation, not an EAS or token failure.

After PR #27 is explicitly approved and merged, the web path is:

1. Open **Actions** in GitHub.
2. Select **La Posta Android EAS internal development build (staging)**.
3. Select **Run workflow**.
4. Choose `feat/eas-android-development-build-main` for the reviewed candidate, or another reviewed staging branch.
5. Start the workflow.
6. Wait for the EAS build link in the job summary.
7. Download the uploaded artifact named `la-posta-eas-android-development-evidence-<run>`.

If the workflow has already been registered on `main` and you have authenticated GitHub CLI access, the equivalent branch-specific command is:

`gh workflow run eas-android-development.yml --ref feat/eas-android-development-build-main`

Do not run that command from this chat session unless you intentionally want to start a paid/long-running EAS build. The local fallback, which does not require merging the draft PR, is the EAS command in `apps/mobile/README.md` using the staging URL and `EXPO_TOKEN` locally.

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
