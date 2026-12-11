# Launch Readiness — authoritative status (Dec. 10, 2026)

## Decision

- **CONDITIONAL-GO:** internal cash/check pilot only, after Dana completes her
  owner inputs and the device/pilot gates below.
- **NO-GO:** public launch, live card payments, App Store submission, Google
  Play submission, and production writes.

This document is the current launch-status authority for the `main` branch. It
supersedes the Dec. 3, 2026 NO-GO report as a status source. That Dec. 3 audit
is historical context only; it is not present in this repository and must not
be cited as the current readiness record. The Dec. 7 staging/Postgres setup
and the Dec. 10 checks below are later evidence.

## Verified staging state

- Canonical staging API: https://la-posta-boutique-staging.vercel.app
- Health verified Dec. 10, 2026: Postgres mode, store ready, schema ready,
  durable store ready, zero missing tables.
- Catalog: 11 products / 81 units. Turquoise Belt is the only priced item at
  $98.90; the other 10 products remain unpriced until Dana names their prices.
- Tax is 8.25%. Payment connections remain `not_connected` in P0.
- All four GitHub Actions secret names were verified present on Dec. 10, 2026
  (names/times only; values were not opened):
  `STAGING_DATABASE_URL`, `STAGING_WRITE_CONFIRMATION`, `EXPO_TOKEN`, and
  `EXPO_PUBLIC_API_BASE_URL`.
- Staging database verification run #7 started Dec. 10, 2026 via
  `staging-verification.yml` on `codex/staging-native-final`:
  https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48484730927
  This document does not claim its final conclusion.

## Authoritative test counts for `main`

- `npm test` — **29 API tests** using Node's test runner.
- `bun test` — **37 tests across 3 files** in aggregate: the same 29 API tests
  plus 8 server logic tests. The 37 count is not a second API-only suite.
- Root `npm run typecheck` and `apps/mobile` `npm run typecheck` pass.
- Mobile bundle validation passes with Expo export for iOS and Android. This
  proves the JavaScript bundles build; it is not physical-device evidence.

The separate `codex/staging-native-final` branch contains newer, unmerged
work and reports a larger API suite. Do not mix its counts or build evidence
into `main` status until that work is reviewed and merged.

## Mobile build state

- Expo SDK 52. Android EAS development builds have been produced, including
  `af6391ed-2f67-4a1f-8446-e76d6720a253` and the later canonical-API build
  `d39668e0-2ec1-45fd-8345-fa8e0de98d91` for package
  `com.laposta.boutique`.
- These are internal development builds, not store builds. No App Store or
  Google Play submission has been made.
- A signed physical-device iOS development build remains blocked on the Apple
  Developer account ($99/year), Apple ID sign-in, and provisioning.
- Physical Android, iPhone, iPad, and Mac-browser evidence remains open. The
  app is not release-ready until the device-testing milestone in
  `docs/device-test-checklist.md` passes.

## Remaining gates

### Dana-owned pilot inputs

- [ ] Dana claims her owner PIN herself; nobody else sees, stores, or enters it.
- [ ] Dana supplies the 10 missing prices and approves stock counts.
- [ ] Dana supplies or approves the real product photos.
- [ ] Dana completes the Launch Answers, including policies and support/privacy
      URLs.
- [ ] Dana runs the unaided cash/check/refund/void/closeout/reconcile pilot and
      records acceptance.

### Engineering and device gates

- [ ] Record the final staging database verification conclusion and evidence.
- [ ] Pass the physical-device checklist Apple-first, then Android.
- [ ] Confirm bundle ID/package identity before any future store work.
- [ ] Refresh the operating SOP from the pilot evidence.

### Future payment gate — not implemented in P0

Stripe/Square/Clover remain disconnected. Card-terminal activity is
`recorded`, never paid. Stripe testing may begin only after Dana completes
Stripe signup herself and explicitly approves test-mode work. The future gate
is: test-mode matrix, decline/refund/webhook cases, then a separately approved
small live transaction and refund. Missing payment credentials do not block
the internal cash/check pilot, but they do block public card-payment launch.

## Hard limits

- No production writes.
- No live payment connection or charge.
- No App Store or Google Play submission.
- No invented prices, photos, policies, customers, or launch approval.

## Integrated PR #5 evidence

The conflict-resolved integration branch retains the newer staging handoff evidence from PR #5 without changing the launch decision above: the reported CI baseline was 37/37 API tests with source guards and mobile validation green, the canonical staging smoke was green, and Android EAS/iOS Simulator packaging evidence was recorded. Those results remain source, staging, or simulator evidence; they do not close the physical-device, Dana approval, or public-launch gates.
