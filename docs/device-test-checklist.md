# La Posta Device-Test Checklist (Dec 8, 2026)

**Status:** Final-branch CI, Vercel deployment, canonical health, catalog, protected-route smoke checks, staging database invariants, and the staging-only EAS API guard are green. The current Android build attempt stopped before EAS because `EXPO_TOKEN` is missing; iOS still needs Apple signing. Backup/restore and all physical-device evidence remain open.

## 0. Build and environment gates

- [x] [La Posta CI run 269](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47985586578) passed API tests, Expo config/typecheck, and native TypeScript validation.
- [ ] Current-branch Android EAS development build is available. [Android EAS probe](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47983825271) stopped at the prerequisite check because the GitHub Actions `EXPO_TOKEN` secret was empty; earlier artifact [build `af6391ed`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253) predates current code.
- [ ] Android and iOS builds show `STAGING · Development build` (no current-branch artifact yet; iOS remains pending signing)
- [ ] Development build may use the Expo platform-default icon/splash; do not treat that as release branding approval
- [x] Canonical `GET /api/v1/health` returns 200 with `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, and `durableStoreReady: true`.
- [x] App and smoke workflow are configured to use the canonical staging host `la-posta-boutique-staging.vercel.app`, not a local or production host.
- [ ] Bundle ID/package `com.laposta.boutique` is treated as a placeholder until Dana confirms the identity; no store upload is allowed
- [ ] Dana-approved PNG icon and splash are supplied before any preview/production/store build
- [x] Final-branch READY deployment [`698f176`](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/Fj288UEuPXoKV5HSveLK2Drekuqn) is bound to the canonical staging domain and passed [smoke run 123](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47985586523).
- [x] EAS workflow refuses a non-canonical or production API URL before starting a native build.
- [x] Final-branch schema/seed/invariant verification passed in [run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864); [ ] backup/restore remains pending because no disposable restore secret was enabled.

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
