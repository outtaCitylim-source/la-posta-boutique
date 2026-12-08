# La Posta Device-Test Checklist (Dec 7, 2026)

**Status (Dec 8, 2026):** The canonical staging domain is schema-ready, but the final branch needs a fresh Vercel deployment and smoke run after the staging URL correction. An earlier Android EAS development build exists but predates the current offline-queue and endpoint changes; iOS still needs Apple signing. No physical-device pass is claimed.

## 0. Build and environment gates

- [x] Previous native CI run 222 passed; the current final-branch endpoint correction requires a new CI run.
- [ ] Current-branch Android EAS development build is available. Earlier artifact [build `af6391ed`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) exists but predates the current offline-queue code.
- [ ] Android and iOS builds show `STAGING · Development build` (Android artifact exists; iOS build remains pending signing)
- [ ] Development build may use the Expo platform-default icon/splash; do not treat that as release branding approval
- [ ] `GET /api/v1/health` returns `200` with `ok: true`, `configuredStoreMode: postgres`, `storeStatus: ready`, and `durableStoreReady: true`; postgres mode alone is not enough (memory mode and schema_missing are demo/not-ready states)
- [ ] App is configured to use the canonical staging host `la-posta-boutique-staging.vercel.app`, not a local host or production host
- [ ] Bundle ID/package `com.laposta.boutique` is treated as a placeholder until Dana confirms the identity; no store upload is allowed
- [ ] Dana-approved PNG icon and splash are supplied before any preview/production/store build
- [ ] A current READY deployment built from `codex/staging-native-final` is available at the canonical staging domain; the current canonical `main` deployment is healthy, but final-branch health and smoke evidence remain open.

## 1. Install & update (Apple-first: Dana's iPhone + iPad + Mac browser, then Android)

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
- [ ] Photo flow: native capture and bounded database-backed upload are implemented; pass only after a physical device saves, reloads, and removes a photo against schema-ready staging
- [ ] Stock adjustment (damage −1) writes a signed ledger line; counts match web staging
- [ ] Refresh/restart does not invent or lose stock

## 4. Register (cash/check pilot scope)

- [ ] Cash sale belt: $107.06 total, $2.94 change on $110, receipt LP-xxxx
- [ ] Duplicate tap / double-submit rings once (clientRef dedupe)
- [ ] Check sale with number → pending, never "paid"
- [ ] Refund + void (owner) restore stock; closeout reconciles to counted cash
- [ ] Restart app mid-sale: no duplicate, no lost sale
- [ ] Airplane mode: cash/check queue locally with visible "waiting to send"; card attempt refused with plain words; reconnect/foreground syncs once, conflicts shown not hidden. Native implementation now persists the queue in SecureStore with the same clientRef used by the API; physical-device evidence is still required.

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
