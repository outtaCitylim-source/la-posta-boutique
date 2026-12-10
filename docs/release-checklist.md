# Release Checklist — authoritative gates (Dec. 10, 2026)

Current decision: **CONDITIONAL-GO for the internal cash/check pilot;
NO-GO for public launch.** See `docs/launch-readiness.md` for the evidence and
test-count authority.

## P0 / internal pilot gates — current scope

- [x] Canonical staging API is live on Neon Postgres with schema ready.
- [x] Catalog seed is 11 products / 81 units; only the Turquoise Belt is priced.
- [x] GitHub Actions secret names are present (values not opened).
- [ ] Record the final staging database verification conclusion and evidence.
- [ ] Dana claims her owner PIN herself.
- [ ] Dana supplies the 10 missing prices and approves stock counts.
- [ ] Dana supplies or approves real product photos.
- [ ] Dana completes Launch Answers and approves return/hold/shipping policies
      in plain words.
- [ ] Staff invites are issued and permission behavior is verified in staging.
- [ ] Cash and check sale, receipt, refund, void, and closeout pass in the
      pilot environment. Check remains pending; card-recorded is never paid.
- [ ] Export/restore evidence is recorded for the current staging database.
- [ ] Dana rings the pilot sale unaided and records pilot acceptance.
- [ ] Operating SOP is refreshed from pilot evidence.

## Device gates — required before release-ready

- [x] Android EAS development builds have been produced on Expo SDK 52.
- [ ] Signed physical-device iOS development build exists. Blocked on Apple
      Developer account, Apple ID sign-in, and provisioning.
- [ ] Physical iPhone and iPad tests pass.
- [ ] Physical Android tests pass.
- [ ] Mac-browser business-side checks pass.
- [ ] Device model, OS, build, date, tester, screenshots, and receipt IDs are
      recorded in `docs/device-test-checklist.md`.

## Future payment gate — conditional, not P0

Payment integrations are disconnected in P0 and `/payments/connections`
truthfully reports Stripe/Square/Clover as `not_connected`.

- [ ] Dana completes Stripe signup herself in the shop's name.
- [ ] Dana explicitly approves Stripe test-mode work.
- [ ] Stripe test-mode matrix passes, including decline, refund, webhook delay,
      and reader restart cases if a reader is in scope.
- [ ] A small live transaction and refund are separately approved and recorded.

Do not treat missing payment credentials as a blocker for the internal
cash/check pilot. They are a blocker for public card-payment launch.

## Public launch gates — later

- [ ] Dana gives recorded public-launch approval.
- [ ] Bundle ID/package identity is confirmed.
- [ ] Store accounts, privacy details, support/privacy URLs, screenshots, icons,
      age rating, and release notes are complete.
- [ ] Production promotion is explicitly authorized.
- [ ] App Store / Google Play submission is explicitly authorized.

Until every applicable gate above passes: no production writes, no live
payment activation, and no store submission.
