# La Posta Device-Test Checklist (Dec 7, 2026)

**Status: no compiled native build or device test has been verified yet.** The current staging API reads are live and CI is green; native artifacts remain blocked on Expo credentials. This checklist is ready for the first Android/iOS development builds. Simulator results never count for camera, secure storage, push, or payments.

## 0. Build and environment gates

- [ ] [La Posta CI run 117](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47770433915) remains green for the exact branch head
- [ ] EAS development build is created from `codex/staging-native-build-prep`; record the EAS build ID and artifact URL
- [ ] Android and iOS builds show `STAGING · Development build`
- [ ] Development build may use the Expo platform-default icon/splash; do not treat that as release branding approval
- [ ] `GET /api/v1/health` returns `200` with `ok: true`; `configuredStoreMode: postgres` is required before a durable pilot (memory mode is demo-only)
- [ ] App is configured to use the stable staging host, not a local host or production host
- [ ] Bundle ID/package `com.laposta.boutique` is treated as a placeholder until Dana confirms the identity; no store upload is allowed
- [ ] Dana-approved PNG icon and splash are supplied before any preview/production/store build
- [ ] Current API deployment evidence is attached: [READY staging deployment](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/dpl_HZT7qakYMsKnovdutZx73jW1iKL9)

## 1. Install & update (each device: Dana's iPhone + one Android)

- [ ] App installs clean; app name/icon correct; opens to Shop/Catalog; `I work here` opens staff login
- [ ] Update over previous build keeps login + local queue
- [ ] Uninstall/reinstall: no stale session; PIN required again
- [ ] Capture device model, OS version, build number, date, and screenshot

## 2. Auth & session

- [ ] Claim Test Owner place with a test PIN; wrong PIN refused with plain words
- [ ] Login persists across app restart; token stored in secure storage (Keychain/Keystore), not plain prefs
- [ ] Staff role: refund/void/settings/delete/connect refused on device with same messages as web
- [ ] Deactivated staff place is signed out everywhere

## 3. Catalog & stock

- [ ] Public catalog reads 11 products / 81 units from the approved staging manifest; belt $98.90 only priced
- [ ] Photo flow: only mark pass after a real upload/storage path exists; the current P0 build intentionally shows a photo placeholder and this remains open
- [ ] Stock adjustment (damage −1) writes a signed ledger line; counts match web staging
- [ ] Refresh/restart does not invent or lose stock

## 4. Register (cash/check pilot scope)

- [ ] Cash sale belt: $107.06 total, $2.94 change on $110, receipt LP-xxxx
- [ ] Duplicate tap / double-submit rings once (clientRef dedupe)
- [ ] Check sale with number → pending, never "paid"
- [ ] Refund + void (owner) restore stock; closeout reconciles to counted cash
- [ ] Restart app mid-sale: no duplicate, no lost sale
- [ ] Airplane mode: cash/check queue locally with visible "waiting to send"; card attempt refused with plain words; reconnect syncs once, conflicts shown not hidden

## 5. Customer flows

- [ ] Customer registration phone-only (5%) and phone+email (10%); consent yes/no stored; reward found by phone at register
- [ ] Public reserve order → appears in staff Orders → status flow → pickup
- [ ] No customer or staff record is created in production during testing

## 6. Payments (only after a separate Stripe test matrix)

- [ ] Terminal pairing, tap, chip, decline, refund, reader restart mid-sale, webhook delay
- [ ] Recorded vs succeeded wording is correct on every screen
- [ ] Cards remain disabled until Dana authorizes a test-mode account and the matrix passes

## 7. Dana usability pass (with Dana, her taps)

- [ ] Two-tap rule: every screen reaches the next clear action in ≤2 taps
- [ ] Big buttons / readable type at arm's length; plain words everywhere
- [ ] She completes the 10-step pilot run sheet on the phone unaided
- [ ] Dana signs off on the staging pilot scope and unresolved launch answers

## 8. Record and release gate

For each box, record device model + OS version, build number, date/time, pass/fail, notes, screenshot or receipt ID, and the tester. File the results with the goal files and link them from the PR.

**No internal pilot until §§0–5 and §7 pass, staging reports `postgres`, backup/restore has passed, and Dana approves the pilot scope. No store submission until Dana separately approves release.**
