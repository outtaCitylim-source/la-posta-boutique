# Physical-device pilot test protocol

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [d12ce56a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d12ce56af1af1c32e74a531b27221be4d0588a46)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52721725489](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725489)
- Preceding PR CI: [run 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216)
- Latest staging smoke: [run 52721725511](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725511)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Purpose:** collect evidence that the La Posta mobile app works on real devices before the restricted internal pilot.

**Environments:** canonical staging only  
**Pilot scope:** approved staff, approved SKUs, cash/check tenders only  
**Required platforms:** one physical Android device, one physical iPhone, and one physical iPad when the iPad path is in scope. Mac browser evidence is recorded separately.

## Evidence rules

A JavaScript export, simulator, hosted emulator, or APK compilation does not close a physical-device gate. Every result must identify the device, OS, app build, staging host, tester, timestamp, test case, result, and retained evidence filename.

Do not record or attach a PIN, password, token, database URL, payment credential, or real customer data. Record order IDs, payment IDs, receipt IDs, inventory movement IDs, and closeout IDs only when they are synthetic or approved staging records.

## Test session header

Complete one header for each device.

| Field | Android | iPhone | iPad |
|---|---|---|---|
| Tester | | | |
| Device make/model | | | |
| OS version | | | |
| App version/build ID | | | |
| Package/bundle ID | `com.laposta.boutique` | `com.laposta.boutique` | `com.laposta.boutique` |
| Install date/time | | | |
| Staging API host | `https://la-posta-boutique-staging.vercel.app` | same | same |
| Network condition | | | |
| Evidence folder | | | |
| Session start/end | | | |

## Evidence naming convention

Use this pattern:

`YYYYMMDD_<platform>_<device>_<case-id>_<pass-or-fail>_<short-description>.<ext>`

Examples:

- `20261211_android_pixel8_PD-01_pass_clean-install.png`
- `20261211_ios_iphone15_PD-10_pass_cash-receipt.json`
- `20261211_ios_ipad10_PD-18_fail_offline-reconnect.txt`

For each case, keep the minimum evidence needed to reproduce the result. Screenshots must not expose secrets or real customer data.

## Preflight checks

Run before the functional cases.

- [ ] Device date and time are correct.
- [ ] Device is not rooted, jailbroken, or running an unapproved test modification.
- [ ] Staging build is installed from the approved build artifact.
- [ ] App opens without a production label.
- [ ] Environment banner shows `STAGING` and `Development build` or the approved equivalent.
- [ ] Canonical staging host is confirmed.
- [ ] Screen recording or screenshot capture is ready.
- [ ] Test data is synthetic or approved.
- [ ] No Dana PIN, credential, token, or payment secret is present in the session.

## Functional test matrix

Run every case on Android and iPhone. Run the iPad cases when iPad support is included in the pilot.

| ID | Test | Procedure | Expected result | Evidence |
|---|---|---|---|---|
| PD-01 | Clean install | Install the approved staging build on a device without an existing app session. | App opens to customer Shop/Catalog. | Install screenshot and build ID |
| PD-02 | Environment safety | Inspect banner and app settings/about surface. | Staging/development label is visible; no production URL or store-submit action appears. | Banner screenshot |
| PD-03 | Restart | Force-close and reopen the app. | App returns to the correct customer or authenticated state without data loss. | Before/after screenshots |
| PD-04 | Update | Install the approved update over the prior staging build. | App opens and preserves only the expected local state. | Version and state screenshots |
| PD-05 | Reinstall | Uninstall, reinstall, and open the app. | A new secure login is required where expected. No old credential is displayed. | Login screenshot |
| PD-06 | Customer catalog | Open Shop/Catalog and review the approved product list. | 11-product catalog and truthful `Price in store` states appear. | Catalog screenshot |
| PD-07 | Approved price | Locate Turquoise Belt. | Price is `$98.90`; no unapproved product price is invented. | Product screenshot |
| PD-08 | Product photo | On an owner-authorized device, grant camera permission and capture a synthetic/approved photo. | Photo saves to the intended staging product. | Before/after/photo evidence |
| PD-09 | Photo reload/remove | Leave and re-open the product, then remove the test photo. | Photo reloads correctly and removal is reflected once. | Screenshots and IDs |
| PD-10 | Staff login | Open Staff sign-in. Dana enters the PIN privately. | Correct owner/staff role opens; wrong PIN is rejected in plain language. | Result screenshot without PIN |
| PD-11 | Secure session | Restart after login. | Session behavior matches the approved policy; no PIN is exposed. | Before/after screenshots |
| PD-12 | Permissions | Review each assigned role’s visible actions. | Staff cannot use owner/consultant-only actions. | Role evidence |
| PD-13 | Cash sale | Use Turquoise Belt and approved test values. | `$98.90` price + `$8.16` tax = `$107.06`; `$110.00` tender returns `$2.94`. | Receipt/order/payment IDs and screenshot |
| PD-14 | Check validation | Attempt a check sale without a check number, then with one. | Missing number is rejected; valid check remains `pending`. | Error and receipt evidence |
| PD-15 | Receipt truth | Review cash and check receipts. | Cash/check wording is accurate; no false card success appears. | Receipt evidence |
| PD-16 | Duplicate tap | Repeat one submit action using the same client reference or controlled duplicate-tap procedure. | Exactly one order, payment, receipt, and inventory movement results. | IDs and ledger evidence |
| PD-17 | Refund | Run the approved staging refund path. | Refund links to the original record and follows the approved inventory policy. | IDs and screenshot |
| PD-18 | Void | Run the approved staging void path. | Confirmation appears; inventory restores once; audit and closeout update once. | IDs and screenshot |
| PD-19 | Closeout | Complete a small approved cash/check session and close it. | Counted cash, pending checks, voids, and refunds reconcile correctly. | Closeout ID and screenshot |
| PD-20 | Offline entry | Disable network and attempt the approved offline cash/check workflow. | User sees a clear waiting/queued state; no false success is shown. | Screenshot and log |
| PD-21 | Reconnect | Restore network and allow the queue to sync. | One sync occurs; no duplicate order or inventory movement is created. | Before/after IDs |
| PD-22 | Interrupted work | Restart during an unfinished approved test action. | The app resumes safely or clearly marks the work for recovery; no duplicate sale occurs. | Timeline and IDs |
| PD-23 | Dana usability | Dana completes the daily workflow without coaching. | Dana can reach the intended workflow in two taps or the approved path and complete closeout. | Short screen recording or observer notes |
| PD-24 | iPad layout | On iPad, rotate or resize within the supported policy and visit Shop, Register, Orders, and Closeout. | Controls remain readable, reachable, and truthful. | Screenshots in each orientation |

## Android-specific checks

- [ ] Camera permission prompt uses the approved wording.
- [ ] Back gesture/button does not bypass required confirmation.
- [ ] Android secure storage survives the approved restart test.
- [ ] Android notification, camera, and network permission states are recorded.
- [ ] APK/package identity is `com.laposta.boutique`.
- [ ] No emulator-only result is substituted for the physical Android result.

## iOS-specific checks

- [ ] Signed development build installs on the physical iPhone.
- [ ] Camera permission prompt uses the approved wording.
- [ ] iOS secure storage survives the approved restart test.
- [ ] Face ID/passcode behavior is recorded only as a result; no passcode is captured.
- [ ] Background/resume behavior does not duplicate an unfinished transaction.
- [ ] Bundle identity is `com.laposta.boutique`.
- [ ] iPad support is checked if the pilot includes iPad.
- [ ] No simulator-only result is substituted for the physical iPhone/iPad result.

## Per-case evidence record

| Case ID | Platform/device | Date/time | Result | Evidence filename/link | Record IDs | Failure and next action | Owner |
|---|---|---|---|---|---|---|---|
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |
| | | | `PASS` / `FAIL` / `BLOCKED` | | | | |

## Device completion decision

A device passes only when every required case for that platform is `PASS`, all failures have a recorded disposition, and the tester signs the evidence record. `BLOCKED` means the device gate remains open.

**Android result:** `PASS` / `BLOCKED`  
**Android tester signature:** ______________________________  **Date:** __________

**iPhone result:** `PASS` / `BLOCKED`  
**iPhone tester signature:** _______________________________  **Date:** __________

**iPad result:** `PASS` / `BLOCKED` / `NOT IN PILOT SCOPE`  
**iPad tester signature:** _________________________________  **Date:** __________

**Project lead review:** _________________________________  **Date:** __________
