# La Posta Device-Test Checklist (updated Dec. 10, 2026)

**Status: Android development builds exist; NO physical-device test evidence
has been recorded yet.** Bundle export, CI, and simulator results never count
for camera, secure storage, push, payments, or physical-device readiness.

## 0. Build state and blockers (checked Dec. 10, 2026)
- Expo SDK 52. Android EAS development builds have been produced, including
  `af6391ed-2f67-4a1f-8446-e76d6720a253` and canonical-API build
  `d39668e0-2ec1-45fd-8345-fa8e0de98d91` for `com.laposta.boutique`.
- A signed physical-device iOS development build remains blocked on the Apple
  Developer account ($99/year), Apple ID sign-in, and provisioning.
- Internal Android development builds can be installed without Google Play;
  store submission remains unauthorized.
- Bundle ID/package `com.laposta.boutique` still requires owner confirmation
  before any future store upload.
- Canonical staging health is Postgres/schema ready with 11 products / 81
  units and only the Turquoise Belt priced.

## 1. Install & update (Apple first: iPhone + iPad + Mac browser, then Android)
- [ ] Dev build installs clean; app name/icon correct; opens to Login
- [ ] Update over previous build keeps login + local queue
- [ ] Uninstall/reinstall: no stale session; PIN required again

## 2. Auth & session
- [ ] Claim Test Owner place with PIN on device; wrong PIN refused with plain words
- [ ] Login persists across app restart; token stored in secure storage (Keychain/Keystore), not plain prefs
- [ ] Staff role: refund/void/settings/delete/connect refused on device with same messages as web
- [ ] Deactivated staff place is signed out everywhere

## 3. Catalog & stock
- [ ] 11 products / 81 units match staging manifest; belt $98.90 only priced
- [ ] Camera: take product photo → uploads → shows in Shop + Register
- [ ] Stock adjustment (damage −1) writes signed ledger line; counts match web staging

## 4. Register (cash/check pilot scope)
- [ ] Cash sale belt: $107.06 total, $2.94 change on $110, receipt LP-xxxx
- [ ] Duplicate tap / double-submit rings once (clientRef dedupe)
- [ ] Check sale with number → pending, never "paid"
- [ ] Refund + void (owner) restore stock; closeout reconciles to counted cash
- [ ] Restart app mid-sale: no duplicate, no lost sale
- [ ] Airplane mode: cash/check queue locally with visible "waiting to send"; card attempt refused with plain words; reconnect syncs once, conflicts shown not hidden

## 5. Customer flows
- [ ] Signup phone-only (5%) and phone+email (10%); consent yes/no stored; reward found by phone at register
- [ ] Reserve order → appears in Orders → status flow → pickup

## 6. Payments (future gate only)
Payment integrations are disconnected in P0. Do not run this section until
Dana completes Stripe signup herself and explicitly approves test-mode work.
- [ ] Terminal pairing, tap, chip, decline, refund, reader restart mid-sale, webhook delay
- [ ] Recorded vs succeeded wording correct on every screen

## 7. Dana usability pass (with Dana, her taps)
- [ ] Two-tap rule: every screen reaches the next clear action in ≤2 taps
- [ ] Big buttons / readable type at arm's length; plain words everywhere
- [ ] She completes the 10-step pilot run sheet on the phone unaided

## 8. Record
For each box: device model + OS version, build ID/number, date, tester, pass/fail, screenshot or receipt ID. File with goal files before any store submission. **The app is not release-ready until §§1–5 + 7 pass on physical devices and Dana approves. No store submission without separate explicit authorization.**
