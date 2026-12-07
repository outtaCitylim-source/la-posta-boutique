# Release Checklist (P0)
- [ ] Dana prices + stock + photos loaded and triple-checked
- [ ] Return/hold/shipping policies approved in plain words
- [ ] Staff invites issued; permission tests pass
- [ ] Cash + check sale, receipt, refund, void, closeout tested
- [ ] Stripe test mode matrix passes (then $1 live + refund)
- [ ] Physical iPhone + physical Android tests pass (see launch-readiness)
- [ ] Export/restore tested; SOP refreshed; Dana rings sale unaided
- [ ] Dana final launch approval recorded
Store: bundle ID, package name, privacy details, support/privacy URLs,
screenshots, icons, age rating, release notes — owner accounts required.


## Current gate status (Dec 7, 2026)

- CI and Expo configuration are green on `codex/staging-native-final`.
- Android development APK exists; physical Android, iPhone, iPad, and Mac browser evidence is still pending.
- iOS development build awaits Apple Developer signing access.
- Neon is linked and health reports Postgres mode; schema migration, seed counts, and backup/restore evidence are still pending.
- The stable Vercel alias is not yet proof of the final branch because the latest branch deployment is blocked by quota.
- This checklist authorizes no production write, App Store submission, or Google Play submission.
