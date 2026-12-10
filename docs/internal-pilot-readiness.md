# La Posta Internal Pilot Readiness

**As of:** December 10, 2026  
**Environment:** staging only  
**Release posture:** internal pilot is not yet approved; public launch and store submission remain out of scope.

**Authority:** [docs/launch-readiness.md](launch-readiness.md) is the current status and test-count source. This matrix preserves older workflow links as historical evidence where they are not replaced below.

A green code build is not the same thing as a safe pilot. The pilot requires durable staging data, current native artifacts, physical-device evidence, and Dana’s approval of the operating rules.

## Evidence matrix

| Gate | Status | Evidence or blocker |
|---|---|---|
| API contract and backend typecheck | PASS | [CI run 48488842689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488842689) passed API tests, Expo config/typecheck, and native TypeScript validation. |
| Native schema-aware status | PASS | The client distinguishes live, seed fallback, schema missing, and unavailable states. |
| Offline cash/check queue | IMPLEMENTED — DEVICE EVIDENCE PENDING | SecureStore queue preserves the sale idempotency key, retries on app foreground, and shows pending count. Card/processor tenders are never queued. |
| Public staging catalog | PASS | [Smoke run 48488842749](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488842749) verified 11 products, 81 units, one priced belt, business/settings/looks, and protected-route behavior. |
| Staff authorization boundary | CI PASS | Guest protected reads remain unauthorized in the API tests. |
| Reserve-order logic | CI PASS / MANUAL LIVE RECEIPT WORKFLOW READY | Duplicate-tap and unpriced-item rejection are covered; the guarded staging workflow is ready, but its live receipt artifact is still required. |
| Durable staging database | PASS — FINAL LIVE HEALTH | Canonical final-branch health reports Postgres schema ready, durable store ready, zero missing tables. |
| Database migration/seed/restore | PASS — MIGRATION, SEED, INVARIANTS, BACKUP/RESTORE | [Run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864) passed schema/seed/invariants; [backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) restored the Neon dump to ephemeral PostgreSQL 17 and retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
| Android emulator smoke | FAIL — HOSTED RUNNER EVIDENCE UNAVAILABLE | [Workflow 48419003387](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48419003387) and API 34 retry [48422693239](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48422693239) never exposed `emulator-5554`; API 30 alternate [48426589685](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48426589685) hit Maven HTTP 429 before emulator launch. Physical-device evidence remains separate. |
| Android development build | PASS — EAS INTERNAL APK | [EAS run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065) and [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314) contain the FINISHED Expo build [23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c); package `com.laposta.boutique`, staging profile, no store submission. |
| iOS development build | PASS — SIMULATOR; PHYSICAL DEVICE PENDING | [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190) completed successfully for iOS Simulator; physical iPhone/iPad signing and evidence remain open.
| Physical-device evidence | NOT RUN | Android, iPhone, iPad, and Mac browser evidence is not recorded. |
| Product photo storage | IMPLEMENTED — DEVICE/LIVE EVIDENCE PENDING | Camera capture, bounded upload, Postgres `media_assets` persistence, catalog reload, and removal are implemented and covered by API tests. |
| Dana’s operating data | BLOCKED | Ten products remain unpriced; photos, policy wording, privacy/support URLs, and holiday hours require Dana. |
| Live payments | INTENTIONALLY OFF | Stripe/Square/Clover remain `not_connected`; cards stay disabled until a separate test-mode matrix is authorized. |

## Runtime schema bootstrap and durable sessions

**PASS — CI 48488842689.** The canonical branch schema is embedded and packaged for the Vercel runtime; an empty staging database bootstraps once, a concurrent duplicate-table race is the only tolerated bootstrap error, and staff bearer sessions persist as SHA-256 hashes in Postgres. The 37-test API gate and staging smoke are green.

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
4. Retain the verified restore report showing 11 products, 81 inventory units, one priced belt, and the required tables.
5. Keep the pilot closed until current native artifacts and physical-device evidence are recorded.
6. Require live health to report `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
7. The current final-branch Vercel deployment and smoke are green; keep the canonical staging alias on the verified final branch after any runtime change.
8. `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app` are present and accepted by Actions. Current Android evidence is [EAS run 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314), and [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c); the APK is staging-only and no submit step exists. iOS Simulator build [bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10) is complete. The physical-device EAS attempt [48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) remains blocked at Apple signing credential setup.
9. Install current builds on physical Android, iPhone, and iPad; test Mac browser separately. Attach screenshots, receipt IDs, build IDs, and timestamps.
10. Complete the product-photo storage path and record a real upload/reload/delete evidence trail.
11. Dana reviews the evidence and approves the pilot scope. Only then is the environment ready for internal pilot use.

## Automated staging receipt evidence

The repository now contains a manual-only workflow at [`.github/workflows/staging-write-evidence.yml`](../.github/workflows/staging-write-evidence.yml) and the verifier [`scripts/verify-staging-writes.mjs`](../scripts/verify-staging-writes.mjs). Before running it, add `STAGING_OWNER_ID` and `STAGING_OWNER_PIN` as GitHub Actions secrets for the approved staging owner place. The PIN is never written to the repository, logs, or evidence.

Run **Actions → Staging write evidence → Run workflow** on `codex/staging-native-final`, enter `YES`, and retain the sanitized artifact. The workflow logs into staging, creates one synthetic cash sale and one synthetic check sale, verifies the cash total/change, duplicate `clientRef`, pending check state, void responses, stock restoration, and closeout, then logs out. It is hard-guarded to `https://la-posta-boutique-staging.vercel.app` and never targets production. This gate remains open until that workflow has completed successfully and the artifact is linked here.

## Live photo persistence evidence

The repository now also contains a manual-only workflow at [`.github/workflows/staging-photo-evidence.yml`](../.github/workflows/staging-photo-evidence.yml) and [`scripts/verify-staging-photo.mjs`](../scripts/verify-staging-photo.mjs). With the same staging owner secrets and an explicit `YES`, it saves the current Turquoise Belt photo state, writes a synthetic bounded JPEG data URI, verifies catalog reload, restores the original value exactly, and uploads sanitized evidence. This proves the live Postgres path without leaving synthetic media behind. The gate remains open until a successful run is retained; physical camera capture and device reload evidence are still separate requirements.

## No-go conditions

Keep the pilot closed if health reports memory or schema missing, a write can reach production, an unpriced item can be sold, stock bypasses the signed ledger, a duplicate tap creates two records, a check or manually recorded card is shown as paid, a refund/void/closeout is not reproducible, a build is not staging-labeled, or Dana has not approved the final policies and scope.

This document authorizes no public launch, payment activation, App Store submission, or Google Play submission.
