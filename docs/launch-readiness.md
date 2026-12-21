# Launch Readiness

## Latest code revalidation — December 21, 2026

The current application commit is [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f). The mobile API client now aborts a network request after 15 seconds, refreshes the public catalog when the app returns to the foreground, and the hosted emulator helper requires a live API-connected marker instead of accepting seed fallback.

- [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed 52/52 API tests, typecheck, Expo config, web export, staging guards, and visual parity.
- [Staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed with Postgres/schema/durable-store ready, 11 products, 81 units, and the $98.90 belt price.
- Android local development build: [run 50806235867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235867), [artifact 17439938037](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17439938037).
- Android release APK build: [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842), [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052). The strict hosted emulator inspection passed in [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982) with [evidence artifact 17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449): the UI hierarchy reported `STAGING · Development build · API connected`, 11 catalog pieces, and 81 units. This is hosted-emulator proof, not physical-device proof.

This remains staging-only. No production write, real payment, App Store submission, or Google Play submission occurred.

## Latest staging/native evidence — December 21, 2026

- **Active branch:** `codex/staging-native-rebased`. The validated application commit is [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f). The branch also contains the current release-document reconciliation; all work remains staging-only.
- **Application fix:** [8c1072b](https://github.com/outtaCitylim-source/la-posta-boutique/commit/8c1072b4eec978ca30aa8c4065f83fa5e1da2461) makes the native staging endpoint deterministic, adds read retries, and verifies the release bundle contains the canonical staging host. The later [79fe75a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/79fe75aacaa20a484cdb5323da224764a59c4e8d) workflow commit correctly leaves debug APKs free of a release-only bundle check.
- **Latest full source validation:** [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual-parity checks.
- **Canonical staging:** [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app) returned HTTP 200 from the Android build workflow with Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- **Latest hosted Android evidence:** [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842) / [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982) passed. The current release APK is [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052), and strict emulator evidence is [artifact 17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449). The final UI hierarchy reported `STAGING · Development build · API connected`, 11 catalog pieces, and 81 units. This is hosted-emulator proof, not physical-device proof.
- **Runtime result:** the emulator installed and launched `com.laposta.boutique/.MainActivity`; the UI hierarchy reported `STAGING · Development build · API connected`. This is hosted-emulator evidence, not physical-device evidence.
- The strict current-code run supersedes the earlier seed-preview inspection. Historical runs remain historical evidence, and this hosted emulator result still does not replace physical-device testing.

## Automated responsive visual evidence — December 21, 2026

- [Run 50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524) passed the public staging storefront capture at desktop, tablet, and phone viewports after verifying Postgres health, 11 products, and 81 units.
- [Artifact 17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057) contains the sanitized screenshots and manifest.
- This closes the automated browser visual check only. It does not close the physical Mac/Safari, iPhone, iPad, or Android review.

## Authority and current decision — December 21, 2026

This document is the single current source of truth for launch status and the automated API test count. README files, the changelog, the release checklist, and dated evidence snapshots summarize or link here. Older Dec. 3, Dec. 7, and Dec. 10 snapshots are historical evidence and do not override this document.

**Decision: NO-GO for public release.** The canonical staging backend is operational and durable, and the source checks are green. The app is not release-ready until the native-device, staging-write, business-data, pilot, payment-approval, and release-approval gates below are closed. The current scope is a guarded internal staging/pilot path only. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

## Authoritative automated count

- **52 API tests passed, 0 failed** in [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) from the active staging verification branch.
- The same run passed API typecheck, the EAS staging-config guard, staging-isolation, health-route, payment-route, public-storefront guards, Expo config validation, web export, and mobile TypeScript validation.
- **Use 52/52 as the current count.** The older 23 in README text, 29/29 in the Dec. 7 changelog entry, 37/37 in the Dec. 10 handoff, 42/42 in the Dec. 15 baseline, and 43/43 in the Dec. 20 baseline are historical or superseded.

- Current staging database verification run 50664237764 passed; backup/restore evidence is [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

## Verified staging state

- Branch: `codex/staging-native-rebased` (validated application commit [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f)); the current branch also contains the documentation reconciliation.
- Repository source baseline: latest application validation is [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) with 52/52 tests passing; the current branch also contains staging-only Android emulator hardening.
- Canonical API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app).
- [Staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed against the canonical alias.
- The latest push-triggered checks for this active branch are [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) and [staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770). The protected migration and backup/restore runs listed above remain the schema evidence.
- The protected [staging database verification run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) applied `db/schema.sql` plus `db/migrations/20261215_inventory_sync.sql` without reseeding or changing existing rows, then verified two inventory reference columns and two reference indexes.
- Health reports configuredStoreMode=postgres, schemaReady=true, durableStoreReady=true, missingTableCount=0, 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- Inventory synchronization changes and the repeatable additive migration are recorded in [docs/inventory-synchronization.md](inventory-synchronization.md).
- Public catalog, business, settings, and looks reads passed. Unauthenticated products and orders returned 401.
- The Expo client now unwraps documented API envelopes and normalizes staff/customer/launch-answer fields; Register and Products use the authenticated full catalog while the customer Shop remains public-only.
- Mobile offline cash/check retries now run from the app-level provider as well as the visible Register control, with serialized queue sync and idempotent 409 handling; device verification remains open.
- The latest retained backup/restore evidence is [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926). Source and restored databases both verified two inventory reference columns and two reference indexes. Re-run backup/restore after any later schema or seed change before pilot approval.
- Approved staging seed remains 11 products and 81 units. Only the Turquoise Belt is priced at $98.90; ten product prices remain intentionally blank.

## Release blockers, in order

1. **Mobile source gate:** keep the current CI run green with npm run validate. This is a source/config/export gate, not device evidence.
2. **Current-code native build gate: PASSED for hosted Android staging.** [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) validated the source and [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842) built the release APK and passed strict hosted Android UI inspection with API connected. Physical Android installation and physical iPhone/iPad development-build evidence remain open.
3. **Device-testing milestone:** Use the [physical-device handoff](physical-device-handoff-2026-12-20.md). install and test on Dana's iPhone/iPad, an Android device when a current APK is available, and the Mac browser. A green CI job, simulator build, hosted emulator compile, or design preview is not physical-device proof. Use [docs/device-test-checklist.md](device-test-checklist.md) and the exact [iOS development handoff](ios-development-handoff.md).
4. **Guarded staging evidence:** run the manual [guarded staging evidence workflow](../actions/workflows/staging-write-evidence.yml) with explicit `YES` and synthetic owner credentials. It exercises cash/check, receipt, duplicate-tap, concurrent reservation oversell protection, full refund, void cleanup, closeout, and synthetic photo persist/reload/restore, then retains sanitized artifacts. These workflows remain staging-only and are not authorized by this document alone.
5. **Dana business-data and pilot:** Dana supplies and approves the ten missing prices, real product photos, policies, launch answers, staff/PIN setup, and the cash/check pilot. No business data is invented to make a checklist green.
6. **Public payment:** P0 is cash/check-first. Stripe, Square, and Clover remain not_connected. No provider credential or live card payment is approved in P0. A public card-payment launch requires separate Dana/provider test-mode authorization, a complete Stripe test matrix, and explicit release approval.
7. **Store/release:** confirm the bundle/package identity, approved icon/splash, privacy/support metadata, Apple signing, Google Play/Apple account readiness, and final release approval. Submission remains outside this workstream.

## What is implemented versus approved

The API and mobile code support payment-ready architecture and truthful payment states, but payment-ready is not the same as a connected processor. Cash sales may succeed, checks remain pending and require a check number, and manually recorded card-terminal tenders never become succeeded. The P0 contract deliberately keeps provider connections disconnected until a separate test and approval gate is completed.

Product prices, real photos, policies, and launch answers are Dana-owned business inputs. They are blockers for a usable pilot/storefront, not values the engineering team may fabricate. The app must continue to show unpriced products honestly and refuse sales or reservations at invented prices.

## Safety boundary

- Staging only; do not write production.
- Synthetic data and approved seed only; do not enter Dana's production PIN or real card data.
- Do not expose secrets in chat, source, logs, or artifacts.
- Do not submit to Apple App Store or Google Play.
- Do not treat illustrative design previews as device evidence.
- Do not retry Android EAS while the account quota is exhausted.

**Release-ready means all source, current-code build, device, staging-evidence, Dana, payment-approval, and release gates above are complete. Public card-payment release adds the separately authorized provider matrix and final release approval.**
