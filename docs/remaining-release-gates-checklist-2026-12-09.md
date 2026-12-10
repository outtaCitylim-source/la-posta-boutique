# Remaining release-gate checklist

**Project:** La Posta staging API and POS  
**Date:** 2026-12-09  
**Current recommendation:** `NO-GO` for public launch. Staff auth and the payment route now return application JSON on a READY preview, but an unauthenticated claim vulnerability, nested-route coverage, authenticated payment verification, physical-device evidence, backup/restore evidence, owner approval, and payment setup remain incomplete.

## Current route and Vercel decision

The latest READY preview checked is `https://la-posta-boutique-staging-of6co255w.vercel.app` from commit `2ff2e7c`. Health returns 200, payment connections returns 401 `UNAUTHENTICATED`, staff login returns 401 `BAD_LOGIN`, and staff logout returns 401 `UNAUTHENTICATED`, all as application JSON. `products/1` and `closeout/today` still return Vercel plaintext 404, so those routes remain uncovered. Details: `docs/ci-artifact-fix-and-grouped-routing-2026-12-10.md`.

## Gate P0-S1 — Staff claim authorization

**Owner:** Dillon/Muse  
**Status:** `open` — blocking

- [ ] `auth/staff/claim` accepts any known `staffId` with no invite code, so the owner place can be seized before Dana claims it.
- [ ] Require a one-time claim code issued by the owner, or restrict claim to an authenticated owner session.
- [ ] Reset the staging staff place claimed during probing: `UPDATE users SET password_hash = NULL WHERE id = 1;`
- [ ] Dana claims her own place with her own PIN. Nobody else records it.

The original all-nested-wrapper design exceeded Vercel Hobby’s 12-function deployment limit. Vercel completed the build and rejected packaging with `exceeded_serverless_functions_per_deployment`. The current branch keeps the payment endpoint deployable and records the remaining nested-route limitation.

Choose one route strategy before treating nested coverage as complete:

- **Hobby, lowest change:** keep the payment function fix and the existing catch-all. Mark nested endpoints as blocked until each required route is proven live.
- **Vercel Pro:** deploy the prepared dedicated wrappers for every nested router path. Re-run build, typecheck, and live route probes after the plan change.
- **Hobby consolidation:** replace the catch-all dependence with a smaller number of supported handlers and rewrites. This requires a separate design and a full route regression pass.

Do not claim full dedicated nested-route coverage under the current Hobby deployment.

## Gate P0-D1 — Physical iPhone evidence

**Owner:** Dillon and Dana  
**Environment:** canonical staging only  
**Evidence level required:** physical device, owner-verified for usability steps

- [ ] Record iPhone model, iOS version, app build number, install date, and API base URL.
- [ ] Install the development or staging build from a clean state.
- [ ] Confirm customer mode opens directly to Shop without an unnecessary chooser.
- [ ] Open Staff sign-in and have Dana claim or log into her own staging staff place. Dana enters her PIN; nobody else records it.
- [ ] Confirm the PIN is retained through app restart without appearing in logs, screenshots, clipboard, or analytics.
- [ ] Open the owner Today/Register workflow and complete the two-tap usability check with no coaching.
- [ ] Complete the approved Turquoise Belt cash sale: `$98.90`, tax `$8.16`, total `$107.06`, tender `$110.00`, change `$2.94`.
- [ ] Confirm receipt text says cash and the payment is paid.
- [ ] Complete a check sale with a valid check number. Confirm payment remains pending.
- [ ] Repeat a sale tap or retry with the same client reference. Confirm one sale, one receipt, and one inventory movement.
- [ ] Test product photo capture, permission denial, retry, and saved photo display.
- [ ] Test slow network, temporary offline state, app restart during an unfinished sale, and recovery behavior.
- [ ] Test refund, void, stock adjustment, and closeout only in staging.
- [ ] Capture screenshots or screen recordings for each acceptance result without showing the PIN or tokens.
- [ ] Dana completes the unaided two-tap and closeout sign-off.

**Current status:** `not_run` — no physical iPhone evidence has been supplied.

Record for every case: case ID, date/time, device, build, route/API response, result, screenshot filename, failure detail, owner, and next action.

## Gate P0-D2 — Physical Android evidence

**Owner:** Dillon and Dana  
**Environment:** canonical staging only  
**Evidence level required:** physical device, owner-verified for usability steps

- [ ] Record Android model, Android version, app build number, install date, and API base URL.
- [ ] Repeat install, update, restart, PIN persistence, permissions, camera, and receipt checks.
- [ ] Repeat cash, check, duplicate-tap, refund, void, inventory, and closeout tests.
- [ ] Test Android back behavior, keyboard behavior, rotation or locked orientation, and notification/permission prompts.
- [ ] Test slow/no-network and recovery after app restart.
- [ ] Confirm no PIN, bearer token, or payment credential appears in screenshots or logs.
- [ ] Capture the same evidence fields as the iPhone record.
- [ ] Dana confirms the daily workflow remains understandable without coaching.

**Current status:** `not_run` — no physical Android evidence has been supplied.

Simulator results do not satisfy this gate for camera, secure storage, payments, offline behavior, or device-specific interaction.

## Gate P0-B1 — Staging backup

**Owner:** Dillon/Muse  
**Environment:** staging Postgres/Neon  
**Evidence level required:** command output and immutable artifact metadata

- [ ] Identify the exact staging database resource without printing the connection string.
- [ ] Record database name, branch/resource identifier, schema revision, and backup timestamp.
- [ ] Create a logical backup using the approved staging-only credential path.
- [ ] Store the backup outside the application repository with restricted access.
- [ ] Record file size, SHA-256 checksum, and backup command exit status.
- [ ] Confirm the backup includes schema, seed catalog, inventory movements, staff places, audit events, and test data required by the pilot.
- [ ] Confirm no production database or live customer/payment data was used.

**Current status:** `not_run` — backup artifact, checksum, and command evidence have not been supplied.

## Gate P0-B2 — Disposable restore

**Owner:** Dillon/Muse  
**Environment:** new disposable Neon/Postgres database or isolated branch

- [ ] Create a clean disposable restore target.
- [ ] Restore the backup without modifying canonical staging.
- [ ] Record restore start/end times and exit status.
- [ ] Run schema readiness checks and confirm every required table exists.
- [ ] Confirm the canonical catalog count is 11 products.
- [ ] Confirm opening stock totals 81 units.
- [ ] Confirm only Turquoise Belt has the verified `$98.90` price and unapproved prices remain NULL/hidden.
- [ ] Confirm product, movement, sale, order, customer, consent, staff, audit, and settings counts match the source snapshot or the documented expected delta.
- [ ] Confirm every product’s derived stock equals the sum of its ledger movements.
- [ ] Confirm no secrets, PINs, or provider credentials appear in exported data.

**Current status:** `not_run` — no disposable restore evidence has been supplied.

## Gate P0-B3 — Integrity and recovery proof

- [ ] Compare source and restored row counts by table.
- [ ] Compare deterministic checksums for canonical products and inventory movements.
- [ ] Run health on the restored database and capture the JSON result.
- [ ] Run a read-only catalog query and a read-only closeout query.
- [ ] Execute one disposable write/read/rollback test if the backup procedure requires it. Do not write to canonical staging or production.
- [ ] Destroy or expire the disposable restore target after evidence is retained.
- [ ] Record the restore owner, timestamp, database identifier, commands, checksums, screenshots, and exception notes.

## Gate P0-R1 — Canonical deployment and payment route

- [ ] Merge or otherwise promote the READY preview commit into the branch serving `la-posta-boutique-staging.vercel.app`.
- [ ] Re-run health and record HTTP 200 plus Postgres readiness fields.
- [ ] Have Dana or Dillon authenticate with their own staging PIN without sharing it with the builder.
- [ ] Probe `/api/v1/payments/connections` with the short-lived bearer token in the terminal.
- [ ] Confirm JSON contains Stripe, Square, and Clover with `status: "not_connected"`.
- [ ] Confirm the response contains no secret, account ID, access token, or provider credential.
- [ ] Re-probe representative nested routes and record which remain blocked by catch-all coverage.

**Current status:** `blocked` — authenticated probe cannot safely proceed until the staff-login route is live and the owner enters the PIN privately. The builder must not receive or process Dana’s PIN. Rotate the PIN previously exposed in chat.

## Exit rule

The physical-device gates require evidence from both a real iPhone and a real Android device. The backup gates require a successful restore into a disposable database with matching catalog and ledger integrity. The route gate requires canonical promotion and an authenticated JSON payment response. Until these records exist and Dana signs the owner gates, the release remains `NO-GO` for public launch.
