# La Posta Release Evidence Index

Updated December 9, 2026. This index covers the staging-only build and internal-pilot path. It does not authorize production writes or store submission.

## Verified gates

| Gate | Evidence | Status |
|---|---|---|
| Staging API contract and backend workflows | [latest CI run 48427394374](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48427394374) | PASS |
| Canonical staging smoke | [latest smoke run 48427394430](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48427394430) | PASS |
| Live durable storage | [Staging health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres ready, schema ready, durable storage ready, zero missing tables |
| Staging catalog invariants | [Database verification run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) | PASS: 11 products, 81 units, one priced belt |
| Backup and restore | [Backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) and [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223) | PASS: source verified, Neon dump restored to ephemeral PostgreSQL 17, restored rows verified |
| iOS simulator development build | [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS |
| Android emulator smoke | [failed workflow 48419003387](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48419003387), [failed retry 48422693239](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48422693239), and [failed alternate 48426589685](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48426589685) | FAIL: API 34 and API 30 hosted AVD attempts never produced app evidence; first two timed out with no `emulator-5554`, alternate hit Maven Central HTTP 429 during APK build; emulator evidence remains open for a healthy runner or physical device |
| Android local development APK | [Android workflow run 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) | PASS: current staging branch produced a non-expired 57.6 MB debug APK; CI-only signing; no store submission |
| Android EAS development build | [failed runs 48415827301](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415827301), [48415956368](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415956368), and [48415971987](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415971987); [fresh retry 48423727683](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48423727683); [lockfile retry 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446) | Earlier retries failed on missing `gradle-wrapper.jar`; 48423727683 failed because EAS had no lockfile; 48424434446 is still running with both fixes applied |
| Production isolation | GitHub/Vercel/EAS workflows and staging URL guards | PASS: no production writes or store submission |

## In progress

| Gate | Evidence | Status |
|---|---|---|
| Android development build | [Android local APK run 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) | PASS for the current staging APK; Expo-managed fallback remains in progress |
| Android EAS fallback path | [Non-blocking EAS workflow](../.github/workflows/eas-android-nonblocking.yml) and [run 48406025951](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48406025951) | FAIL: remote build ended `ERRORED` with `EAS_BUILD_UNKNOWN_GRADLE_ERROR` on an older revision missing the splash vector; no APK artifact. Those three retries completed with `EAS_BUILD_UNKNOWN_GRADLE_ERROR`; decoded EAS logs showed the remote worker missing `android/gradle/wrapper/gradle-wrapper.jar`. Retry [48423727683](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48423727683) then failed the EAS lockfile check; fresh lockfile/wrapper retry [48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446) remains in progress; workflow has been returned to manual-only. |

## Still required before internal pilot approval

| Gate | Required proof |
|---|---|
| Android device | Install current APK on a real Android device; record model, OS, build number, screenshots, camera/photo flow, SecureStore login, offline cash/check queue, receipt, and restart behavior |
| iPhone | Install current signed development build; record the same evidence on Dana's primary iPhone |
| iPad | Verify wide business layout, rotation, keyboard-safe register, camera/photo flow, and staff permissions |
| Mac business surface | Run the responsive web/business workflow against staging and retain screenshots/receipt IDs |
| Dana pilot | Dana claims her PIN, enters prices/photos/launch answers, and personally completes cash sale, check sale, refund, void, and closeout |
| Card matrix | Keep cards disabled until a separate authorized Stripe test-mode account passes terminal, decline, refund, webhook-delay, and reader-restart cases |

## Rules

- Staging only. Do not put Dana's production credentials, real card data, or production database URL into this work.
- Cash/check pilot evidence is not card-payment launch evidence.
- A green CI run is not physical-device proof.
- No Apple App Store or Google Play submission is part of this packet.
- The release gate is closed only when every open row above has a named tester, device/build details, timestamp, result, and retained evidence.
