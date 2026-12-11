# Launch Readiness

## Authority and current decision — December 10, 2026

This document is the single current source of truth for launch status and the API test count. README files, the changelog, the release checklist, and dated evidence snapshots summarize or link here. The older Dec. 3 NO-GO report and the Dec. 7 test snapshot remain historical evidence; they do not override this document.

**Decision: NO-GO for public release.** The staging backend is operational and durable, but the app is not release-ready until the device, business-data, pilot, and approval gates below are closed. The current scope is a guarded internal staging/pilot path only. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

### Authoritative automated count

- **37 API tests passed, 0 failed** in [CI run 48710867704](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867704), from the `npm test` command.
- The same run passed API typecheck, staging-isolation, health-route, payment-route, and public-storefront guards, plus the mobile validation job.
- **Use 37/37 as the current count.** The 23 in older README text, 29/29 in the Dec. 7 changelog entry, and 36 in older API/device notes are historical or stale references and are not current totals.

## Verified staging state

- Branch: `codex/staging-native-final`
- Canonical API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app)
- [Staging smoke run 48710867806](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867806) passed.
- Read-only runtime recheck: health and catalog returned 200; protected products and payment-connection routes returned 401 without staff authentication.
- Live health reports `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, `durableStoreReady: true`, and `missingTableCount: 0`.
- Approved staging catalog remains 11 products and 81 units. Only the Turquoise Belt is priced at $98.90; ten product prices are still intentionally blank.
- Latest backup/restore verification passed in [run 48710867855](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867855) with [artifact 16485726227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16485726227). The dated [staging test evidence record](staging-test-evidence-2026-12-10.md) records the pass and the separate owner-secret gate for live synthetic writes.

## Release blockers, in the order they should be closed

1. **Mobile source gate:** keep `npm run validate` green in CI. This runs the Expo config check, web export, and TypeScript typecheck.
2. **Native build gate:** use the repeatable EAS development workflow. Android development build [23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c) is complete; iOS Simulator build [fc4af5be-e72c-4569-a6a0-7a0efd0e87cd](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/fc4af5be-e72c-4569-a6a0-7a0efd0e87cd) is complete; [EAS workflow 48706655642](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48706655642) and [evidence artifact 16483573564](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16483573564) passed. A repeat Android attempt [workflow 48490170415](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170415) passed source, signing, upload, and fingerprint steps but Expo refused to queue it because the Free-plan Android build quota is exhausted; the existing artifact remains valid. A new Android EAS build requires the quota reset on Jan. 1, 2027 or an approved Expo plan/credits.
3. **Device-testing milestone:** install and test the Android APK on a real device, obtain Apple signing for a physical iPhone/iPad build, and complete the Mac browser pass. A green CI job, simulator build, or hosted-emulator compile is not physical-device proof. Use [docs/device-test-checklist.md](device-test-checklist.md).
4. **Staging evidence milestone:** run the guarded synthetic cash/check, refund, void, closeout, duplicate-tap, and photo-persistence workflows with explicit `YES`; retain sanitized artifacts. These workflows must remain staging-only and are not authorized by this document alone.
5. **Dana business-data and pilot milestone:** Dana supplies and approves the ten missing prices, real product photos, policies, launch answers, staff/PIN setup, and the cash/check pilot. No business data is invented to make a checklist green.
6. **Public payment milestone:** P0 is intentionally cash/check-first. Stripe, Square, and Clover are disconnected and report `not_connected`; no provider credential or live card payment is approved in P0. A public card-payment launch requires separate Dana/provider test-mode authorization, a complete Stripe test matrix, and explicit release approval.
7. **Store/release milestone:** confirm the bundle/package identity, approved icon/splash, privacy/support metadata, Apple signing, Google Play/Apple account readiness, and final release approval. Submission remains outside this workstream.

## What is implemented versus approved

The API and mobile code support payment-ready architecture and truthful payment states, but payment-ready is not the same as a connected processor. Cash sales may succeed, checks remain pending and require a check number, and manually recorded card-terminal tenders never become succeeded. The P0 contract deliberately keeps provider connections disconnected until a separate test and approval gate is completed.

Product prices, real photos, policies, and launch answers are Dana-owned business inputs. They are blockers for a usable pilot/storefront, not values the engineering team may fabricate. The app must continue to show unpriced products honestly and refuse sales or reservations at invented prices.

## Safety boundary

- Staging only; do not write production.
- Synthetic data and approved seed only; do not enter Dana's production PIN or real card data.
- Do not expose secrets in chat, source, logs, or artifacts.
- Do not submit to Apple App Store or Google Play.
- Do not treat illustrative design previews as device evidence.

**Release-ready means all source/build/device/staging-evidence/Dana gates above are complete. Public card-payment release adds the separately authorized provider matrix and final release approval.**
