# La Posta API Spec — mapped from la-posta-app v11 actions (Dec 3, 2026)

Every endpoint below maps 1:1 to a proven server action in the Muse space (70+ actions, staging-verified P0). The native backend implements these semantics exactly; names become REST routes under `/api/v1`, all business-scoped by `business_id` from the authenticated staff/customer session.

## Auth & roles
- `POST /auth/staff/claim` ← claimstaffaccount (staffId + PIN 4–8, only while unclaimed; returns 30-day token; PIN hashed server-side, never returned)
- `POST /auth/staff/login` ← stafflogin (+ device registration: label/platform/appVersion) · `POST /auth/staff/logout`
- `GET /staff` ← liststaff (no PINs/tokens) · `POST /staff/invite` ← invitestaff (owner) · `POST /staff/:id/active` ← setstaffactive (owner; last owner cannot be deactivated)
- Roles: owner / staff / consultant. Server refuses refunds, voids, settings, product delete, payment connect without owner/consultant — same plain-language errors as today.

## Catalog & inventory
- `GET /products` ← listproducts · `POST /products` ← saveproduct · `DELETE /products/:id` (owner)
- `POST /products/:id/photo` ← setproductphoto · `DELETE /products/:id/photo`
- `POST /inventory/adjust` ← adjustinventory (signed, reason required; damage/correction/recount only) · `POST /inventory/receive` ← receivestock (positive quantity and persistent `clientRef` required; retries reuse the same request)
- `GET /inventory/movements` ← listinventorymovements (ledger; opening/sale/return/receiving/damage/correction)

## Sales, orders, money
- `POST /sales` ← completesale (**idempotency: `clientRef` unique per business — repeat returns the same sale**; methods cash/check/la_posta_payments/square/clover/card_terminal/pay_in_store/gift_card; check requires checkNumber; card-terminal stored as `recorded`, never `succeeded`)
- `GET /sales` ← listsales (receiptNumber LP-xxxx) · `POST /sales/:id/refund` ← refundsale (owner) · `POST /sales/:id/void` ← voidsale (owner)
- `POST /orders` ← placeorder (reserve/pay-in-store) · `GET /orders` · `POST /orders/:id/status` · `POST /orders/:id/paid`
- `GET /closeout/today` ← getdailycloseout · `GET /books?start&end` ← getbooks (3 CSVs) · expenses CRUD ← addexpense/deleteexpense
- Payment states (truthful, distinct): recorded / pending / succeeded / failed / refunded / voided. Tax 8.25% default, snapshotted per order. Offline: cash/check queue with client-generated IDs + dedupe on sync; **cards blocked offline**.

## Customers, loyalty, consent
- `POST /signups` ← addsignup (phone 5% / phone+email 10% / share 20%; **marketingConsent + consent text/timestamp/channel stored** — TCPA)
- `GET /customers`, `POST /customers` ← savecustomer (VIP flag manual) · `GET /customers/lookup?phone` ← lookupcustomerrewards/lookupreward
- Holds ← createhold/setholdstatus/listholds · Alerts ← addalert/listalerts · Gift cards ← sellgiftcard/lookupgiftcard/voidgiftcard/listgiftcards (post-P0 gate)

## Business, settings, launch
- `GET/PUT /business` ← getbusinessprofile/savebusinessprofile · `GET /settings`, `PUT /settings` (owner) · `PUT /launch-answers` ← savelaunchsetup (owner; https URL validation) · `GET /launch-readiness` ← getlaunchreadiness (blockers + deep-links)
- `GET /payments/connections` ← getpaymentconnections (stripe/square/clover: not_connected until Dana connects) · connect flow is Dana-on-provider-site only; server stores no card data
- `GET /audit-events` (owner) · `GET /devices` (owner) · `GET /dashboard` · Faire orders ← addfaireorder/listfaireorders/receivefaireitems · Tasks CRUD · Looks ← listlooks
- AI intake (post-P0, draft-only): draftintakefromphoto/updateintakedraft/approveintakedraft — Dana approves every draft + price; AI never invents fabric/sizes/availability.

## Non-negotiables carried over
No invented prices/facts · recorded ≠ paid · ledger-only stock changes · audit event on every money/role/settings action · duplicate-tap guard on every write · business_id isolation tests before any second client (client-2 gate).
