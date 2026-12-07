# La Posta Internal Pilot Readiness

**As of:** December 7, 2026  
**Environment:** staging only  
**Release posture:** internal pilot not yet approved; public launch and app-store submission remain out of scope.

This is the acceptance gate for Dana’s business system. A green code build is not the same thing as a safe pilot. The pilot requires durable staging data, native-device evidence, and Dana’s approval of the operating rules.

## Current evidence matrix

| Gate | Status | Evidence or blocker |
|---|---|---|
| API contract and backend typecheck | PASS | [La Posta CI run 185](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47778113446) passed API tests/typecheck and Expo config/typecheck on commit `f16df31`. |
| Public staging catalog | PASS in CI / LIVE BRANCH DEPLOYMENT PENDING | The approved seed and catalog invariants are covered by code/tests, but the stable Vercel alias still serves an older `main` deployment. A deployment built from `codex/staging-native-final` must pass smoke before this is live proof. |
| Public business/settings/looks reads | PASS in CI / LIVE BRANCH DEPLOYMENT PENDING | The route contract is covered in the branch, but the current alias is not the final branch deployment. |
| Staff authorization boundary | PASS in CI | Guest `GET /api/v1/products` and guest `GET /api/v1/orders` return HTTP 401 in the protected-route tests. |
| Reserve-order logic | PASS in CI | Public `POST /api/v1/orders` has success, customer-linking, duplicate-tap, and unpriced-item rejection tests. A live POST receipt is still required before calling the HTTP path fully verified. |
| Durable staging database | BLOCKED — MIGRATION REQUIRED | Vercel health now reports `configuredStoreMode: postgres`, proving `DATABASE_URL` is present, but the schema has not been migrated and row-count/restore evidence has not passed. |
| Database migration/seed/restore | READY TO RUN | Manual workflow [.github/workflows/staging-db-verify.yml](../.github/workflows/staging-db-verify.yml) requires `STAGING_DATABASE_URL`, explicit `YES`, and an optional separate `STAGING_RESTORE_DATABASE_URL`. It has not been run. |
| Android development build | PASS — DEVICE EVIDENCE PENDING | Internal EAS APK [build `af6391ed`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) exists. Install and checklist evidence are still required. |
| iOS development build | BLOCKED — APPLE SIGNING | No IPA/development client exists yet. Apple Developer signing access is still required; the EAS workflow is present on the staging branch and contains no store-submit step. |
| Physical-device evidence | NOT RUN | Android, iPhone, iPad, and Mac browser evidence has not been recorded yet. |
| Dana’s final catalog/policies/photos | BLOCKED | Ten products remain unpriced; photos, return/shipping/hold wording, privacy/support URLs, and holiday hours still require Dana. |
| Live payments | INTENTIONALLY OFF | Stripe/Square/Clover remain `not_connected`; cards must stay disabled until Dana authorizes a separate test-mode matrix. |

## Pilot definition

The internal pilot is limited to:

- one isolated staging database;
- synthetic/test staff and customer accounts;
- cash and check workflows;
- the approved seed catalog;
- receipt, refund, void, closeout, inventory-ledger, customer-consent, and reserve-order tests;
- cards visibly disabled or truthful as `not_connected`;
- no Dana production records, production database, live payment account, or store submission.

## Required sequence

1. Dana or the account owner creates a dedicated staging Postgres database and a separate restore database.
2. Add GitHub Actions secrets `STAGING_DATABASE_URL` and, for restore evidence, `STAGING_RESTORE_DATABASE_URL`. Do not paste them into chat.
3. Run **La Posta staging database verification** with `confirm_staging_write=YES`; choose backup/restore only when the restore database is separate and disposable.
4. Configure the Vercel staging project’s `DATABASE_URL` to the same dedicated staging database. Never use the production database.
5. Re-run the staging API health and smoke checks. Health must report `configuredStoreMode: postgres`.
6. Add `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL` to GitHub Actions secrets, then run Android and iOS from **La Posta EAS development build** on `codex/staging-native-final`. This workflow is manual, staging-only, and contains no submit step.
7. Install the development clients on one Android device and Dana’s iPhone. Complete [the device checklist](device-test-checklist.md), including restart, duplicate-tap, offline cash/check, permission, consent, reserve, refund, void, and closeout evidence.
8. Re-run the manual staging smoke workflow and attach the run URL, EAS build IDs, screenshots, receipt IDs, and backup/restore output to the PR.
9. Dana reviews the evidence, confirms the pilot scope, and records approval. Only then is the environment ready for an internal pilot.

## No-go conditions

Keep the pilot closed if any of these are true:

- health reports `memory`;
- a test write can reach production;
- an unpriced item can be sold;
- stock changes bypass the signed ledger;
- a duplicate tap creates two sales or two orders;
- a check or manually recorded card is displayed as paid;
- a refund/void/closeout result is not reproducible;
- a native build is not visibly staging-labeled;
- a device test depends on a real customer, real PIN, real card, or Dana’s production account;
- Dana has not approved the final policies and pilot scope.

This document does not authorize public launch, payment activation, App Store submission, or Google Play submission.


## Evidence update — December 7, 2026

This section supersedes earlier status rows where they differ.

- **Android development build:** an internal EAS APK is complete: [build af6391ed-2f67-4a1f-8446-e76d6720a253](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253). This proves the build artifact exists; physical install and checklist evidence are still pending.
- **iOS development build:** still blocked on Apple Developer signing credentials. No IPA or iPhone/iPad device evidence is claimed.
- **Neon/Postgres:** Vercel health now reports `configuredStoreMode: postgres`, proving the integration-managed `DATABASE_URL` is present. The schema migration and row-count verification have not passed yet, so durable storage is not approved.
- **Live schema probe:** [staging preview health](https://la-posta-boutique-staging-jn4sey7qt.vercel.app/api/v1/health) returned HTTP 200 with `storeStatus: schema_missing`, `schemaReady: false`, `durableStoreReady: false`, and `missingTableCount: 22`. This is the exact migration gate, not an API-route failure.
- **Apple-first operating surface:** iPhone and iPad use the native Expo client; Mac uses the responsive browser/business surface until a separate macOS target is deliberately scoped. Android must retain the same register, catalog, customer, reservation, consent, and audit capabilities.
- **Store submissions:** none. Production writes: none.
