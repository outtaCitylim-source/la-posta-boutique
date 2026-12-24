# La Posta app: simple run and maintenance guide

## What this project is

La Posta is a small-business shop app with:

- A backend API.
- A Postgres database for staging.
- A mobile app for staff.
- A product catalog.
- Inventory movements.
- Cash and check sales.
- Receipts, refunds, voids, and daily closeout.
- Staff login and role permissions.

The current work is for the internal staging pilot. Production and public launch are not approved.

The current branch is `integration/pr5-main`. The latest implementation commit is `30158bc`.

## The three places you will use

### 1. The project folder

The project folder is:

```text
/home/ubuntu/la-posta-pr5-integration
```

Open a terminal and enter it:

```bash
cd /home/ubuntu/la-posta-pr5-integration
```

### 2. The API

The API is the backend. It handles products, inventory, sales, staff access, and business rules.

The local API normally runs at:

```text
http://localhost:3000
```

### 3. The mobile app

The mobile app is in:

```text
/home/ubuntu/la-posta-pr5-integration/apps/mobile
```

It uses Expo. Expo can open the app in a browser, simulator, or development build when those tools are available.

## First-time setup

Use Node.js 22 for this project.

From the project folder, install the backend dependencies:

```bash
cd /home/ubuntu/la-posta-pr5-integration
npm install
```

Install the mobile dependencies:

```bash
cd /home/ubuntu/la-posta-pr5-integration/apps/mobile
npm install
```

Return to the project folder when finished:

```bash
cd /home/ubuntu/la-posta-pr5-integration
```

Do not create a production database connection for local testing.

Without `DATABASE_URL`, the API uses its seed-backed in-memory store. That is useful for local demonstrations. Data in that mode is temporary and disappears when the process stops.

## Start the backend for a local demonstration

Open Terminal 1:

```bash
cd /home/ubuntu/la-posta-pr5-integration
npm run dev
```

Leave that terminal open.

Test that the API is running from Terminal 2:

```bash
curl -sS http://localhost:3000/api/v1/health | jq .
```

You should receive JSON. If the command says the server cannot connect, return to Terminal 1 and check the error.

The local API does not need a real database for a basic demonstration. It uses the approved seed data, including 11 products and 81 units.

## Start the mobile app

Open Terminal 3:

```bash
cd /home/ubuntu/la-posta-pr5-integration/apps/mobile
npm run start
```

Expo will show a development menu. Use the option that matches your setup:

- Press `w` for a web preview.
- Press `a` for an Android emulator or connected Android device.
- Press `i` for an iOS simulator on macOS with Xcode installed.
- Scan the QR code with Expo Go only when the project configuration allows it.

The mobile app must point to the same API you want to demonstrate. For a local demonstration, configure the mobile environment with the local API base URL. For the staging demonstration, use the approved staging API URL:

```text
https://la-posta-boutique-staging.vercel.app
```

Never point a development build at production.

## The safest presentation order

Use this order when showing the project to someone.

### Step 1: Explain the purpose

Say:

> This is the internal La Posta shop system. It gives staff one place to manage products, inventory, cash and check sales, receipts, and daily closeout. The current version is connected to staging only.

### Step 2: Show the project structure

Show these folders:

```text
api/        Backend API
apps/mobile Mobile staff app
db/        Database schema
scripts/   Run, test, verification, and migration scripts
docs/      Contracts, SOPs, and launch evidence
```

The folder is actually named `api/`; the display above should be read as:

```text
api/       Backend API
```

### Step 3: Show the product catalog

Open the Products screen.

Explain:

- The catalog contains approved products.
- A product without an approved price stays unpriced.
- The app never invents a price.
- Stock is calculated from inventory movements.

The approved priced demonstration item is the Turquoise Belt:

```text
Price: $98.90
Tax: $8.16
Total: $107.06
Tendered: $110.00
Change: $2.94
```

### Step 4: Show receiving stock

Open a product and use **Receive approved stock**.

Enter:

- A positive whole-number quantity.
- A shipment, invoice, or approved receiving reference.

Tap **Record received stock**.

Explain:

> Receiving is its own inventory action. It creates a first-class `receiving` ledger movement. If the request must be retried, the same client reference prevents the stock from being added twice.

### Step 5: Show the ledger

Open the product’s inventory movements.

Point out:

- The movement type is `receiving`.
- The quantity change is visible.
- The reason is recorded.
- The balance after the movement is shown.

### Step 6: Show corrective inventory work

Use **Corrective adjustment** only for:

- Damage.
- Correction.
- Recount.

Use a signed quantity such as `-1` or `+2` and enter a clear reason.

Do not use a corrective adjustment to hide a sale, refund, void, or shipment receipt.

### Step 7: Show a cash sale

Use the approved priced product.

Show that:

- The total is calculated by the server.
- Cash records as succeeded.
- Change is calculated.
- Stock decreases through the ledger.
- The receipt is truthful.

### Step 8: Show a check sale

Use a synthetic check number.

Explain:

- A check number is required.
- A check payment remains `pending`.
- The app does not claim that the check has cleared.

### Step 9: Show closeout

Open daily closeout and explain that it summarizes the day’s recorded activity by payment method.

Do not use live customer information or real payment credentials for a demonstration.

## The commands to run before showing code changes

From the project folder, run:

```bash
npm test
```

This runs the API test suite.

Run the type checker:

```bash
npm run typecheck
```

Run the full local pilot verification:

```bash
npm run pilot:verify
```

A successful result ends with:

```text
RESULT: SOURCE READY
```

`SOURCE READY` means the code and local checks passed. It does not mean that physical-device testing, owner approval, backup and restore, or deployed staging probes are complete.

Check the migration script syntax:

```bash
node --check scripts/migrate-inventory-receiving.mjs
```

Check for whitespace errors:

```bash
git diff --check
```

## The current receiving feature

The receiving request is:

```http
POST /api/v1/inventory/receive
```

Example body:

```json
{
  "productId": 8,
  "qty": 2,
  "reason": "Approved shipment STAGING-001",
  "clientRef": "staging-receive-001"
}
```

The first successful request returns a movement and:

```json
"duplicate": false
```

A retry with the same `clientRef` returns the original movement and:

```json
"duplicate": true
```

The retry must use the same reference. A new reference is treated as a new receiving event.

## How to deploy the application to staging

The normal sequence is:

1. Make the code change on `integration/pr5-main`.
2. Run `npm test`.
3. Run `npm run typecheck`.
4. Run `npm run pilot:verify`.
5. Review the changed files.
6. Commit the change.
7. Push the integration branch.
8. Wait for the staging deployment.
9. Confirm the deployment commit.
10. Run a read-only health check.
11. Run a controlled staging probe with an approved staff account and synthetic data.
12. Save the evidence.

The branch command is:

```bash
git switch integration/pr5-main
```

Check the branch before making changes:

```bash
git branch --show-current
git status --short
```

Push the branch after committing:

```bash
git push origin integration/pr5-main
```

Do not push these changes directly to `main`.

## How to run the inventory database migration

The migration is for the approved staging database only.

Before running it:

1. Confirm the database is staging.
2. Take a backup.
3. Rehearse the migration against a disposable restored database.
4. Confirm the rehearsal succeeded.
5. Run the migration against staging.

Run it with:

```bash
DATABASE_URL="$STAGING_DATABASE_URL" npm run migrate:inventory
```

The migration adds:

- `inventory_movements.idempotency_key`.
- First-class `receiving` and `recount` movement kinds.
- A business-scoped unique index for non-null idempotency keys.

The migration does not relabel historical movements.

Do not run this command with a production URL.

## How to maintain the app every time you change code

Use this short routine:

```bash
cd /home/ubuntu/la-posta-pr5-integration
git status --short
npm test
npm run typecheck
npm run pilot:verify
git diff --check
```

If any command fails:

1. Read the first error.
2. Do not deploy.
3. Fix one problem at a time.
4. Run the failed command again.
5. Run the full routine again after the fix.

Keep source files and generated files separate. The repository tracks TypeScript source files. Verification can temporarily generate compiled JavaScript files. Review the status before committing and do not commit generated changes unless the repository convention specifically requires them.

## How to update the mobile app safely

Change mobile code under:

```text
apps/mobile/src/
```

After a mobile change, run:

```bash
cd /home/ubuntu/la-posta-pr5-integration/apps/mobile
npm run typecheck
npx expo config --json
npx expo export --platform web
```

Then return to the root and run:

```bash
cd /home/ubuntu/la-posta-pr5-integration
npm run pilot:verify
```

The mobile app must keep these rules:

- No PINs or tokens in source code.
- No production API URL in staging configuration.
- No invented prices.
- No card payment activation.
- No direct database access from the mobile app.

## How to read common problems

### The API will not start

Check that you are in the root folder:

```bash
pwd
```

It should end with:

```text
la-posta-pr5-integration
```

Then run:

```bash
npm install
npm run dev
```

### The health check cannot connect

Make sure Terminal 1 is still running `npm run dev`.

Use:

```bash
curl -sS http://localhost:3000/api/v1/health | jq .
```

### The mobile app shows the wrong data

Check the API base URL. The mobile app and the API must point to the same environment.

Use staging for the staged presentation. Use localhost only when the local API is running and the mobile device can reach the development computer.

### Receiving says the request is a duplicate

That usually means the same `clientRef` was already accepted. Check the movement ledger. Do not create a new reference until you confirm whether it is a new shipment.

### Stock does not match the physical count

Stop entering more adjustments. Check the inventory ledger. Confirm that a sale, refund, void, hold, or receiving event was not entered twice. Ask the owner or project lead before correcting the number.

### A product cannot be sold

The product probably has no approved price. Enter the approved price through the product workflow. Never type a price into a sale request to bypass the rule.

### The migration fails

Do not keep retrying against an unknown database. Save the error, confirm the database environment, restore the backup into a disposable database, and inspect the failing schema or index condition.

## Daily operator checklist

Before opening:

- [ ] Confirm the app is pointed at the approved environment.
- [ ] Confirm the staff account works.
- [ ] Confirm the product catalog loads.
- [ ] Confirm stock looks reasonable.
- [ ] Confirm no payment account was connected without approval.

During work:

- [ ] Use only approved products and prices.
- [ ] Record every stock change with a reason.
- [ ] Use receiving for incoming stock.
- [ ] Use the same `clientRef` when retrying an uncertain receiving request.
- [ ] Use cash or check only for the internal pilot.
- [ ] Do not enter live customer data into a demonstration.

Before closing:

- [ ] Review inventory movements.
- [ ] Review sales and payment states.
- [ ] Run daily closeout.
- [ ] Record anything that needs correction.
- [ ] Report problems before making additional corrective entries.

## What is still required before wider use

The application is source- and test-ready. Before wider pilot use, complete these staging tasks:

- [ ] Backup the staging database.
- [ ] Rehearse the migration in a disposable database.
- [ ] Run the migration in staging.
- [ ] Deploy the application to staging.
- [ ] Capture a deployed receiving request and duplicate retry.
- [ ] Test receiving on a physical Android device.
- [ ] Test receiving on a physical iPhone.
- [ ] Complete backup and restore evidence.
- [ ] Obtain owner approval for the restricted pilot.

Public launch, production writes, live payment activation, App Store submission, and Google Play submission remain outside the approved scope.
