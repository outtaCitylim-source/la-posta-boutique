# La Posta Device-Test Checklist (Dec 3, 2026)

**Status: checklist produced; NO device test has been run yet.** Nothing is verified on a physical device or simulator. Builds are blocked (see §0) — this checklist runs the moment dev builds exist. Simulator results never count for camera, secure storage, push, or payments.

## 0. Build blockers (checked Dec 3, 2026)
- This machine: Linux, Node 24 / npm 10 / Bun present; **no Java, no Android SDK, no EAS login** → local Android build impossible until JDK + Android SDK are installed; EAS cloud build impossible until an Expo account login exists (Dillon/Dana hands).
- **iOS build impossible on Linux** (needs macOS/Xcode or EAS cloud + Apple Developer account owned by Dana, $99/yr).
- Android also needs Dana's Google Play Console ($25) for store track; internal dev builds can side-load without it.
- Bundle ID `com.laposta.boutique` is a placeholder — Dana confirms before first store upload.

## 1. Install & update (each device: Dana's iPhone + one Android)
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

## 6. Payments (only after Stripe test matrix)
- [ ] Terminal pairing, tap, chip, decline, refund, reader restart mid-sale, webhook delay
- [ ] Recorded vs succeeded wording correct on every screen

## 7. Dana usability pass (with Dana, her taps)
- [ ] Two-tap rule: every screen reaches the next clear action in ≤2 taps
- [ ] Big buttons / readable type at arm's length; plain words everywhere
- [ ] She completes the 10-step pilot run sheet on the phone unaided

## 8. Record
For each box: device model + OS version, build number, date, pass/fail, screenshot or receipt ID. File with goal files before any store submission. **No store submission until §§1–5 + 7 pass and Dana approves.**
