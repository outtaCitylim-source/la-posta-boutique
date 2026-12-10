# Current authoritative snapshot — 2026-12-10

Use [launch-readiness.md](launch-readiness.md) as the single source of truth for the current decision and test count. This index is supporting evidence.

- Verification baseline: `5fa92fd8` — [CI run 48490170198](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170198) passed **37/37 API tests**. The current authority is [launch-readiness.md](launch-readiness.md).
- Latest staging smoke: [run 48490170433](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170433) passed.
- Latest READY deployment: [dpl_Fa7ovMtAciU4KNCac3rMpxyP4wmb](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/Fa7ovMtAciU4KNCac3rMpxyP4wmb), commit `ded98ffe`, now assigned to the canonical staging alias https://la-posta-boutique-staging.vercel.app.
- Live canonical health: Postgres ready, schema ready, durable store ready, 11 products, 81 units, zero missing tables.
- Live canonical payment route: unauthenticated request returns 401; provider status remains intentionally `not_connected`.
- The iPad-layout source has a separate READY preview at [la-posta-boutique-staging-gj718v6lj.vercel.app](https://la-posta-boutique-staging-gj718v6lj.vercel.app); the verified backend runtime remains canonical and staging-only.
- Production and both app stores remain untouched.

---

# La Posta Release Evidence Index

Updated December 10, 2026. This index covers the staging-only build and internal-pilot path. It does not authorize production writes or store submission.

## Verified gates

- Read-only runtime recheck at 2026-12-10 06:14 CST: canonical health/catalog 200; protected products/payment routes 401; 11 products and 81 units remain durable in staging.

| Gate | Evidence | Status |
|---|---|---|
| Staging API contract and backend workflows | [latest CI run 48490170198](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170198) | PASS |
| Canonical staging smoke | [latest smoke run 48490170433](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170433) | PASS |
| Live durable storage | [Staging health endpoint](https://la-posta-boutique-staging.vercel.app/api/v1/health) | PASS: Postgres ready, schema ready, durable storage ready, zero missing tables |
| Staging catalog invariants | [Database verification run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) | PASS: 11 products, 81 units, one priced belt |
| Backup and restore | [Backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) and [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223) | PASS: source verified, Neon dump restored to ephemeral PostgreSQL 17, restored rows verified |
| iOS simulator development build | [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) | PASS |
| iOS physical-device development artifact | [failed EAS run 48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) and [evidence artifact 16346808353](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16346808353) | BLOCKED: Expo project link and token passed, but non-interactive EAS credential setup could not find an iOS distribution certificate/profile; no `.ipa` was produced. Apple signing setup and physical iPhone/iPad evidence remain open. |
| Android emulator smoke | [hardware-accelerated workflow 48481429698](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48481429698) and [artifact 16372305648](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16372305648) | BLOCKED AT EMULATOR BOOT: Ubuntu 22.04 with hardware acceleration compiled the debug APK, but ADB never saw `emulator-5554`; the run ended with `Timeout waiting for emulator to boot`. The same failure is now reproducible across three hosted-runner configurations. Physical-device verification remains required |
| Android local development APK | [Android workflow run 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) | PASS: current staging branch produced a non-expired 149,919,137-byte debug APK; CI-only signing; no store submission |
| Android EAS development build | [EAS run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314), [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c) | PASS: FINISHED internal staging APK, package `com.laposta.boutique`, iPad-layout build commit `dded633a968cd0e606062a227bb5bb6e0d1896b6`; APK retained in the GitHub evidence artifact; no store submission |
| Production isolation | [CI run 48490170198](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170198) and [staging smoke 48490170433](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170433) | PASS: repository guard checked workflows and Expo config for non-staging Vercel URLs, production deploy commands, EAS submission commands, automatic submission flags, Fastlane uploads, and Gradle publishing; no production writes or store submission |

| Runtime schema bootstrap and durable staff sessions | [CI run 48490170198](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170198) | PASS: API tests cover canonical schema parity, empty-database bootstrap, concurrent-start tolerance, and hashed session persistence/revocation. |

## Secret and write-evidence status

- User-reported staging secrets are updated; values were not read or logged.
- Synthetic cash/check and photo workflows remain guarded by an explicit `YES` input and staging-only checks.

## Current build evidence

| Gate | Evidence | Status |
|---|---|---|
| Android EAS APK capture | [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c), [workflow 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314) | PASS: build finished and APK evidence was retained |
| Physical-device validation | [Device-test checklist](device-test-checklist.md) | OPEN: Android, iPhone, iPad, and Mac evidence still require real-device/browser runs |
| Synthetic cash/check receipt evidence | [manual staging workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [verifier](../scripts/verify-staging-writes.mjs) | READY TO RUN: requires `STAGING_OWNER_ID`, `STAGING_OWNER_PIN`, and explicit `YES`; remains OPEN until a successful run and sanitized artifact are retained |
| Live product-photo persistence | [manual photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) and [verifier](../scripts/verify-staging-photo.mjs) | READY TO RUN: requires the existing staging owner secrets and explicit `YES`; remains OPEN until a successful sanitized artifact is retained; physical camera evidence remains separate |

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