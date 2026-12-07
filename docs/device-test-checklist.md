# La Posta Device-Test Checklist (Dec 6, 2026)

**Status: no compiled native build or device test has been verified yet.** The staging API storefront reads are live; native artifacts remain blocked on Expo credentials. The checklist is ready for the first Android/iOS development builds. Simulator results never count for camera, secure storage, push, or payments.

## 0. Build blockers (checked Dec 6, 2026)
- GitHub CI passed on the staging-prep branch: API tests/typecheck and Expo config/typecheck are green.
- The first real EAS workflow run stopped at its prerequisite guard because `EXPO_TOKEN` is not configured; no Android/iOS artifact was created.
- The staging API URL secret is also required. It must be the HTTPS host root; the native client appends `/api/v1`.
- iOS cloud builds additionally require Expo/Apple signing access. Android development artifacts can be side-loaded without store submission.
- Bundle ID/package `com.laposta.boutique` remains a placeholder — Dana confirms before any store upload.

## 1. Install & update (each device: Dana's iPhone + one Android)
- [ ] `GET /api/v1/health` returns `200` with `ok: true`; `configuredStoreMode: postgres` is required before a durable pilot (memory mode is demo-only)
- [ ] App shows `STAGING · Development build` and the configured API is the approved staging host
- [ ] Dev build installs clean; app name/icon correct; opens to Shop/Catalog; `I work here` opens staff login
- [ ] Update over previous build keeps login + local queue
- [ ] Uninstall/reinstall: no stale session; PIN required again

## 2. Auth & session
- [ ] Claim Test Owner place with PIN on device; wrong PIN refused with plain words
- [ ] Login persists across app restart; token stored in secure storage (Keychain/Keystore), not plain prefs
- [ ] Staff role: refund/void/settings/delete/connect refused on device with same messages as web
- [ ] Deactivated staff place is signed out everywhere

## 3. Catalog & stock
- [ ] Public catalog reads 11 products / 81 units from the approved staging manifest; belt $98.90 only priced
- [ ] Photo flow: only mark pass after a real upload/storage path exists; the current P0 build intentionally shows a photo placeholder and this remains open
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
- [ ] Reserve order (public POST) → appears in staff Orders → status flow → pickup

## 6. Payments (only after Stripe test matrix)
- [ ] Terminal pairing, tap, chip, decline, refund, reader restart mid-sale, webhook delay
- [ ] Recorded vs succeeded wording correct on every screen

## 7. Dana usability pass (with Dana, her taps)
- [ ] Two-tap rule: every screen reaches the next clear action in ≤2 taps
- [ ] Big buttons / readable type at arm's length; plain words everywhere
- [ ] She completes the 10-step pilot run sheet on the phone unaided

## 8. Record
For each box: device model + OS version, build number, date, pass/fail, screenshot or receipt ID. File with goal files before any store submission. **No store submission until §§1–5 + 7 pass and Dana approves.**
