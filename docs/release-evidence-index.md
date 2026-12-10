# La Posta Release Evidence Index

Updated December 10, 2026. This index covers the staging-only build and internal-pilot path. It does not authorize production writes or store submission.

## Verified gates

| Gate | Evidence | Status |
|---|---|---|
| Staging API contract and backend workflows | [latest CI run 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48431134935) | PASS |
| Canonical staging smoke | [latest smoke run 48436016647](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48431134925) | PASS |
| Live durable storage | [Staging health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres ready, schema ready, durable storage ready, zero missing tables |
| Staging catalog invariants | [Database verification run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) | PASS: 11 products, 81 units, one priced belt |
| Backup and restore | [Backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) and [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223) | PASS: source verified, Neon dump restored to ephemeral PostgreSQL 17, restored rows verified |
| iOS simulator development build | [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS |
| iOS physical-device development artifact | [failed EAS run 48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) and [evidence artifact 16346808353](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16346808353) | BLOCKED: Expo project link and token passed, but non-interactive EAS credential setup could not find an iOS distribution certificate/profile; no `.ipa` was produced. Apple signing setup and physical iPhone/iPad evidence remain open. |
| Android emulator smoke | [failed workflow 48419003387](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48419003387), [failed retry 48422693239](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48422693239), and [failed alternate 48426589685](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48426589685) | FAIL: hosted AVD evidence unavailable; API 34/30 attempts did not produce runtime evidence; physical-device verification remains required |
| Android local development APK | [Android workflow run 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) | PASS: current staging branch produced a non-expired 149,919,137-byte debug APK; CI-only signing; no store submission |
| Android EAS development build | [EAS run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872), [Expo build 901749be-f5f0-4856-a973-365394249c55](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/901749be-f5f0-4856-a973-365394249c55) | PASS: FINISHED internal development APK, package `com.laposta.boutique`, commit `2c4f18d`, 149,919,137 bytes, SHA-256 `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`; no store submission |
| Production isolation | GitHub/Vercel/EAS workflows and staging URL guards | PASS: no production writes or store submission |

| Runtime schema bootstrap and durable staff sessions | [CI run 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016612) | PASS: 36 API tests cover canonical schema parity, empty-database bootstrap, concurrent-start tolerance, and hashed session persistence/revocation. |\n\n## In progress

| Gate | Evidence | Status |
|---|---|---|
| Android development build | [local APK run 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985), [EAS run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), [EAS artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872), [APK](https://expo.dev/artifacts/eas/vCs2mNez7GmnOE7ab_DcoKO9t7Tp4_ylbagoMW3Z7Sg.apk) | PASS: local and Expo-managed staging APKs verified; EAS APK is 149,919,137 bytes with SHA-256 `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`; no store submission |
| Android EAS fallback path | [Non-blocking EAS workflow](../.github/workflows/eas-android-nonblocking.yml), [successful run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), and [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872) | PASS: wrapper and npm-lockfile fixes produced a FINISHED internal APK; earlier failures remain documented; workflow has no store-submit step and is manual-only |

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
