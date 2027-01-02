# La Posta internal-pilot launch packet

**Version:** 1.0  
**Environment:** staging only  
**Pilot type:** restricted cash/check pilot  
**Current recommendation:** `CONDITIONAL-GO FOR INTERNAL PILOT` after every required gate in this packet is closed. Public launch remains `NO-GO`.

---

# Page 1 — readiness summary

## What this packet is for

This packet is the single working record for deciding whether La Posta can begin a limited internal pilot. It replaces separate technical and owner checklists for the pilot decision. Use staging only. Do not enter Dana’s production PIN, real customer information, production credentials, or live payment data.

## Pilot boundaries

| Allowed for this pilot | Not allowed for this pilot |
|---|---|
| Approved staff only | Public launch |
| Approved SKUs only | Production writes |
| Cash and check tenders | Live card processing |
| Canonical staging API | App Store or Google Play submission |
| Synthetic or approved test records | Invented prices, photos, or policies |

## Current readiness

| Area | Current state | Decision |
|---|---|---|
| API source checks | [Push CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [PR CI run 52346620694](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346620694) passed 52/52 API tests | Ready |
| Vercel packaging | Passed locally and in preview | Ready |
| Mobile source/config | TypeScript, Expo config, and bundle exports passed | Ready |
| Tar vulnerability | `tar@8.0.2` override removes critical tar finding | Mitigated |
| Android APK build | Debug APK compiled in GitHub Actions | Ready for device install |
| Hosted Android evidence | [Run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed the API-connected staging UI check | Ready for physical-device gate |
| Physical Android | Not recorded | Open |
| Physical iPhone/iPad | Apple signing and device evidence open | Open |
| Staging write evidence | Guarded workflows not yet completed | Open |
| Backup/restore conclusion | Current final evidence still required | Open |
| Dana business inputs | Prices, photos, policies, and Launch Answers open | Open |
| Dana pilot approval | Not recorded | Open |
| Public launch | Not approved | No-go |

## The pilot decision rule

The pilot may begin only after the following are all checked: staging runtime probes, backup/restore, guarded cash/check evidence, duplicate-tap evidence, refund and void evidence, photo evidence, required physical-device evidence, Dana’s business approvals, and Dana’s written pilot approval.

If one required item remains open, record the blocker and keep the decision at `NO-GO FOR INTERNAL PILOT` until it is closed.

## Approved cash/check test values

| Item | Approved value |
|---|---:|
| Product | Turquoise Belt |
| Price | $98.90 |
| Tax | $8.16 |
| Total | $107.06 |
| Cash tender | $110.00 |
| Expected change | $2.94 |

## Immediate next actions

1. Engineering verifies the current deployed staging runtime and final backup/restore evidence.
2. Dana completes the owner-input form on Page 3.
3. A tester completes the device evidence form on Page 4.
4. Engineering and the tester complete the pilot run sheet on Pages 5–6.
5. Dana signs Page 7 only after reviewing the evidence packet.

---

# Page 2 — engineering and staging gate form

**Owner:** ____________________  **Date:** __________  **Commit/deployment:** ____________________

## Source and deployment checks

- [ ] `npm ci` passes at the repository root.
- [ ] Root TypeScript check passes.
- [ ] API tests pass with no failures.
- [ ] `node scripts/vercel-build.mjs` passes.
- [ ] Health-route, payment-route, public-storefront, and staging-isolation guards pass.
- [ ] Mobile `npm ci`, TypeScript, Expo config, and required exports pass.
- [ ] Root and mobile `tar@8.0.2` overrides resolve through `npm ls tar --all`.
- [ ] No production URL, store submission command, or live payment credential appears in the pilot workflow.

## Runtime probes

- [ ] Canonical health returns application JSON with HTTP 200.
- [ ] `configuredStoreMode` is `postgres`.
- [ ] `storeStatus` is `ready`.
- [ ] `schemaReady` is `true`.
- [ ] `durableStoreReady` is `true`.
- [ ] Missing-table count is zero.
- [ ] Public catalog returns 11 products and 81 units.
- [ ] Only the Turquoise Belt is priced at $98.90.
- [ ] Protected routes return application JSON `401` without credentials.
- [ ] Protected payment status returns Stripe, Square, and Clover as `not_connected` without secrets.

**Health URL:** ________________________________________________  
**Deployment commit:** _________________________________________  
**Probe timestamp:** ___________________________________________  
**Evidence filenames/links:** __________________________________

## Backup and restore

- [ ] Staging database identity confirmed without printing the URL.
- [ ] Custom-format dump created outside the repository.
- [ ] Dump SHA-256 recorded.
- [ ] Restore completed into a clean disposable target.
- [ ] Invariant script reports `STAGING_INVARIANTS_PASSED`.
- [ ] Counts match: one business, 11 products, 81 units, one priced variant, seven required tables.
- [ ] Priced retail value matches `$890.10`.
- [ ] Source and restored checksums match.
- [ ] Disposable restore target destroyed or expired.

**Dump evidence:** _____________________________________________  
**Restore evidence:** __________________________________________  
**Invariant result:** __________________________________________

**Engineering result:** `PASS` / `BLOCKED`  **Signature:** ____________________

---

# Page 3 — Dana owner-input form

**Dana completes this page herself.** Do not record a PIN, password, token, or payment credential.

## Business data approval

- [ ] I approve the 11-product catalog and opening stock counts.
- [ ] I supplied or approved the ten missing product prices.
- [ ] I supplied or approved the real product photos.
- [ ] I completed the Launch Answers.
- [ ] I approved holiday hours.
- [ ] I approved the return policy.
- [ ] I approved the hold policy.
- [ ] I approved the shipping policy.
- [ ] I approved the support and privacy URLs.
- [ ] I confirmed the business name, address, phone, and operating hours.
- [ ] I confirmed whether public signup is enabled for the pilot.

## Owner and pilot approval

- [ ] I claimed the test owner place myself.
- [ ] I entered my PIN privately and did not send it to anyone.
- [ ] I reviewed the staging-only pilot scope.
- [ ] I understand that the pilot allows cash and checks only.
- [ ] I understand that no production writes or live card payments are allowed.
- [ ] I understand that the pilot does not authorize App Store or Google Play submission.
- [ ] I completed the unaided daily workflow and closeout test.
- [ ] I approve the listed staff and approved SKUs for the internal pilot.

**Dana’s notes or remaining conditions:**

__________________________________________________________________

__________________________________________________________________

**Dana signature:** ______________________________  **Date:** __________

**Project lead witness:** __________________________  **Date:** __________

---

# Page 4 — physical-device evidence form

Use one copy per device. A simulator, bundle export, or hosted emulator does not satisfy physical-device evidence.

| Field | Entry |
|---|---|
| Device type | ☐ Android ☐ iPhone ☐ iPad ☐ Mac browser |
| Make/model | |
| OS version | |
| App build/version | |
| Install date/time | |
| API base URL | |
| Tester | |
| Evidence folder | |

## Device tests

- [ ] Clean install opens to the customer Shop/Catalog.
- [ ] Staging/development banner shows the expected environment.
- [ ] Canonical staging host is visible or verified.
- [ ] Update preserves the expected local session/queue behavior.
- [ ] Uninstall/reinstall requires a new secure login.
- [ ] Wrong PIN is rejected in plain language.
- [ ] Login persists across restart using secure storage.
- [ ] Staff permissions match the assigned role.
- [ ] Catalog shows approved products and truthful price-in-store states.
- [ ] Camera permission and product photo flow work on the physical device.
- [ ] Cash math matches $107.06 total and $2.94 change.
- [ ] Check sale requires a check number and remains pending.
- [ ] Duplicate tap creates one transaction.
- [ ] Receipt wording is truthful.
- [ ] Refund and void restore the correct inventory once.
- [ ] Closeout reconciles correctly.
- [ ] Offline cash/check queue shows a waiting state.
- [ ] Reconnect syncs once without hiding conflicts.
- [ ] Restart during unfinished work does not duplicate or lose the sale.
- [ ] Dana completes the daily workflow without coaching.

| Test case | Pass/fail | Screenshot or receipt ID | Failure/next action |
|---|---|---|---|
| Install and restart | | | |
| Login and permissions | | | |
| Catalog and photo | | | |
| Cash sale | | | |
| Check sale | | | |
| Duplicate tap | | | |
| Refund and void | | | |
| Closeout | | | |
| Offline/reconnect | | | |
| Dana usability | | | |

**Tester result:** `PASS` / `BLOCKED`  **Signature:** ____________________

---

# Page 5 — guarded cash/check pilot run sheet

Run every write against staging. Use synthetic or approved test data. Record IDs, not secrets.

## Cash sale

- [ ] Confirm Turquoise Belt price is $98.90.
- [ ] Confirm tax is $8.16.
- [ ] Confirm total is $107.06.
- [ ] Enter $110.00 tender.
- [ ] Confirm $2.94 change.
- [ ] Confirm order ID: ____________________
- [ ] Confirm payment ID: __________________
- [ ] Confirm receipt ID: ___________________
- [ ] Confirm inventory movement ID: __________
- [ ] Confirm closeout record: ________________

## Check sale

- [ ] Attempt without a check number and confirm rejection.
- [ ] Complete with a check number.
- [ ] Confirm payment status is `pending`.
- [ ] Confirm receipt says check and never says paid by card.

**Order ID:** ____________________  **Payment ID:** ____________________  
**Receipt ID:** __________________  **Check reference:** _______________

## Idempotency

- [ ] Repeat one request with the same `clientRef`.
- [ ] Confirm exactly one order.
- [ ] Confirm exactly one payment.
- [ ] Confirm exactly one receipt.
- [ ] Confirm exactly one inventory movement.

**Client reference:** ____________________  **Result:** _________________

---

# Page 6 — refund, void, photo, and closeout form

## Void

- [ ] Owner authorization confirmed in staging.
- [ ] Confirmation prompt displayed.
- [ ] Exactly one inventory restoration recorded.
- [ ] Audit event recorded.
- [ ] Closeout reflects the void.

**Order/payment IDs:** ____________________  **Movement ID:** ___________

## Refund

- [ ] Owner authorization confirmed in staging.
- [ ] Refund is linked to the original order/payment.
- [ ] Inventory result follows the approved policy.
- [ ] Receipt and audit records are retained.

**Order/payment IDs:** ____________________  **Refund ID:** _____________

## Photo

- [ ] Guarded staging photo write completed.
- [ ] Photo reload completed.
- [ ] Photo removal completed.
- [ ] Physical-device capture completed.
- [ ] Physical-device reload completed.
- [ ] Physical-device removal completed.

**Photo evidence IDs/filenames:** ______________________________________

## Closeout

- [ ] Counted cash recorded.
- [ ] Cash sales match the register.
- [ ] Check sales remain pending.
- [ ] Voids and refunds are reflected once.
- [ ] No production record changed.

**Closeout ID:** ____________________  **Result:** `PASS` / `BLOCKED`

**Tester notes:**

__________________________________________________________________

__________________________________________________________________

---

# Page 7 — evidence index and final sign-off

## Evidence index

| Evidence | Filename/link | Owner | Date | Result |
|---|---|---|---|---|
| CI and Vercel | | | | |
| Runtime probes | | | | |
| Backup/restore | | | | |
| Staff permissions | | | | |
| Cash/check run | | | | |
| Duplicate tap | | | | |
| Refund/void | | | | |
| Photo flow | | | | |
| Android device | | | | |
| iPhone/iPad | | | | |
| Mac browser | | | | |
| Dana usability | | | | |

## Final pilot decision

Choose one:

- [ ] `GO FOR INTERNAL PILOT` — all required gates are closed and the scope is limited as stated.
- [ ] `CONDITIONAL-GO FOR INTERNAL PILOT` — only named low-risk conditions remain, with owners and deadlines recorded below.
- [ ] `NO-GO FOR INTERNAL PILOT` — one or more required gates remain open.

**Open conditions or blockers:**

__________________________________________________________________

__________________________________________________________________

**Owner and deadline for each condition:**

__________________________________________________________________

__________________________________________________________________

**Project lead decision/signature:** __________________  **Date:** __________

**Dana decision/signature:** __________________________  **Date:** __________

## Permanent restrictions

No production writes, live payment activation, App Store submission, or Google Play submission is authorized by this packet. Public launch remains `NO-GO` until the separate public-launch gates are completed and Dana gives explicit approval.
