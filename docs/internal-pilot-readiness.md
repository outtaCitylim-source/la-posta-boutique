# La Posta Internal Pilot Readiness

**As of:** December 8, 2026  
**Environment:** staging only  
**Release posture:** internal pilot is not yet approved; public launch and store submission remain out of scope.

A green code build is not the same thing as a safe pilot. The pilot requires durable staging data, current native artifacts, physical-device evidence, and Dana’s approval of the operating rules.

## Evidence matrix

| Gate | Status | Evidence or blocker |
|---|---|---|
| API contract and backend typecheck | PASS | [CI run 269](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47985586578) passed API tests, Expo config/typecheck, and native TypeScript validation. |
| Native schema-aware status | PASS | The client distinguishes live, seed fallback, schema missing, and unavailable states. |
| Offline cash/check queue | IMPLEMENTED — DEVICE EVIDENCE PENDING | SecureStore queue preserves the sale idempotency key, retries on app foreground, and shows pending count. Card/processor tenders are never queued. |
| Public staging catalog | PASS | [Smoke run 119](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47985586523) verified 11 products, 81 units, one priced belt, business/settings/looks, and protected-route behavior. |
| Staff authorization boundary | CI PASS | Guest protected reads remain unauthorized in the API tests. |
| Reserve-order logic | CI PASS / LIVE RECEIPT PENDING | Duplicate-tap and unpriced-item rejection are covered; a live staging receipt is still required. |
| Durable staging database | PASS — FINAL LIVE HEALTH | Canonical final-branch health reports Postgres schema ready, durable store ready, zero missing tables. |
| Database migration/seed/restore | FINAL MIGRATION/SEED PASS — BACKUP/RESTORE PENDING | [Run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) passed schema migration, insert-only seed safety, 11 products/81 units/one priced belt, and 7 required tables; [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458). Restore was skipped because `STAGING_BACKUP_RESTORE` was not enabled. |
| Android development build | PENDING — current-branch EAS run not started | [Last Android EAS probe](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47983825271) stopped before EAS because the GitHub Actions `EXPO_TOKEN` secret was empty; the prior APK is stale. |
| iOS development build | BLOCKED — APPLE SIGNING | No IPA/development client exists yet. |
| Physical-device evidence | NOT RUN | Android, iPhone, iPad, and Mac browser evidence is not recorded. |
| Product photo storage | IMPLEMENTED — DEVICE/LIVE EVIDENCE PENDING | Camera capture, bounded upload, Postgres `media_assets` persistence, catalog reload, and removal are implemented and covered by API tests. |
| Dana’s operating data | BLOCKED | Ten products remain unpriced; photos, policy wording, privacy/support URLs, and holiday hours require Dana. |
| Live payments | INTENTIONALLY OFF | Stripe/Square/Clover remain `not_connected`; cards stay disabled until a separate test-mode matrix is authorized. |

## Pilot scope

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
4. Require the restore report to match 11 products, 81 inventory units, one priced belt, and the required tables.
5. Keep the pilot closed until the restore artifact is retained.
6. Require live health to report `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
7. The current final-branch Vercel deployment and smoke are green; keep the canonical staging alias on the verified final branch after any runtime change.
8. Add the missing `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app` to Actions secrets, then run Android and iOS from **La Posta EAS development build**. This workflow is manual and contains no submit step.
9. Install current builds on physical Android, iPhone, and iPad; test Mac browser separately. Attach screenshots, receipt IDs, build IDs, and timestamps.
10. Complete the product-photo storage path and record a real upload/reload/delete evidence trail.
11. Dana reviews the evidence and approves the pilot scope. Only then is the environment ready for internal pilot use.

## No-go conditions

Keep the pilot closed if health reports memory or schema missing, a write can reach production, an unpriced item can be sold, stock bypasses the signed ledger, a duplicate tap creates two records, a check or manually recorded card is shown as paid, a refund/void/closeout is not reproducible, a build is not staging-labeled, or Dana has not approved the final policies and scope.

This document authorizes no public launch, payment activation, App Store submission, or Google Play submission.
