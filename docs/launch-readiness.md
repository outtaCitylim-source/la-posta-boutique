# Launch Readiness

## Latest staging/native evidence — December 21, 2026

- **Current branch head:** `codex/staging-native-rebased` at [c7f4af3](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c7f4af3502655a6b85dae8b69f84b02eac7db131).
- **Latest full source validation:** [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and the visual-parity guard.
- **Latest hosted Android evidence:** [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208) / [job 156656031105](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208/job/156656031105) passed. The release APK is [artifact 17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629), SHA-256 `b7377ed23f223872b54faded61973a2ccd4451900f2b87e8ad24fb382a831882`; sanitized emulator evidence is [artifact 17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092).
- Run 50764442208 inspected the app source at parent [7c874e7](https://github.com/outtaCitylim-source/la-posta-boutique/commit/7c874e7f5acc90bb8948e67e3ae2bec6ad3beb56); c7f4af3 is documentation-only and leaves the mobile source unchanged.
This is the current evidence snapshot for the canonical staging branch. It supersedes the older December 20 “pending” wording below; older run links remain historical evidence.

- Active verification branch is `codex/staging-native-rebased` at [c7f4af3](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c7f4af3502655a6b85dae8b69f84b02eac7db131). The original `codex/staging-native-final` branch remains untouched. This branch contains staging-only mobile visual-parity and emulator hardening; production is untouched.
- Canonical staging remains live at [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). The last verified health response was HTTP 200 with Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- Latest source validation is [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867): **52/52 API tests passed**, with typecheck, Expo config, web export, visual-parity guard, and mobile validation green.
- Latest hosted Android evidence is [run 50764442208](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208) / [job 156656031105](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764442208/job/156656031105): the release APK built, installed, launched `com.laposta.boutique/.MainActivity`, and the strict UI hierarchy check found the La Posta screen and rejected Expo Dev Launcher/Android Launcher false positives. Evidence is retained in [artifact 17424645092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17424645092); the APK is [artifact 17421483629](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421483629) with SHA-256 `b7377ed23f223872b54faded61973a2ccd4451900f2b87e8ad24fb382a831882`.
- The hosted Android pass is emulator evidence, not physical-device evidence. iOS remains simulator-only until Apple Developer signing access, and the candidate branch is not merged into `main` or submitted to either store.

## Authority and current decision — December 21, 2026

This document is the single current source of truth for launch status and the automated API test count. README files, the changelog, the release checklist, and dated evidence snapshots summarize or link here. Older Dec. 3, Dec. 7, and Dec. 10 snapshots are historical evidence and do not override this document.

**Decision: NO-GO for public release.** The canonical staging backend is operational and durable, and the source checks are green. The app is not release-ready until the native-device, staging-write, business-data, pilot, payment-approval, and release-approval gates below are closed. The current scope is a guarded internal staging/pilot path only. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

## Authoritative automated count

- **52 API tests passed, 0 failed** in [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) from the active staging verification branch.
- The same run passed API typecheck, the EAS staging-config guard, staging-isolation, health-route, payment-route, public-storefront guards, Expo config validation, web export, and mobile TypeScript validation.
- **Use 52/52 as the current count.** The older 23 in README text, 29/29 in the Dec. 7 changelog entry, 37/37 in the Dec. 10 handoff, 42/42 in the Dec. 15 baseline, and 43/43 in the Dec. 20 baseline are historical or superseded.

- Current staging database verification run 50664237764 passed; backup/restore evidence is [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with artifact [17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

## Verified staging state

- Branch: codex/staging-native-rebased.
- Repository source baseline: latest application validation is [CI run 50764761867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50764761867) with 52/52 tests passing; the current branch also contains staging-only Android emulator hardening.
- Canonical API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app).
- [Staging smoke run 50724469389](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50724469389) passed against the canonical alias.
- Fresh push-triggered checks at this branch head also passed [CI run 1083](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808), [staging smoke run 839](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747), [database verification run 12](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764), and [backup/restore run 5](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861).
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
2. **Current-code native build gate: PASSED for hosted Android staging.** CI run 50764761867 validated the source and run 50764442208 built the current release APK and passed strict hosted Android UI inspection. Physical Android installation and physical iPhone/iPad development-build evidence remain open.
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
