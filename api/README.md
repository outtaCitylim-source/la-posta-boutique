# La Posta API (P0 — staging)

Vercel serverless API for La Posta Boutique, implementing
[`docs/api-contract.yaml`](../docs/api-contract.yaml) exactly. P0 only:
no multi-client SaaS, no live Stripe, no public launch, no production writes.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000/api/v1/health
npm test           # node:test suite (23 tests)
npm run typecheck  # tsc --noEmit
```

Without `DATABASE_URL` the API runs on the seed-backed in-memory store:
11 products / 81 units from `db/seed-approved.json`, per-instance state,
forgotten on restart. **Staging/demo only — never production.**

## Deploy to Vercel

Project creation is a separate step (not done here). Once a Vercel project
exists for this repo:

1. `vercel link` / import the repo in the Vercel dashboard.
2. Set env var `DATABASE_URL` to a Postgres connection string (Vercel
   project settings → Environment Variables). No other env vars are needed.
3. `DATABASE_URL=... npm run migrate` — applies `db/schema.sql` once.
   (Auxiliary tables — tasks, signups, faire orders, holds, alerts,
   expenses — are created by the API on first use.)
4. Deploy. `vercel.json` pins Node 22 for `api/**`.

Without `DATABASE_URL` a deployment still boots (memory store) but is
per-instance and loses writes — staging/demo only.

## Env vars

| Name | Required | Purpose |
| ---- | -------- | ------- |
| `DATABASE_URL` | No (yes for shared state) | Postgres connection string. Read from the environment only; never hardcoded, never committed. |
| `PORT` | No | Local dev server port (default 3000). |

No secrets, PINs, invite codes, or tokens live in this repo. A private
one-time, expiring invite code must be provisioned for the staff place before
the user can set a PIN through `POST /auth/staff/claim`. The code is stored
only as a SHA-256 digest and the PIN as a scrypt hash.

## Auth

Bearer token from `POST /auth/staff/claim` (one-time invite code plus a 4–8 digit PIN,
30-day token) or `POST /auth/staff/login`. Every endpoint except `GET
/health`, `POST /auth/staff/claim`, `POST /auth/staff/login`, and `POST
/signups` requires a staff token. `business_id` is always 1, enforced
server-side — never trust the request body.

Roles: `owner` / `staff` / `consultant`. Owner/consultant only:
refund, void, settings, business update, product delete, audit events,
devices, staff invite/activate. Staff may ring sales and adjust inventory
(with a reason). Every money/role/settings action writes an audit event.

## Endpoints (all under `/api/v1`)

| Route | Notes |
| ----- | ----- |
| `GET /health` | Public. `{ok, businessId: 1, mode}` |
| `POST /auth/staff/claim` | Claim an invited place with a one-time invite code and PIN (401 invalid/expired; 409 if claimed) |
| `POST /auth/staff/login` | PIN login + optional device registration |
| `POST /auth/staff/logout` | Revokes the token |
| `GET /staff`, `POST /staff` | List / invite (owner only) |
| `POST /staff/:id/active` | Owner only; last active owner protected |
| `GET /products`, `POST /products` | Catalog incl. hidden; `priceCents: null` = unpriced |
| `DELETE /products/:id` | Owner/consultant only |
| `POST /products/:id/photo`, `DELETE /products/:id/photo` | `imageKey` accepts an HTTPS URL or a bounded `data:image/jpeg|png;base64,...` value; writes `media_assets` |
| `POST /inventory/adjust` | Signed delta + reason (`receiving`/`damage`/`correction`/`recount`) |
| `POST /inventory/receive` | Stock receiving |
| `GET /inventory/movements?productId=` | Ledger, newest first; balances to stock |
| `POST /sales` | Idempotent on `clientRef` per business (repeat → 200, same sale) |
| `GET /sales` | Receipts `LP-xxxx` |
| `POST /sales/:id/refund`, `POST /sales/:id/void` | Owner/consultant; full refund / void restores stock |
| `GET /orders`, `POST /orders` | Reserve / pay-in-store; stock held on place |
| `POST /orders/:id/status` | `new/preparing/ready/picked_up/shipped/cancelled`; cancel restores stock |
| `POST /orders/:id/paid` | Records payment |
| `GET /closeout/today` | By-method totals, refunds, tax, net, voided count |
| `GET /books?start&end` | Summary + sales/expenses/summary CSV payloads |
| `GET /expenses`, `POST /expenses`, `DELETE /expenses/:id` | Books expenses |
| `POST /signups` | Public; `marketingConsent` required; consent text/timestamp/channel stored |
| `GET /customers`, `POST /customers` | Customer book (VIP flag manual) |
| `GET /customers/lookup?phone=` | Register lookup + loyalty progress |
| `GET /business`, `PUT /business` | Owner/consultant for PUT |
| `GET /settings`, `PUT /settings` | Tax/delivery/loyalty; owner/consultant for PUT |
| `PUT /launch-answers` | Owner/consultant; `privacyUrl`/`supportUrl` must be https |
| `GET /launch-readiness` | Real blockers from real records + ledger balance |
| `GET /payments/connections` | stripe/square/clover: always `not_connected` in P0 |
| `GET /audit-events` | Owner/consultant |
| `GET /devices` | Owner/consultant |
| `GET /dashboard` | Today sales, open orders, low stock, unpriced count |
| `GET /tasks`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` | Tasks CRUD |
| `GET /looks` | The 4 verified looks (seed product ids only) |
| `GET /faire`, `POST /faire`, `POST /faire/:id/receive` | Faire orders; receive adds stock |
| `GET /holds`, `POST /holds`, `POST /holds/:id/status` | Holds (start empty) |
| `GET /alerts`, `POST /alerts` | Alerts (start empty) |

## Money rules (enforced server-side)

- Integer cents. Tax 8.25%, snapshotted per order.
- Turquoise Belt $98.90 → tax $8.16 → total $107.06; $110 tender → $2.94 change.
- Only the belt is priced. An unpriced product can never be sold — the
  request is rejected (`UNPRICED_PRODUCT`), never sold at a made-up price.
  A body price that disagrees with the register price is rejected.
- Payment states are truthful: `cash` → `succeeded`; `check` → `pending`
  (requires `checkNumber`); `card_terminal` / `square` / `clover` /
  `la_posta_payments` / `gift_card` → `recorded`, never `succeeded`;
  `pay_in_store` → `pending`.
- Stock changes go through the inventory ledger only: sale decrements,
  full refund / void / order cancel restores, holds reserve.
- Duplicate-tap guard: `clientRef` unique per business on sales.

## Files

- `api/_lib/store.ts` — seed-backed memory store + `Store` interface + scrypt PIN hashing
- `api/_lib/db.ts` — Postgres adapter (`pg` Pool, `db/schema.sql` tables + aux tables)
- `api/_lib/router.ts` — framework-free router over the `Store` interface
- `api/v1/[...route].ts` — Vercel catch-all adapter
- `api/tests/api.test.ts` — 23 node:test tests
- `scripts/migrate.mjs` — applies `db/schema.sql` via `DATABASE_URL`
- `scripts/dev.mjs` — local dev server
