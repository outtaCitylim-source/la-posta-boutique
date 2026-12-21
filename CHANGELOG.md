# Changelog

## 0.1.14-ios-workflow-active-branch — 2026-12-21

- Pointed the dedicated iOS device workflow at `codex/staging-native-rebased`, so the physical iPhone/iPad path cannot silently build the untouched branch.
- Updated the iOS handoff and release documents to use the iOS-only workflow. The generic multi-platform EAS workflow and quota-blocked Android EAS workflows remain unchanged.
- Added CI coverage for branch alignment on the dedicated iOS and read-only staging smoke workflow.


## 0.1.13-staging-api-connected-native-proof — 2026-12-21

- Promoted [CI run 50776902783](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50776902783) to the current source authority: 52/52 API tests, typecheck, Expo config, web export, mobile validation, staging guards, and visual-parity checks passed.
- Recorded hosted Android [run 50774942692](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692) / [job 156690175298](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50774942692/job/156690175298) as the current native proof. The release bundle contains the canonical staging host, the exact APK installed successfully, and the emulator UI reported `STAGING · Development build · API connected`.
- Retained the release APK as [artifact 17425424066](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17425424066) with SHA-256 `4aa201c7520648ea49af92d49f93b41f6122e9407037d11977e7814f599b38e9`; retained sanitized emulator evidence is [artifact 17427886339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17427886339).
- The active candidate is `codex/staging-native-rebased` at [79fe75a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/79fe75aacaa20a484cdb5323da224764a59c4e8d); the original branch, production, real payment data, App Store submission, and Google Play submission remain untouched.
- Public release remains NO-GO until physical-device evidence, guarded staging writes/photo evidence, Dana's business-data/pilot approval, payment authorization, and final release approval are complete.


## 0.1.12-staging-android-evidence — 2026-12-21
- Reconciled the current source authority to [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867), with 52/52 API tests, typecheck, Expo config, web export, mobile validation, staging guards, and visual-parity checks passing.
- Recorded hosted Android staging [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208) as PASS. It built and installed the exact release APK, resumed `com.laposta.boutique/.MainActivity`, and found the La Posta hero, Western-style eyebrow, stats, reservation card, and staff sign-in in the UI hierarchy.
- Retained APK [artifact 17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629) and sanitized emulator evidence [artifact 17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092).
- Public release remains NO-GO: physical-device evidence, guarded staging writes/photo evidence, Dana’s pilot, payment authorization, and final release approval remain open. Production and both stores remain untouched.


## 0.1.11-staging-device-evidence — 2026-12-21
- Recorded the active staging verification branch `codex/staging-native-rebased` at [c7f4af3](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c7f4af3502655a6b85dae8b69f84b02eac7db131).
- CI [run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) passed the 52-test API suite, typecheck, mobile validation, and the native/web visual-parity guard.
- Hosted Android [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208) passed strict La Posta UI inspection. The release APK and sanitized emulator evidence are retained as artifacts 17421483629 and 17424645092.
- Public release remains NO-GO: physical-device evidence, guarded staging writes/photo evidence, Dana's pilot, payment authorization, and release approval remain open. Production and both stores remain untouched.


## 0.1.10-atomic-reservations-and-native-review-fixes — 2026-12-15
- Made public and staff reservations atomic with their stock holds, with a concurrency regression test proving that simultaneous requests cannot oversell the same inventory.
- Fixed the EAS pre-install wrapper newline, storefront rendering for supported captured-photo data URIs, numeric product IDs in public reservations, and responsive catalog remounting when the column count changes.
- Validation: [CI run 49485680615](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49485680615) passed **43/43 API tests**, 0 failures, typecheck, route/isolation guards, Expo config, web export, and mobile validation; [staging smoke run 49485680621](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49485680621) passed Postgres health/schema, 11 products, 81 units, public reads, and protected admin routes.


## 0.1.9-mobile-offline-queue-hardening — 2026-12-15

- Moved offline cash/check retry ownership to the app-level provider so a queued sale can retry after staff returns to the app on any screen, not only while Register is mounted.
- Serialized concurrent queue sync runs, preserved the clientRef on every retry, treated an already-accepted 409 as safe idempotent completion, and left status-0 network failures queued for the next reconnect.
- Validation for the code change passed in [CI run 49484273436](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49484273436) with 42/42 API tests, typecheck, route guards, Expo config, web export, and mobile validation; [staging smoke run 49484273614](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49484273614) passed.

## 0.1.8-live-inventory-migration-evidence — 2026-12-15

- Applied `db/migrations/20261215_inventory_sync.sql` to the isolated staging database through protected workflow [49478899697](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899697); the approved seed was preserved and the live schema now verifies two inventory reference columns and two reference indexes.
- Re-ran backup/restore after the schema change: [run 49478620531](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478620531), successful attempt 2, retained [artifact 16851320339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16851320339); source and restored databases both passed the schema and seed invariants.
- Current authority is [CI run 49478899791](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899791) and [staging smoke run 49478899735](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899735), with 42/42 API tests passed and mobile source validation green.
- Public release remains NO-GO: guarded synthetic write/photo evidence, physical-device evidence, Dana's business-data/pilot approval, payment authorization, and store/release gates remain open.

## 0.1.7-inventory-synchronization-and-atomic-register — 2026-12-15

- Fixed the durable Postgres inventory path so refSaleId and refOrderId are written and returned instead of being dropped.
- Added the idempotent db/migrations/20261215_inventory_sync.sql migration and documented the exact staging-only migration and verification sequence in docs/inventory-synchronization.md.
- Made register sale creation plus sale movements, and full refund/void settlement plus restore movements, commit through one Postgres transaction with variant locking against oversell.
- Added a movement-reference regression test. The new authoritative source run CI 49476637851 passed 42/42 API tests, typecheck, route/isolation guards, Expo config, web export, and mobile validation; staging smoke run 49476637876 passed.
- Public release remains NO-GO: no production writes, real payment data, App Store submission, or Google Play submission.

## 0.1.6-staging-evidence-and-auth-normalization — 2026-12-15

- Normalized the Expo staff claim/login responses to the mobile `active`/session model instead of exposing the API's `isActive` field directly.
- Extended the guarded staging evidence verifier to cover a synthetic full refund in addition to cash/check sale math, duplicate-tap idempotency, void cleanup, stock restoration, and closeout.
- Upgraded the manual-only staging evidence workflow to include synthetic photo persist/reload/restore evidence, serialized runs, explicit `YES` authorization, and sanitized evidence manifests.
- Recorded the current verification baseline: [CI run 49474801192](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49474801192) and [staging smoke run 49474801237](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49474801237) both passed; the source suite remains 41/41 with 0 failures.
- Public release remains NO-GO: no production writes, real payment data, App Store submission, or Google Play submission.


## 0.1.5-mobile-contract-hardening — 2026-12-15

- Corrected the Expo client to unwrap the server's documented response envelopes for catalog, staff, products, sales, orders, people, books, dashboard, payments, and launch-readiness data.
- Added normalization for the server's staff/customer/launch-answer field names so Dana's People, Rewards, Money, Today, and Launch Answers screens use the same contract as the API.
- Separated the public storefront catalog from the authenticated staff catalog. Register and Products now load the full staff catalog, including hidden/draft items, without exposing those items to customers.
- Current validation is green: [CI run 49471973438](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49471973438) passed API tests, typechecks, EAS/staging guards, Expo config, web export, and mobile TypeScript validation; [staging smoke run 49471973353](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49471973353) passed.
- Public release remains NO-GO: no production writes, real payment data, App Store submission, or Google Play submission.

## 0.1.4-staging-hardening-refresh — 2026-12-14

- Promoted the canonical current status to [docs/launch-readiness.md](docs/launch-readiness.md).
- Made the current automated total **41/41 API tests passed, 0 failed** in [CI run 49469386835](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49469386835). Older 23, 29/29, and 37/37 snapshots remain historical.
- Reconciled the release and device checklists to [staging smoke run 49469386747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49469386747), the application hardening baseline 07f3434, and the durable Postgres health contract.
- Added [docs/ios-development-handoff.md](docs/ios-development-handoff.md) with the exact Apple Developer, device-registration, EAS credentials, physical iPhone/iPad build, install, and evidence sequence.
- Clarified that the prior iOS artifact is Simulator-only and the prior Android artifact is historical packaging evidence; the current-code Android rebuild is blocked by the Expo Free-plan quota until January 1, 2027.
- Updated the manual EAS workflow default to iOS so a physical-device preparation run does not accidentally request another Android build while that quota is exhausted.
- Kept all gates staging-only: no production writes, real payment data, App Store submission, or Google Play submission.

## 0.1.3-launch-doc-reconciliation — 2026-12-10

- Made docs/launch-readiness.md the single current authority for launch status and test count.
- Recorded the then-current CI result as 37/37 API tests passed, 0 failed in [CI run 48490691847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490691847); the canonical staging smoke was [run 48490691874](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490691874).
- Clarified that the Dec. 7 29/29 number and older README/API/device counts were historical snapshots, not the current total.
- Clarified the release gates: P0 is cash/check-first, provider connections remain not_connected, and Stripe testing requires separate Dana/provider test-mode authorization.
- Added repeatable Expo validate, Android staging-build, and iOS simulator-build commands; CI runs the same mobile validation command before release-readiness claims.

## 0.1.2-postgres-bootstrap — 2026-12-07

- In-runtime schema bootstrap: PostgresStore applies db/schema.sql on first init when the core tables are missing (api/_lib/schema.ts, generated by scripts/gen-schema-ts.mjs). Idempotent; 42P07 race tolerated; seed still runs only when the business row is absent.
- /api/v1/health now carries a public read-only db probe (products, units, belt price) proving the database is migrated — no PIN needed to verify.
- Neon la-posta-neon (Free) linked to la-posta-boutique-staging; DATABASE_URL set by the integration. Historical snapshot: API tests 29/29 (6 bootstrap tests at that time); superseded current total: 41/41 API tests in the Dec. 14 CI authority.

## 0.1.0-p0-scaffold — 2026-12-03

- Scaffold created from Dec. 3 ecosystem audit (approved). P0 scope only.
- Canonical schema with business_id, roles, consent, inventory ledger, payments.
- Approved seed: 11 products / 81 units; belt 9890c; 10 prices NULL (blocker).
- Expo mobile scaffold with placeholder bundle/package IDs (owner to confirm).
- No AI platform, SaaS layer, full accounting, or offline sync in this release.

## 0.1.1-spec-alignment — 2026-12-03

- Added categories + staff_invitations tables; added content/extracted.json (stable IDs, source, destination, conflicts).
- Added offline cash/check queue contract (design only) + tests. Historical snapshot: total 8 tests pass.
- Uploads verified: finish-plan PDF matches MD (80%/offline claims superseded by Manus reconciliation); readiness PDF renders the Dec. 3 NO-GO report.
