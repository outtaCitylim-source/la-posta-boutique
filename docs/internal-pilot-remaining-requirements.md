# Remaining requirements for the La Posta internal pilot

**Current decision:** `CONDITIONAL-GO FOR INTERNAL PILOT` after the requirements below are completed. Public launch remains `NO-GO`.

**Pilot scope:** staging only; approved staff; approved SKUs; cash and check only; no live card processing; no production writes; no store submission.

## 1. Freeze the pilot scope and evidence folder

- [ ] Confirm the exact staging API: `https://la-posta-boutique-staging.vercel.app`.
- [ ] Confirm the target Vercel project and deployment commit.
- [ ] Create an evidence folder outside the repository.
- [ ] Create an evidence index with date, environment, commit, tester, and owner for every record.
- [ ] Confirm that no production database URL, production PIN, live payment credential, or real customer data will be used.
- [ ] Confirm that all test writes will use staging and synthetic or approved test data.

**Evidence to retain:** staging URL, deployment commit, sanitized health response, evidence index, and a written staging-only confirmation.

## 2. Close the source and deployment gates

- [x] Root `npm ci` passes.
- [x] Root TypeScript check passes.
- [x] API tests pass: 52/52 in the current SDK54 candidate; see [push CI 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [PR CI 52346620694](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346620694).
- [x] `node scripts/vercel-build.mjs` passes.
- [x] Health-route, payment-route, public-storefront, and staging-isolation guards pass.
- [x] Mobile `npm ci`, TypeScript, and Expo config checks pass.
- [x] Web, Android, and iOS JavaScript exports pass.
- [x] Root and mobile tar overrides resolve `tar@8.0.2`.
- [ ] Review [PR #33](https://github.com/outtaCitylim-source/la-posta-boutique/pull/33) and, after approval, promote the SDK54 candidate to canonical staging; physical-device evidence remains open.

Hosted Android API-connected evidence is retained in [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303). It does not satisfy the physical Android gate; a real-device install and workflow record are still required.

**Evidence to retain:** CI links, Vercel preview link, local validation log, dependency audit summary, and the emulator artifact/failure manifest.

## 3. Verify the deployed staging runtime

- [ ] Probe `GET /api/v1/health` on the canonical staging host.
- [ ] Confirm HTTP 200 and application JSON rather than a Vercel plaintext 404.
- [ ] Confirm `configuredStoreMode: postgres`.
- [ ] Confirm `storeStatus: ready`, `schemaReady: true`, `durableStoreReady: true`, and zero missing tables.
- [ ] Probe the public catalog and confirm 11 products and 81 units.
- [ ] Confirm that only the Turquoise Belt is priced at `$98.90`.
- [ ] Confirm that the other ten product prices remain unpriced.
- [ ] Probe protected routes without credentials and confirm JSON `401`, not plaintext `404`.
- [ ] Perform the protected payment-connections probe using a test staff account. Do not place a PIN or token in chat, source, shell history, or retained logs.
- [ ] Confirm Stripe, Square, and Clover each report `not_connected` and no secret values appear.
- [ ] Record deployment URL, commit, timestamp, status code, response classification, and evidence level for every probe.

**Pass condition:** every required route reaches application JSON, the staging store is durable, and no probe touches production.

## 4. Complete the staging database and backup/restore gate

- [ ] Confirm the source database is staging and not production without printing its URL.
- [ ] Create a custom-format dump outside the repository.
- [ ] Record the dump SHA-256 outside the repository.
- [ ] Restore into a clean disposable database.
- [ ] Run `scripts/verify-staging-db.mjs` against the disposable restore.
- [ ] Confirm one business, 11 visible products, 81 inventory units, one priced variant, `$890.10` priced retail value, seven required tables, and `STAGING_INVARIANTS_PASSED`.
- [ ] Compare source and restored table counts.
- [ ] Compare deterministic checksums for canonical products and inventory movements.
- [ ] Run read-only health, catalog, and closeout checks against the restore.
- [ ] Destroy or expire the disposable restore target after evidence is retained.

**Pass condition:** the restore is independently verified and no PIN, provider credential, database URL, or live secret appears in evidence.

## 5. Close Dana’s business-data gates

Dana must supply or approve each item. Engineering must not invent values to close a checklist.

- [ ] Dana approves the 11-product catalog and stock counts.
- [ ] Dana supplies or approves the ten missing product prices.
- [ ] Dana supplies or approves real product photos.
- [ ] Dana completes Launch Answers.
- [ ] Dana approves holiday hours, return policy, hold policy, shipping policy, support URL, and privacy URL.
- [ ] Dana confirms the business name, address, phone, operating hours, and social handles.
- [ ] Dana confirms whether public signup remains enabled for the pilot or must be disabled.
- [ ] Dana confirms the package/bundle identity is still a placeholder and no store submission is authorized.

**Evidence to retain:** dated approval record, approved catalog/price manifest, photo filenames or media IDs, and final Launch Answers export.

## 6. Create the test owner and staff accounts safely

- [ ] Dana claims the test owner place herself.
- [ ] Dana enters the test PIN herself at the private prompt.
- [ ] Do not ask Dana to send the PIN in chat.
- [ ] Confirm wrong-PIN login returns a plain-language failure.
- [ ] Confirm login persistence uses secure storage on the device.
- [ ] Create only the minimum staff accounts needed for the pilot.
- [ ] Verify staff cannot refund, void, change settings, delete products, or connect payments unless their role permits it.
- [ ] Verify owner/consultant-only actions are enforced server-side.
- [ ] Record account IDs and roles, never PINs or tokens.

**Pass condition:** staff permissions are verified in staging and no credential value is retained in evidence.

## 7. Run the guarded cash/check pilot workflow in staging

Use only the approved Turquoise Belt scenario unless Dana approves another priced SKU.

- [ ] Confirm price `$98.90`.
- [ ] Confirm tax `$8.16`.
- [ ] Confirm total `$107.06`.
- [ ] Confirm tender `$110.00`.
- [ ] Confirm change `$2.94`.
- [ ] Ring a cash sale.
- [ ] Confirm the order, payment, receipt, inventory movement, and closeout record agree.
- [ ] Confirm the receipt says cash and never implies card success.
- [ ] Submit the same sale twice with the same `clientRef`.
- [ ] Confirm exactly one order, payment, receipt, and inventory movement exists.
- [ ] Attempt a check sale without a check number and confirm rejection.
- [ ] Complete a check sale with a check number.
- [ ] Confirm the check remains `pending` and is never reported as paid.
- [ ] Run owner-authorized void and confirm one inventory restoration and correct audit record.
- [ ] Run owner-authorized refund and confirm the linked order/payment and policy-consistent inventory result.
- [ ] Complete closeout and reconcile counted cash.
- [ ] Confirm no production record changed.

**Evidence to retain:** synthetic order IDs, payment IDs, receipt IDs, movement IDs, closeout record, duplicate-tap result, sanitized screenshots, and timestamps.

## 8. Complete the photo and offline evidence gates

- [ ] Run the guarded staging photo write, reload, and remove workflow.
- [ ] Confirm the photo is bounded and database-backed.
- [ ] Confirm the photo is removed cleanly.
- [ ] Install the development build on a real Android device.
- [ ] Test camera permission, capture, upload, reload, and removal on the real device.
- [ ] Test offline cash/check queue behavior with a visible waiting state.
- [ ] Reconnect and confirm one sync using the same `clientRef`.
- [ ] Restart during an unfinished sale and confirm no duplicate or lost sale.
- [ ] Record failures instead of hiding conflicts.

**Pass condition:** staging photo evidence passes and real-device behavior is recorded. Simulator, bundle export, and emulator compilation do not close this gate.

## 9. Complete the physical-device and browser checklist

For every device, record model, OS version, app build, install date, API host, test case, timestamp, result, screenshot filename, failure, owner, and next action.

### Android

- [ ] Install the staging APK on a real Android device.
- [ ] Confirm the app shows `STAGING · Development build`.
- [ ] Confirm the canonical staging API host.
- [ ] Test clean install, update, restart, SecureStore login, camera, catalog, register, receipt, refund, void, inventory, closeout, offline queue, and duplicate-tap behavior.

### iPhone and iPad

- [ ] Obtain Apple Developer signing and provisioning.
- [ ] Build a signed physical-device development artifact.
- [ ] Install on a real iPhone.
- [ ] Install on a real iPad.
- [ ] Test the same business workflow.
- [ ] Verify rotation, wide layout, keyboard safety, camera, secure storage, and staff permissions.

### Mac browser

- [ ] Test the storefront against staging.
- [ ] Test staff sign-in and the approved business workflow.
- [ ] Record responsive layout evidence and receipt IDs.

### Dana usability pass

- [ ] Dana completes the daily workflow without coaching.
- [ ] Every next action is reachable within two taps where the workflow requires it.
- [ ] Controls are readable at arm’s length.
- [ ] Error messages use plain words.
- [ ] Dana signs the pilot-scope acceptance record.

## 10. Assemble the pilot sign-off packet

- [ ] Link the final CI and Vercel results.
- [ ] Link the canonical staging probe record.
- [ ] Link the database backup/restore record.
- [ ] Link the staging write-evidence record.
- [ ] Link the photo-evidence record.
- [ ] Link the physical-device evidence register.
- [ ] Link the product, price, photo, and Launch Answers approvals.
- [ ] Link the staff-role verification results.
- [ ] Attach the cash/check run sheet and closeout result.
- [ ] List every open issue with owner, impact, next action, and due date.
- [ ] Obtain Dana’s written approval for the limited internal pilot scope.

## 11. Make the pilot decision

Approve the internal pilot only when all of the following are true:

- [ ] Staging health and catalog probes pass.
- [ ] Backup/restore and invariants pass.
- [ ] Guarded cash/check, duplicate-tap, refund, void, photo, and closeout evidence passes.
- [ ] Required physical-device evidence passes for the devices included in the pilot.
- [ ] Dana’s business inputs are approved.
- [ ] Dana has completed the unaided pilot and signed the scope.
- [ ] Pilot users, approved SKUs, and approved payment methods are explicitly limited.
- [ ] No production write, live payment, or store submission is included.

**Decision if any item remains open:** `NO-GO` for the internal pilot, with the specific blocker recorded.

## 12. Keep public launch closed

These are separate requirements and are not needed to begin a properly limited internal cash/check pilot, but they must remain closed:

- [ ] Provider test-mode authorization and full payment matrix.
- [ ] Live payment approval and separately approved transaction/refund.
- [ ] Final prices, photos, policies, and public content.
- [ ] Confirmed bundle/package identity.
- [ ] Approved icon, splash, privacy, and support metadata.
- [ ] Apple signing and store accounts.
- [ ] Google Play and App Store release approval.
- [ ] Production migration and promotion authorization.
- [ ] Explicit public-launch approval from Dana.

Until every public-launch requirement is closed, retain the status **NO-GO FOR PUBLIC LAUNCH**.
