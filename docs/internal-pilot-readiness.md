# La Posta Internal Pilot Readiness

**As of:** December 10, 2026  
**Environment:** staging only  
**Release posture:** internal pilot is not yet approved; public launch and store submission remain out of scope.

A green code build is not the same thing as a safe pilot. The pilot requires durable staging data, current native artifacts, physical-device evidence, and Dana’s approval of the operating rules.

## Evidence matrix

| Gate | Status | Evidence or blocker |
|---|---|---|
| API contract and backend typecheck | PASS | [CI run 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016612) passed API tests, Expo config/typecheck, and native TypeScript validation. |
| Native schema-aware status | PASS | The client distinguishes live, seed fallback, schema missing, and unavailable states. |
| Offline cash/check queue | IMPLEMENTED — DEVICE EVIDENCE PENDING | SecureStore queue preserves the sale idempotency key, retries on app foreground, and shows pending count. Card/processor tenders are never queued. |
| Public staging catalog | PASS | [Smoke run 48436016647](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016647) verified 11 products, 81 units, one priced belt, business/settings/looks, and protected-route behavior. |
| Staff authorization boundary | CI PASS | Guest protected reads remain unauthorized in the API tests. |
| Reserve-order logic | CI PASS / LIVE RECEIPT PENDING | Duplicate-tap and unpriced-item rejection are covered; a live staging receipt is still required. |
| Durable staging database | PASS — FINAL LIVE HEALTH | Canonical final-branch health reports Postgres schema ready, durable store ready, zero missing tables. |
| Database migration/seed/restore | PASS — MIGRATION, SEED, INVARIANTS, BACKUP/RESTORE | [Run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) passed schema/seed/invariants; [backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) restored the Neon dump to ephemeral PostgreSQL 17 and retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
| Android emulator smoke | FAIL — HOSTED RUNNER EVIDENCE UNAVAILABLE | [Workflow 48419003387](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48419003387) and API 34 retry [48422693239](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48422693239) never exposed `emulator-5554`; API 30 alternate [48426589685](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48426589685) hit Maven HTTP 429 before emulator launch. Physical-device evidence remains separate. |
| Android development build | PASS — EAS INTERNAL APK | [EAS run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446) and [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872) contain a FINISHED Expo build [901749be-f5f0-4856-a973-365394249c55](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/901749be-f5f0-4856-a973-365394249c55); package `com.laposta.boutique`, staging development profile, APK SHA-256 `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`. |
| iOS development build | PASS — SIMULATOR; PHYSICAL DEVICE PENDING | [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) completed successfully for iOS Simulator; physical iPhone/iPad signing and evidence remain open.
| Physical-device evidence | NOT RUN | Android, iPhone, iPad, and Mac browser evidence is not recorded. |
| Product photo storage | IMPLEMENTED — DEVICE/LIVE EVIDENCE PENDING | Camera capture, bounded upload, Postgres `media_assets` persistence, catalog reload, and removal are implemented and covered by API tests. |
| Dana’s operating data | BLOCKED | Ten products remain unpriced; photos, policy wording, privacy/support URLs, and holiday hours require Dana. |
| Live payments | INTENTIONALLY OFF | Stripe/Square/Clover remain `not_connected`; cards stay disabled until a separate test-mode matrix is authorized. |

## Runtime schema bootstrap and durable sessions\n\n**PASS — CI 48436016612.** The canonical branch schema is embedded and packaged for the Vercel runtime; an empty staging database bootstraps once, a concurrent duplicate-table race is the only tolerated bootstrap error, and staff bearer sessions persist as SHA-256 hashes in Postgres. The 36-test API gate and staging smoke are green.\n\n## Pilot scope

The pilot is limited to:

- one isolated staging database;
- synthetic staff and customer accounts;
- cash and check workflows;
- the approved seed catalog;
- receipt, refund, void, closeout, inventory-ledger, consent, and reserve-order tests;
- truthful card-disabled states;
- no Dana production records, production database, live payment account, or store submission.

## Required sequence

1. The final-branch run [47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) already passed migration, seed safety, and invariants; retain [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458).
2. Add a separate disposable `STAGING_RESTORE_DATABASE_URL` and `STAGING_BACKUP_RESTORE=YES`.
3. Run **Actions → La Posta staging database verification → Run workflow** on `codex/staging-native-final`.
4. Retain the verified restore report showing 11 products, 81 inventory units, one priced belt, and the required tables.
5. Keep the pilot closed until current native artifacts and physical-device evidence are recorded.
6. Require live health to report `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
7. The current final-branch Vercel deployment and smoke are green; keep the canonical staging alias on the verified final branch after any runtime change.
8. `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app` are present and accepted by Actions. Current Android evidence includes [local APK workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985), successful [EAS run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872), and [APK](https://expo.dev/artifacts/eas/vCs2mNez7GmnOE7ab_DcoKO9t7Tp4_ylbagoMW3Z7Sg.apk); EAS SHA-256 is `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`. iOS Simulator build [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) is complete. The first physical-device EAS attempt [48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) is blocked only at Apple signing credential setup; it did not reach compilation and produced no `.ipa`. These workflows contain no submit step.
9. Install current builds on physical Android, iPhone, and iPad; test Mac browser separately. Attach screenshots, receipt IDs, build IDs, and timestamps.
10. Complete the product-photo storage path and record a real upload/reload/delete evidence trail.
11. Dana reviews the evidence and approves the pilot scope. Only then is the environment ready for internal pilot use.

## No-go conditions

Keep the pilot closed if health reports memory or schema missing, a write can reach production, an unpriced item can be sold, stock bypasses the signed ledger, a duplicate tap creates two records, a check or manually recorded card is shown as paid, a refund/void/closeout is not reproducible, a build is not staging-labeled, or Dana has not approved the final policies and scope.

This document authorizes no public launch, payment activation, App Store submission, or Google Play submission.
