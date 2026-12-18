# La Posta team guide
## Caring for the shop, the customer, and each other

**Document owner:** Dana / project lead  
**Applies to:** La Posta owner, staff, consultants, testers, and anyone operating the staging pilot  
**Current release:** P0 internal pilot  
**Environment:** canonical staging only  
**Current decision:** conditional-go for a restricted internal cash/check pilot after the required gates are closed  
**Public launch:** not approved

Welcome to La Posta. This guide is here to help you feel comfortable caring for the shop and the people who visit it. It walks you through opening the app, welcoming a customer, maintaining the collection, ringing a cash or check sale, handling reservations, taking beautiful product photos, correcting a mistake kindly, closing the day, and asking for help when you need it. No one is expected to know everything on the first day.

---

## Start here: your La Posta workroom

Think of this page as the front desk of the guide. Choose the card that matches what you are doing right now. Each card takes you to the simple steps, the matching app tab, and the kindest next move if something does not look right.

| I need to… | Open this SOP tab | Then use this app area |
|---|---|---|
| Open the shop for the day | [Open the shop](#4-open-the-shop-with-confidence) | Banner, Shop, Today |
| Help a customer browse or reserve | [Welcome a customer](#5-welcome-every-customer) | Shop, product detail, Orders |
| Prepare a shipping order | [Fulfill shipping](#55-shipping-fulfillment-walkthrough) | Orders |
| Ring cash | [Ring cash](#6-a-calm-confident-cash-sale) | Register |
| Ring a check | [Ring a check](#7-a-thoughtful-check-sale) | Register |
| Fix a duplicate tap or frozen sale | [Recover a sale](#9-when-the-app-needs-a-moment) | Register, Money |
| Add a price or correct stock | [Care for the collection](#11-care-for-the-collection) | Products |
| Take a product photo | [Take a photo](#115-take-a-beautiful-truthful-product-photo) | Products → Edit price / stock |
| Refund or void a sale | [Refund or void](#12-money-care-refunds-voids-and-closeout) | Money |
| Close the drawer | [Close the day](#124-daily-closeout) | Money → Daily closeout |
| Handle no internet | [Work offline](#13-when-the-connection-takes-a-little-break) | Register |
| I do not know what to do | [Use the rescue guide](#14-when-something-feels-off) | Stop, document, escalate |
| Gateway timed out | [Use the timeout checklist](#81-payment-gateway-timeout-checklist) | Payments, Orders, Money |
| Collect pilot evidence | [Run evidence](#17-pilot-evidence-together) | GitHub Actions and device forms |

### The 30-second “I need a hand” card

> **STOP → READ → CHECK → RECORD → ASK**
>
> 1. **Stop** tapping or saving.
> 2. **Read** the exact message and current status.
> 3. **Check** whether a receipt, order, queue item, or other record already exists.
> 4. **Record** the time, screen, exact error, and safe evidence filename.
> 5. **Ask** the owner or project lead before retrying a write.

### Three gentle shift cards

**OPEN WITH CARE:** check the device, staging banner, network, catalog, role, and Today dashboard.
**WELCOME AND SELL:** confirm the item, price, tender, total, and one deliberate tap. Keep the receipt and thank the guest.
**CLOSE TOGETHER:** review waiting sales, pending checks, refunds, voids, tax, drawer count, and anything that needs a teammate.

### What the decision cards mean

| Label | Meaning | Your action |
|---|---|---|
| **GO** | The step is approved and the expected result is present. | Continue and record the required ID. |
| **WAIT** | The app is pending, queued, syncing, or waiting for a check/provider. | Do not repeat the action. Record the state. |
| **STOP** | A production label, unknown write, duplicate, secret exposure, or data mismatch is possible. | Pause calmly, keep the guest and records safe, then bring in a teammate. |
| **ASK** | The business decision belongs to Dana or an authorized owner. | It is always okay to ask before saving. |

### Reference shelf

Use the short cards in this SOP during a shift. Use these linked documents when you need the full evidence or approval record:

- [Internal-pilot launch packet](internal-pilot-launch-packet.md) — sign-off, owner forms, run sheets, and evidence index.
- [Dana owner-setup checklist](dana-owner-setup-and-business-approval-checklist.md) — business data and owner approvals.
- [Physical-device test protocol](physical-device-pilot-test-protocol.md) — Android/iPhone/iPad test cases and evidence naming.
- [Staging evidence runbook](staging-evidence-runbook.md) — guarded write and photo workflows.
- [Release checklist](release-checklist.md) — current gates and launch boundaries.
- [Launch readiness](launch-readiness.md) — authoritative readiness decision.
- [Payment flow](payment-flow.md) — payment states and provider limits.
- [App architecture](app-architecture.md) — system and data model context.

<details>
<summary><strong>New employee: your first 15 minutes</strong></summary>

1. Read [the La Posta way](#the-la-posta-way).
2. Identify whether you are Owner, Staff, Consultant/Admin, Tester, or Project Lead.
3. Complete [the opening ritual](#4-open-the-shop-with-confidence) with a trainer.
4. Open `Guide` and read the register and closeout cards.
5. Practice a no-write catalog lookup.
6. Watch an authorized person perform one cash sale.
7. Repeat the cash-sale steps without pressing the final button.
8. Practice the [rescue card](#the-30-second-i-need-a-hand-card).
9. Sign the employee acknowledgment at the end of this SOP.

</details>

<details>
<summary><strong>Owner: your first setup session</strong></summary>

1. Complete the [Dana owner-setup checklist](dana-owner-setup-and-business-approval-checklist.md).
2. Approve prices, photos, policies, hours, and Launch Answers.
3. Claim the owner place and enter the PIN privately.
4. Review the device evidence and guarded staging evidence.
5. Complete the unaided cash/check/refund/void/closeout run.
6. Sign the launch packet only after the evidence index is complete.

</details>

---

## 1. Before we welcome the first guest

La Posta is a warm, customer-first boutique with a simple staff register behind it. Our job is to make every guest feel welcome while keeping every product, payment, and promise accurate. The app uses one shared API and one canonical database. Product stock is tracked through an inventory ledger. Money is stored as integer cents. Tax is calculated by the server and saved with each order.

The current pilot is intentionally narrow:

- Use the canonical staging host only: `https://la-posta-boutique-staging.vercel.app`.
- Use approved staff only.
- Use approved products only.
- Use cash and check tenders only.
- Use synthetic or approved test records.
- Do not enter production data.
- Do not connect a payment provider.
- Do not submit the app to either store.
- Do not tell a customer that a card payment succeeded.

If the app or a person asks you to use a production URL, a live payment account, or a secret that you do not recognize, stop and escalate.

### The La Posta way

1. **Be honest and unhurried.** If you are unsure about a price, policy, stock count, payment status, or customer detail, pause and ask. A thoughtful answer is better than a rushed guess.
2. **Give the app a moment.** Tap a sale button once, breathe, and wait for the result. The system helps protect against duplicate sales, and your calm pace helps too.
3. **Leave a kind paper trail.** Every change should have a clear reason and a record. Keep the receipt number and any related order, payment, movement, refund, void, or closeout ID.
4. **Protect people’s privacy.** Keep PINs, passwords, tokens, database URLs, payment credentials, and real customer data out of notes and screenshots.

---

## 2. Your part of the La Posta team

| Role | Normal responsibility | Do not assume |
|---|---|---|
| Owner | Business approval, owner actions, refunds, voids, prices, stock corrections, final pilot approval | The owner PIN may be shared with staff or the project team |
| Staff | Customer service, approved cash/check sales, reservations, order status, daily operating steps | Staff can refund, void, delete products, or change owner settings |
| Consultant/Admin | Approved operational administration, including owner-level actions where assigned | Consultant access authorizes production changes or payment activation |
| Tester | Evidence collection on an approved staging build/device | A test result proves production readiness |
| Project lead | Release evidence, workflow safety, deployment and escalation | The project lead can approve Dana’s business decisions for her |

Staff invitations and roles are owner-approved. There is no public staff signup. A staff member who cannot perform an action should not work around the permission boundary. Ask an owner or consultant.

---

## 3. Your La Posta app tabs

After staff sign-in, the bottom tab rail contains these areas:

| Tab | Use it for |
|---|---|
| Today | Daily dashboard, blockers, readiness, quick links to Register and Orders |
| Shop | Browse the customer catalog as staff |
| Register | Build a ticket, choose payment method, ring cash/check sales, see waiting sales |
| Orders | Move reservations through preparing, ready, picked up, or cancelled |
| Products | Review prices and stock, edit approved price, adjust inventory with a reason, take/remove photos |
| People | Staff and customer-related records available to the signed-in role |
| Money | Operational Books view, recent sales, refunds, voids, and Daily closeout |
| Faire | Faire-related area; use only if the owner has approved the workflow |
| Payments | Provider connection status; P0 providers remain `not_connected` |
| Guide | The short in-app handbook and P0 boundaries |

If a tab shows an error, give it one calm refresh. If it still does not look right, pause and invite a teammate in. Record the time, tab, message, and whether the guest was affected.

---

## 4. Open the shop with confidence

Use this little opening ritual before the first guest transaction. It helps the whole team begin from the same page.

### 4.1 Device and app check

1. Use the approved device and approved app build.
2. Confirm the device date and time are correct.
3. Confirm the device has enough battery for the shift.
4. Confirm the device is connected to the expected network.
5. Open the app.
6. Read the environment banner.
7. Confirm it says `STAGING` and identifies a development/staging build.
8. Confirm the app opens to the customer Shop/Catalog, not an unknown admin screen.
9. Confirm the API status becomes connected or shows the approved staging state.
10. If the banner says `PRODUCTION`, stop. Do not make a sale.
11. If the banner remains in an unavailable or database-setup state, stop and escalate before doing writes.

### 4.2 Catalog readiness check

1. Open the customer Shop or the staff Shop tab.
2. Confirm the approved catalog is present.
3. Confirm product prices are truthful.
4. Treat `PRICE IN STORE` as a missing price. Never invent a price from memory.
5. Confirm the Turquoise Belt is `$98.90` when it is part of the approved test.
6. Confirm stock appears plausible.
7. If stock or prices look wrong, take a screenshot and stop catalog writes.

### 4.3 Staff session check

1. Open `Staff sign-in` from the customer bottom bar.
2. Enter the staff ID and PIN privately.
3. Do not read the PIN aloud.
4. Do not type the PIN into chat, a ticket, a screenshot note, or a shared document.
5. Confirm the displayed staff name and role.
6. If the role is wrong, sign out and escalate. Do not use another person’s role.
7. Open `Guide` and review the register, receipt, closeout, and out-of-scope notes.
8. Open `Today` and press `Refresh` once.
9. Confirm the dashboard can load before beginning a transaction.

### 4.4 Opening evidence

For a pilot evidence shift, record:

- device model and OS;
- app version/build ID;
- staging host;
- date and time;
- tester name;
- environment-banner screenshot;
- opening dashboard result;
- any blocker and its owner.

Do not include secrets in the evidence.

---

## 5. Welcome every customer

The app opens customer-first. Keep the experience relaxed and inviting. Guests should be able to browse without seeing staff tabs or internal work.

### The La Posta welcome

A few easy phrases make the shop feel relaxed:

- “Welcome in. Take your time looking around.”
- “I would be happy to check that size for you.”
- “Let me make sure I give you the right price.”
- “I am going to check that one detail before I finish this.”
- “Thank you for your patience. I have a teammate helping me confirm it.”
- “Your receipt number is right here. Keep it with you in case we need to look anything up.”

Never promise an answer you do not have. Warmth and accuracy belong together.

### 5.1 Browse the racks together

1. Start on the customer Shop/Catalog screen.
2. Use category filters such as jeans, jackets, boots, tops, sweaters, or accessories when available.
3. Use the search field when the customer gives a product name.
4. Show the product name, size, stock state, and price only as displayed.
5. If the item says `Price in store`, explain that the price has not been published and ask an authorized owner for the price.
6. Do not promise that an unpriced item can be sold at a guessed amount.

### 5.2 Show each piece honestly

A product photo must represent the real item. Do not use a generated image or a photo of a different product.

When showing a customer a product without a photo, say: “This item is in the approved catalog, but its photo is not available yet.” Do not describe a missing photo as a product defect.

### 5.3 Help a guest reserve a piece

A reserve holds the item. The customer pays on pickup.

1. Open the product detail.
2. Confirm the product, size, and visible price state.
3. Select the approved size.
4. Choose the reserve action.
5. Enter only the customer information the workflow requires and the customer has agreed to provide.
6. Review the item and contact details before submitting.
7. Submit once.
8. Record the order number shown after a successful reserve.
9. Tell the customer that the item is held and payment is due on pickup.
10. Do not describe a reserve as a paid sale.

If the customer changes their mind before submission, go back without saving. If the reserve has already been submitted, use the order workflow to cancel it so stock is restored.

### 5.4 Care for an order from hold to pickup

Staff move orders in this sequence:

`new` → `preparing` → `ready` → `picked up`

An order can be cancelled from the appropriate open state. Cancellation restores stock automatically.

1. Open `Orders`.
2. Locate the order number.
3. Confirm the customer and item.
4. Move the order to `preparing` when work begins.
5. Bag the item before marking it `ready`.
6. Mark it `picked up` only when it leaves with the customer.
7. If the order is cancelled, confirm that stock returns and record the reason in the approved notes.
8. Use `Mark paid at pickup` only for an owner-authorized pickup payment workflow. Do not mark an order paid merely because it is ready.

### 5.5 Shipping fulfillment walkthrough

Shipping is an approved order fulfillment value in the API. It is different from pickup and local delivery. In the current pilot, the order record supports `fulfillment: shipping` and the status `shipped`. The app does not currently store carrier, label, tracking number, or shipping charge fields in this workflow.

#### Before creating the order

1. Confirm that Dana has approved shipping for the pilot.
2. Confirm the customer’s name and shipping details through the approved store process.
3. Confirm the exact product, size, quantity, price, and available stock.
4. Do not place a shipping order when the item is unpriced or the address is unclear.
5. Use a synthetic or approved test customer during staging evidence work.

#### Create and prepare the order

1. Create the order with `fulfillment` set to `shipping`.
2. Submit the order once with a unique client reference.
3. Save the order number.
4. Confirm the stock hold appears.
5. Move the order from `new` to `preparing` when the item is being pulled.
6. Match the product name, size, and quantity against the order.
7. Pack the item using the owner-approved materials.
8. Check the shipping details a second time before handing the package to the carrier.

#### Mark shipped and record the handoff

1. Confirm the package has actually been handed to the approved carrier or shipping service.
2. Move the order to `shipped` only after that handoff.
3. Record the order ID, date, operator, and safe evidence filename.
4. Keep carrier and tracking information only in the approved shipping record. Do not put payment credentials or unnecessary personal information into app notes.
5. Do not mark an order `picked_up` for a shipped package.
6. Do not mark the order paid just because it shipped. Shipping status and payment status are separate.

The API accepts `shipped` through `POST /orders/:id/status`. If the current Orders screen does not show a shipping action, do not call an unapproved endpoint manually and do not use a substitute status. Leave the order unchanged, record the order number, and ask the project lead to confirm the supported build before proceeding.

#### Cancellation and failed handoff

If a shipping order is cancelled before shipment, use the approved cancellation action. The API writes a `hold_release` movement and restores the reserved stock. If a package was already handed to a carrier, do not cancel it casually. Ask the owner to reconcile the order, customer communication, and any carrier record.

---

## 6. A calm, confident cash sale

The approved demonstration values are:

| Field | Value |
|---|---:|
| Product | Turquoise Belt |
| Price | $98.90 |
| Tax | $8.16 |
| Total | $107.06 |
| Cash tendered | $110.00 |
| Change | $2.94 |

The actual server response is the source of truth. Do not manually alter the total to match a desired result.

### 6.1 Build the ticket

1. Open `Register`.
2. Confirm the signed-in name and tax rate.
3. Under `Add items`, find the approved product.
4. Select the correct size.
5. Tap `+ Add` once.
6. Review the `Ticket` section.
7. Confirm the product name, size, quantity, subtotal, discount, tax, and total.
8. If the ticket is wrong, use `Remove` and rebuild it. Do not ring the wrong ticket and plan to fix it later.

### 6.2 Customer lookup and discounts

1. Ask the customer for the phone number only when the customer agrees to the lookup.
2. Use `Loyalty lookup by phone`.
3. Tap `Look up` once.
4. Confirm the returned customer is the correct customer before using a reward.
5. Apply a discount only when the owner-approved policy allows it.
6. Do not create a customer or consent record with guessed contact details.
7. Review the new total before choosing a payment method.

### 6.3 Take cash and calculate change

1. Select `Cash`.
2. Read the total aloud to the customer.
3. Receive the cash.
4. Count it once in front of the customer.
5. Enter the tender in `Cash tendered`.
6. Confirm the `Change due` amount.
7. For the approved test, confirm `$110.00` tender and `$2.94` change.
8. Tap `Ring sale — $107.06` once.
9. Wait for the success result.
10. Show the receipt number, which uses the `LP-xxxx` format.
11. Give the customer the correct change.
12. Record the receipt number and IDs required by the shift evidence form.
13. Do not tap Ring sale again if the app is still loading.

A cash sale is paid on the spot. Do not call it pending or card-paid.

### 6.4 If cash is short

If the entered tender is less than the total, the app should reject the sale. Do not force the transaction.

1. Tell the customer the tender is short.
2. Ask for the correct amount or remove an item with the customer’s agreement.
3. Update the ticket.
4. Recheck the total.
5. Ring once.

If the app shows a success despite insufficient cash, stop all further sales and escalate immediately. Record the receipt number without changing the record.

---

## 7. A thoughtful check sale

A check is pending until it clears. It is not cash and it is not a successful card payment.

1. Build and review the ticket.
2. Select `Check`.
3. Enter the check number in the required field.
4. If there is no check number, do not submit.
5. Tap `Ring sale` once.
6. Confirm the payment status is `pending`.
7. Confirm the receipt says check and does not say card paid.
8. Record the check reference and receipt number according to the approved evidence form.
9. Secure the physical check under the shop’s approved procedure.
10. Do not change the status to paid unless the owner-approved process confirms the check cleared.

If a customer asks whether the check is complete, say: “The sale is recorded as a check payment and remains pending until the check clears.”

---

## 8. Payment methods we are not using yet

The Register may display additional methods. Their presence does not mean they are active.

- `Card terminal` is recorded only. It must never be represented as paid.
- `La Posta Payments` is paid only when the provider confirms, and no provider is connected in the current P0 state.
- Stripe, Square, and Clover are intentionally `not_connected`.
- Do not enter card numbers into the app.
- Do not connect a provider without Dana’s separate authorization and provider test plan.
- Do not accept an offline card payment.

If a customer wants to pay by card during this pilot, use the owner-approved alternative. Do not improvise and do not mark a card-terminal record as succeeded.

### 8.1 Payment gateway timeout checklist

The current P0 pilot has no connected Stripe, Square, Clover, or La Posta Payments gateway. The Payments screen should show `Not connected`. If a future approved provider is connected, a timeout must be treated as an unknown result until the order and provider state agree.

1. Keep the guest informed without promising an outcome: “The payment screen needs a moment. I am checking the result before we try anything again.”
2. Do not tap the payment button again.
3. Do not create a second order or a second payment attempt.
4. Record the time, device, app version, order or receipt number, amount, provider, and exact error text.
5. Check the app for an existing order, payment status, receipt, or pending state.
6. Check the owner-approved provider dashboard for a matching attempt. Never enter or record a full card number, security code, PIN, or provider secret.
7. Compare the provider reference with the app’s order or payment record.
8. If the provider shows succeeded but the app is pending or unknown, do not retry. Ask the owner to reconcile the payment before any new attempt.
9. If both systems show failed and no payment was captured, the owner may approve one new attempt after recording the failed reference.
10. If either system disagrees, leave the record unchanged and escalate.
11. Tell the customer whether the result is confirmed, pending, or still being checked. Do not call a timed-out attempt failed just because the screen stopped responding.
12. Attach safe evidence to the incident record and include the final owner decision.

During the current cash/check pilot, a card gateway timeout is outside the approved path. Return to the cash/check rules or use the owner-approved alternative. Never label a manually recorded card-terminal entry as paid.

---

## 9. When the app needs a moment

The sale command carries an idempotency reference. A retry with the same reference should not create a second order, payment, receipt, or inventory movement.

Use this procedure:

1. Tap the action once.
2. Wait for a result for at least the normal network response period.
3. If the screen appears frozen, check the network indicator and the current screen before tapping again.
4. If the app returns an error, record the error text and time.
5. If the app returns success, record the receipt number.
6. Do not submit a new ticket until the first attempt is understood.
7. If a duplicate appears, stop sales and notify the owner/project lead. Do not delete records manually.

For an evidence run, deliberately repeat one controlled request only when the staging-write protocol authorizes it. Confirm exactly one order, payment, receipt, and inventory movement.

---

## 10. Reservations and pickup with care

### 10.1 Create a reserve

1. Confirm the item is available and the customer wants a hold.
2. Review product, size, customer name, and phone.
3. Submit once.
4. Save the order number.
5. Tell the customer payment is due on pickup.
6. Do not label the reserve as paid.

### 10.2 Prepare and mark ready

1. Open `Orders`.
2. Locate the order number.
3. Tap `Mark preparing` when pulling the item.
4. Confirm the correct item and size.
5. Bag the item.
6. Tap `Mark ready`.
7. Keep the order secure until pickup.

### 10.3 Pickup

1. Confirm the order number and customer identity using the approved store process.
2. Confirm the item and amount.
3. Complete the approved cash/check pickup payment path.
4. If the owner authorizes it, use `Mark paid at pickup` only after the payment is properly recorded.
5. Give the item to the customer.
6. Tap `Mark picked up`.
7. Record the receipt or order evidence.

### 10.4 Cancellation

1. Open the order.
2. Confirm it is the correct order.
3. Explain the cancellation if the customer is present.
4. Tap the cancellation action.
5. Confirm stock is restored.
6. Record the reason and order number.

---

## 11. Care for the collection

Only an owner or authorized consultant should change business data. If you notice something that needs attention, thank yourself for catching it and bring it to the owner rather than changing it without approval.

### 11.1 Update an approved price

1. Open `Products`.
2. Find the product.
3. Tap `Edit price / stock`.
4. Confirm the product name and current stock.
5. Enter the owner-approved price.
6. Leave the field blank only when the approved state is `PRICE IN STORE`.
7. Tap `Save price`.
8. Refresh the catalog.
9. Confirm the price changed only on the intended product.
10. Record the approver, date, old state, new state, and evidence filename.

Never copy a price from an old screenshot, legacy HTML page, or memory.

### 11.2 Keep the stock story accurate

1. Open `Products`.
2. Open the correct product.
3. For approved incoming stock, use `Receive approved stock` and enter a positive whole-number quantity.
4. For damage, correction, or recount, use `Adjust stock` with a signed whole-number change.
5. Enter a clear reason. A reason is required for every stock change.
6. Tap the selected action once.
7. Wait for the `Stock updated` confirmation.
8. Check the ledger.
9. Confirm the balance after the movement.
10. Keep the source document or physical count that supports the change.

Do not use a stock adjustment to hide a sale, refund, or void. Those actions must use their own workflow.

### 11.3 Inventory synchronization with the latest API

La Posta does not use a separate background inventory-sync button. The inventory ledger is the source of truth. The latest API adds a dedicated receiving route and keeps ledger reads separate from stock changes:

- `POST /inventory/receive` adds received units.
- `POST /inventory/adjust` records damage, correction, or recount corrections.
- `GET /inventory/movements?productId=` reads the movement ledger newest first.
- Sales, full refunds, voids, order holds, and cancelled order holds write their own ledger movements. Do not recreate those movements with a manual adjustment.

Use this reconciliation walkthrough whenever stock arrives, a count changes, or a device appears out of date:

1. Open `Products` and identify the exact product.
2. Note the displayed stock before making a change.
3. For new stock received from an approved source, use the receiving workflow. The API request is `POST /inventory/receive` with `productId`, a positive whole-number `qty`, and an optional reason. Supply one stable `clientRef` for the receiving document or scan; retrying that same reference returns the original movement instead of adding stock again.
4. For damage, correction, or recount, use `POST /inventory/adjust` with `productId`, signed `qtyDelta`, `kind`, and a clear reason.
5. Submit the movement once and wait for `balanceAfter` or the app’s `Stock updated` confirmation. If the network result is unclear, retry with the same `clientRef`; do not create a new reference for the same receiving event.
6. Read `GET /inventory/movements?productId=` and confirm the new movement is present.
7. Compare the ledger balance with the product’s displayed stock.
8. Keep the receiving document, count sheet, or approved source record with the evidence.
9. If the ledger and catalog disagree, do not add another adjustment to make the number look right. Pause inventory writes and ask the owner or project lead.
10. Confirm that a sale, refund, void, hold, or hold release was not accidentally duplicated before making any correction.

A successful movement response is not permission to ignore a ledger mismatch. The record must explain why the stock changed and which person approved or performed it.

### 11.4 Removing a product is an owner decision

Delete is restricted to the owner or consultant. Do not delete a product to correct a price or stock mistake. Past sales keep their records, but deletion can affect catalog operations. Ask the project lead before any deletion during the pilot.

### 11.5 Take a beautiful, truthful product photo

Use only a real product and an owner-approved device.

#### Before taking the photo

- Clean the camera lens.
- Put the product on a plain, uncluttered surface.
- Use even light.
- Avoid strong backlighting.
- Remove unrelated products from the frame.
- Confirm the product name and size.
- Do not include a customer, customer document, receipt, address, phone number, PIN, or payment information.
- Do not use a photo of a similar product.

#### Photo composition

Take at least one clear photo that shows:

- the whole item;
- the color and main material;
- distinctive details such as embroidery, fringe, turquoise, hardware, or wear;
- the item centered with small margins;
- no fingers covering the product;
- no motion blur;
- no severe glare;
- no unrelated background text.

For clothing, hang the item straight or lay it flat without hiding its shape. For footwear, show both the overall shape and the sole or distinctive hardware when needed. For small accessories, place them close enough to see the detail without losing the full object.

#### Capture in the app

1. Open `Products`.
2. Open the correct product.
3. Read the product name again.
4. Tap `Take product photo`.
5. Grant camera permission only on an owner-authorized device.
6. Frame the item.
7. Wait for the camera to be ready.
8. Tap `Capture and save` once.
9. Wait for `Saving photo…` to finish.
10. Confirm the photo appears on the product.
11. Leave and reopen the product.
12. Confirm the photo reloads.
13. Record the evidence filename and product ID.

The app compresses the photo and rejects a photo that is too large. If it says the photo is too large, move closer, improve the framing, and retake it. Do not repeatedly submit the same oversized photo.

#### Remove a photo

1. Confirm the product before removing anything.
2. Tap `Remove photo`.
3. Wait for completion.
4. Reopen the product.
5. Confirm the photo is gone.
6. Record the reason and evidence.

Do not remove a real approved photo just to test the button in production. Photo write/reload/remove testing belongs in staging.

---

## 12. Money care: refunds, voids, and closeout

The `Money` tab is operational reporting. It is not full accounting.

### 12.1 Review sales

1. Open `Money`.
2. Set the start and end dates.
3. Review Sales, Expenses, Refunds, and Tax collected.
4. Remember that tax collected is set aside. It is not profit.
5. Review recent sales by receipt number, method, payment status, and order status.
6. Use `Refresh` after a completed staging test.
7. Do not treat a report as proof that a payment provider is connected.

### 12.2 Refund

Refunds require an owner or consultant role.

1. Open `Money`.
2. Find the correct receipt.
3. Match the customer, item, amount, and payment status.
4. Tap `Refund`.
5. Enter the approved refund amount.
6. Confirm the amount is at least `$0.01` and no more than the sale total.
7. Tap `Confirm` once.
8. Wait for the `Refunded` result.
9. Confirm the sale status and inventory policy.
10. Record the refund ID, receipt number, amount, reason, and evidence.

If the wrong receipt is selected, cancel before confirming. If the refund has succeeded, do not repeat it. Escalate with the refund ID.

### 12.3 Void

Voids require an owner or consultant role.

1. Open `Money`.
2. Find the correct sale.
3. Confirm the receipt number and item.
4. Tap `Void`.
5. Read the confirmation text.
6. Confirm only when the owner-approved reason is correct.
7. Wait for the result.
8. Confirm stock is restored once.
9. Confirm the void is excluded from closeout totals.
10. Record the void and movement evidence.

A void is not a substitute for a refund when the business policy requires a refund. Ask the owner if you are unsure.

### 12.4 Daily closeout

Closeout is in `Money` → `Daily closeout`.

1. Stop new sales before counting.
2. Open `Money`.
3. Tap `Daily closeout`.
4. Confirm the date and sale count.
5. Review totals by method.
6. Review refunds.
7. Review `Tax collected (set aside)`.
8. Review `Net`.
9. Review the count of voided sales. Voided sales are excluded from totals.
10. Count the physical cash drawer away from interruptions.
11. Enter the count in `Cash counted`.
12. Read the result:
    - `Drawer balances` means counted cash matches expected cash.
    - `Over by` means more cash is present than expected.
    - `Short by` means less cash is present than expected.
13. If the drawer does not balance, count it again.
14. Compare against receipts and approved cash movements.
15. Do not alter records to force a balance.
16. Record the closeout result and any discrepancy.
17. Escalate unresolved discrepancies to the owner before ending the shift.

---

## 13. When the connection takes a little break

P0 offline support is limited. Cash/check queue design exists. Full sync is not a general offline feature. Offline card acceptance is not allowed.

### 13.1 When the network is unavailable

1. Do not attempt a card or provider payment.
2. Confirm the customer’s payment method is cash or check.
3. Build the ticket normally.
4. Tap `Ring sale` once.
5. If the app reports no connection, read the message.
6. For a cash/check sale, the app may show `Waiting to send` and securely store the sale on the device.
7. Tell the customer the sale is waiting to send. Do not call it fully posted until it syncs.
8. Record the waiting state and the time.
9. Do not uninstall the app or clear app storage.
10. Do not ring the same sale again with a new ticket.

The queue is limited. If the app says the device has 25 waiting sales, reconnect before ringing another offline sale.

### 13.2 When the network returns

1. Return to the Register.
2. Confirm the waiting-sales count.
3. Tap `Sync waiting sales` once, or bring the app to the foreground so the approved sync runs.
4. Wait for the result.
5. Confirm the queue is empty or that the remaining item has a clear error.
6. Confirm each waiting sale has one receipt and one inventory movement.
7. If the app says a waiting sale needs review, stop and escalate.
8. Never create a replacement sale until the original queue item is resolved.

### 13.3 If the device restarts during an unfinished sale

1. Reopen the app.
2. Do not rebuild and submit the ticket immediately.
3. Check `Waiting to send`.
4. Check `Money` or `Orders` if the session is available.
5. Search for the original receipt or client reference in the evidence record.
6. If the original sale succeeded, do not submit another.
7. If the original sale is waiting, sync it.
8. If there is no clear state, stop sales on that device and escalate.

---

## 14. When something feels off

Unexpected moments happen in every shop. Use this gentle sequence:

1. **Pause kindly.** Keep your hands off the button for a moment.
2. **Care for the guest.** Keep the item, cash, check, or receipt secure and let them know you are checking something.
3. **Read the exact message.** Ask a teammate to look with you if that helps.
4. **Capture safe evidence.** Take a screenshot without secrets or real customer data.
5. **Write down the helpful identifiers.** Receipt, order, payment, movement, refund, void, closeout, or client reference.
6. **Check whether the first action finished.** Look for a receipt, status change, or queue entry before trying again.
7. **Invite the owner or project lead in.** Use the friendly escalation template below.
8. **Do not invent a workaround.** A handwritten note can help us remember, but it does not replace the controlled transaction.

### Decision tree: the app is blank, stuck, or loading

- Is the environment banner visible?
  - **No:** close and reopen once. If still blank, stop and escalate.
  - **Yes:** continue.
- Does the banner say `PRODUCTION`?
  - **Yes:** stop all writes immediately and escalate.
  - **No:** continue.
- Does it say API unavailable or database setup required?
  - **Yes:** do not make pilot writes. Record the time and screenshot.
  - **No:** continue.
- Is the device online?
  - **No:** use the offline cash/check procedure only.
  - **Yes:** tap `Refresh` once.
- Did the error remain?
  - **Yes:** stop and escalate with the exact text.
  - **No:** continue and record the recovery.

### Decision tree: sale button was tapped twice

1. Stop.
2. Do not submit a third time.
3. Check whether a receipt number appeared.
4. Check whether the ticket cleared.
5. Check `Money` for one matching sale.
6. If there is one sale, retain the receipt and continue.
7. If there are two sales, stop the shift and contact the owner/project lead. Do not void one until the correct record is identified.
8. If there is no result, check `Waiting to send` before trying again.

### Decision tree: the wrong price appears

1. Do not ring the sale.
2. Check whether the product is actually approved and priced.
3. If the item should be `PRICE IN STORE`, do not enter a number.
4. Capture a screenshot.
5. Ask Dana or the authorized owner for written approval.
6. An authorized person updates the price in `Products`.
7. Refresh the catalog and recheck.

### Decision tree: the wrong stock appears

1. Do not manually subtract or add stock to make the screen look right.
2. Check recent sales, refunds, voids, and reservations.
3. Check the inventory ledger.
4. If there is a real receiving, damage, correction, or recount event, an authorized user enters the whole-number adjustment with a reason.
5. If the cause is unclear, stop inventory writes and escalate.

### Decision tree: a customer says they were charged twice

1. Do not promise a refund immediately.
2. Ask for the receipt number, not a card number.
3. Check `Money` for duplicate receipts.
4. Check whether one attempt is queued or pending.
5. Record the customer’s report and the exact receipt/payment statuses.
6. Escalate to the owner/project lead.
7. Do not run a second refund or void without identifying the correct record.

### Decision tree: a check is missing a check number

1. Do not submit the check sale.
2. Tell the customer the check number is required for the record.
3. Enter it only when the customer provides it.
4. Confirm the final payment status is pending.
5. If the app allows a missing check number, stop and report the defect.

### Decision tree: a refund or void is unavailable

- Confirm the signed-in role.
- Confirm the sale is the correct sale.
- Confirm the sale is not already refunded or voided.
- If the user is staff, ask an owner/consultant.
- If the user is owner/consultant and the button still fails, record the error and do not edit the database manually.

### Decision tree: a product photo will not save

1. Confirm camera permission is granted.
2. Confirm the camera is ready.
3. Clean the lens and retake a clear photo.
4. Move closer and reduce the image size if the app says the photo is too large.
5. Confirm the API is connected.
6. Do not use a different product photo as a workaround.
7. If the photo saved but does not reload, record the product ID and stop further photo changes.

### Decision tree: the drawer is short or over

1. Count the drawer again.
2. Confirm the date and closeout range.
3. Confirm cash receipts and change amounts.
4. Check for a pending check mistakenly counted as cash.
5. Check for a void or refund counted incorrectly.
6. Record the difference.
7. Escalate to the owner.
8. Do not edit or delete sales to force the drawer to balance.

---

## 15. Bring in a teammate

### Bring in help right away

- The banner says `PRODUCTION`.
- A production URL or production record appears.
- A card payment appears as succeeded without an approved provider test.
- The app may have created a duplicate sale.
- A customer’s private information appears in the wrong account.
- A PIN, token, payment credential, or database URL may have been exposed.
- The drawer discrepancy cannot be explained.
- A refund, void, or inventory restoration may have happened twice.
- The app reports a database setup or schema problem.

### Bring in help before the next save

- A product price is missing or disputed.
- Stock is unclear.
- A photo is wrong or missing.
- A reservation status is unclear.
- A waiting offline sale will not sync.
- A device cannot complete a required test.
- A required owner approval is missing.

### Friendly help-request template

```text
La Posta teammate help request
Date/time:
Tester/operator:
Device and OS:
App build:
Current tab/screen:
Environment banner:
Exact error text:
What was being attempted:
Did the app show success, pending, waiting, or no result?
Receipt/order/payment/movement/refund/void/closeout ID:
Customer impact:
Screenshot/evidence filename:
What I did after the issue:
What I did not do:
What I need from my teammate:
Requested decision:
```

Do not attach secrets. Redact customer phone numbers, addresses, PINs, tokens, and payment details.

---

## 16. Device welcome and evidence

The device gate is separate from source validation. An APK build, web export, simulator, or hosted emulator does not prove a physical-device workflow.

For each Android, iPhone, or iPad session, record:

- make and model;
- OS version;
- app version/build ID;
- package or bundle ID: `com.laposta.boutique`;
- staging API host;
- install time;
- tester;
- network condition;
- test case ID;
- result;
- screenshot or recording filename;
- relevant synthetic record IDs;
- failure and next action.

Use the detailed matrix in [physical-device-pilot-test-protocol.md](physical-device-pilot-test-protocol.md). At minimum, cover clean install, staging banner, restart, update, reinstall, catalog, price truth, camera/photo, login, role permissions, cash, check, receipt truth, duplicate tap, refund, void, closeout, offline/reconnect, interrupted work, and Dana’s unaided workflow.

### Android-specific evidence

- Confirm the APK package is `com.laposta.boutique`.
- Test Android back behavior around confirmations.
- Test camera permission.
- Test secure session persistence.
- Record network and permission states.
- Do not substitute the hosted AVD result for the physical Android result.

### iOS-specific evidence

- Use a signed development build on the physical device.
- Confirm the bundle ID is `com.laposta.boutique`.
- Test camera permission and secure storage.
- Record Face ID/passcode result only; never record a passcode.
- Test background/resume without duplicating unfinished work.
- Test iPad layout if iPad is in scope.
- Do not substitute simulator evidence for physical iPhone/iPad evidence.

---

## 17. Pilot evidence, together

The project lead or authorized tester runs guarded staging-write workflows. Ordinary employees do not create arbitrary staging writes.

### 17.1 Cash/check, refund, void, and closeout evidence

1. Open the staging write-evidence workflow.
2. Select the approved staging branch and canonical staging host.
3. Confirm the workflow’s write confirmation is exactly the required value.
4. Start the workflow only after the owner/project lead approves the run.
5. Retain the sanitized artifact.
6. Record workflow URL, run ID, commit SHA, artifact URL, conclusion, and verifier output.
7. Confirm the synthetic records were immediately voided or otherwise cleaned according to the workflow.
8. Confirm post-run invariants are clean.

### 17.2 Photo evidence

1. Open the staging photo-evidence workflow.
2. Confirm the canonical staging host and explicit write confirmation.
3. Run the workflow.
4. Retain the sanitized artifact.
5. Confirm the synthetic photo was written, reloaded, verified, and removed/restored exactly.
6. Still run physical camera evidence separately.

### 17.3 Backup and restore evidence

1. Identify the staging database without printing its URL.
2. Create a custom-format dump outside the repository.
3. Record the SHA-256 checksum.
4. Restore into a clean disposable target.
5. Run the invariant script.
6. Confirm one business, 11 products, 81 units, one priced variant, `$890.10` priced retail value, and seven required tables.
7. Compare source and restored counts/checksums.
8. Destroy or expire the disposable target.
9. Store only sanitized evidence.

---

## 18. Friendly shift checklists

### Opening: ready to welcome guests

- [ ] Approved device and build.
- [ ] Correct date/time and battery.
- [ ] Network checked.
- [ ] `STAGING` banner confirmed.
- [ ] API state checked.
- [ ] Catalog loaded.
- [ ] Prices and stock look truthful.
- [ ] Staff role confirmed.
- [ ] Guide reviewed.
- [ ] Today refreshed.
- [ ] Opening evidence recorded.

### Before each sale: make it feel easy

- [ ] Correct product and size.
- [ ] Correct approved price state.
- [ ] Customer and loyalty lookup confirmed, if used.
- [ ] Payment method confirmed.
- [ ] Total reviewed.
- [ ] One deliberate tap planned.

### After each sale: leave the guest cared for

- [ ] Receipt number shown.
- [ ] Payment status truthful.
- [ ] Cash change counted, if cash.
- [ ] Check number recorded, if check.
- [ ] Customer receives the correct item/receipt.
- [ ] Evidence ID recorded when required.

### Closing: leave tomorrow a kind handoff

- [ ] No unfinished customer transaction remains.
- [ ] Waiting sales reviewed.
- [ ] Pending checks identified.
- [ ] Refunds and voids reviewed.
- [ ] Closeout opened.
- [ ] Drawer counted twice if needed.
- [ ] Over/short difference recorded.
- [ ] Tax set-aside reviewed.
- [ ] Closeout ID recorded.
- [ ] Unresolved issues escalated.
- [ ] Device secured.
- [ ] No secret appears in notes or screenshots.

---

## 19. Complete walkthrough with pictures

Use this walkthrough during training or a staging evidence run. The pictures are process diagrams and a real staging-build image. They show the safe order of work without implying that a provider, carrier, or production environment is active.

### Picture 1: shipping fulfillment

![Shipping fulfillment flow from shipping request through shipment handoff](/home/ubuntu/la-posta-pr5-integration/docs/demo/fulfillment-inventory-payment-walkthrough.png)

**Walk it from left to right:** create the order with shipping fulfillment, confirm the hold, prepare and pack the item, then mark it shipped only after the carrier handoff. If the shipping action is not visible in the current build, pause and escalate rather than choosing a different status.

### Picture 2: inventory and payment state

![Inventory ledger reconciliation and payment timeout decision flow](/home/ubuntu/la-posta-pr5-integration/docs/demo/inventory-payment-timeout.png)

**Walk it from left to right:** read the current state, write the correct inventory movement, read the ledger, then handle payment based on a confirmed state. A timeout is an unknown result. It is not permission to retry.

### Picture 3: the real staging-build storefront

![La Posta staging storefront showing the development banner and customer-facing catalog](/home/ubuntu/la-posta-pr5-integration/docs/demo/app-demo-final.png)

The gold banner identifies the staging build. The customer-facing catalog shows the approved storefront experience. Staff work stays behind the staff sign-in and should not be demonstrated as a production checkout.

### Training run: one complete shipping-and-inventory rehearsal

1. Use the canonical staging host and an approved test device.
2. Confirm the banner says staging and that the device is online.
3. Choose one priced, approved product with known stock.
4. Create one shipping order with a unique client reference.
5. Capture the order ID and confirm the hold movement.
6. Move the order to `preparing`.
7. Reconcile the product through `GET /inventory/movements?productId=`.
8. Pack the test item without using a real customer address or payment credential.
9. If the build supports it, move the order to `shipped`. Otherwise stop at `ready` and record the missing action as a build gap.
10. If a payment screen times out, do not retry. Complete the timeout checklist and escalate.
11. If the rehearsal is cancelled, confirm the `hold_release` movement restores stock.
12. Save the screenshots, timestamps, order ID, movement IDs, and final owner decision in the evidence packet.

This rehearsal is a staging test. It does not authorize production writes, live gateway activation, carrier purchases, App Store submission, Google Play submission, or public launch.

---

## 20. What we are saving for a later chapter

These are separate, later-authorized activities:

- live Stripe, Square, or Clover processing;
- live card charges or refunds;
- App Store submission;
- Google Play submission;
- production migration or production writes;
- public launch;
- full offline card acceptance;
- full accounting or tax filing;
- AI product intake without Dana approval;
- unsupervised deletion of catalog records;
- use of real customer data for testing.

The app may expose a surface for a later workflow. That does not mean the workflow is approved or connected.

---

## 21. Welcome and sign-off

### New employee acknowledgment

I have read this La Posta team guide. I understand that I can pause and ask when I do not know the correct price, payment state, inventory action, customer record, or recovery step. I understand that I protect private information and ask for help instead of improvising around permission boundaries.

**Employee:** ______________________________  **Date:** __________

**Trainer:** ________________________________  **Date:** __________

### Owner approval

I approve this SOP for the current restricted staging pilot scope. I understand that it does not authorize production writes, live card payments, store submission, or public launch.

**Owner:** __________________________________  **Date:** __________

**Project lead:** ____________________________  **Date:** __________

### SOP change log

| Version | Date | Change | Approved by |
|---|---|---|---|
| 1.0 | __________ | Initial P0 operations SOP | |
| 1.1 | 2026-12-15 | Added shipping fulfillment, latest inventory ledger receiving/reconciliation steps, payment timeout checklist, and visual walkthrough | |
