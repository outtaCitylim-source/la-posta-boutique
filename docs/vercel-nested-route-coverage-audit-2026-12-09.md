# Vercel nested API route coverage audit

**Repository:** `outtaCitylim-source/la-posta-boutique`  
**Fix branch:** `fix/dedicated-vercel-routes`  
**Audit date:** 2026-12-09  
**Scope:** `/api/v1/*` Vercel function coverage for every router branch that requires two or more path segments.

## Finding

The deployed catch-all `api/v1/[...route].ts` is not a reliable function boundary for multi-segment paths on the staging deployment. That behavior produced a Vercel plaintext 404 for `/api/v1/payments/connections` even though the framework-free router contained a correct `payments/connections` branch. The fix adds dedicated Vercel files for every nested route implemented by `api/_lib/router.ts` and makes them reuse one shared adapter, `api/_lib/vercel-router.ts`.

The dedicated handlers preserve the existing router behavior, authentication, database selection, request body parsing, and truthful payment state. They do not connect providers, create charges, expose credentials, or change payment/account ownership behavior.

## Nested route matrix

| Router path | Dedicated Vercel function | Status |
|---|---|---|
| `POST auth/staff/claim` | `api/v1/auth/staff/claim.ts` | Covered |
| `POST auth/staff/login` | `api/v1/auth/staff/login.ts` | Covered |
| `POST auth/staff/logout` | `api/v1/auth/staff/logout.ts` | Covered |
| `POST staff/:id/active` | `api/v1/staff/[id]/active.ts` | Covered |
| `DELETE products/:id` and product reads/updates | `api/v1/products/[id].ts` | Covered |
| `POST products/:id/photo` | `api/v1/products/[id]/photo.ts` | Covered |
| `POST inventory/adjust` | `api/v1/inventory/adjust.ts` | Covered |
| `POST inventory/receive` | `api/v1/inventory/receive.ts` | Covered |
| `GET inventory/movements` | `api/v1/inventory/movements.ts` | Covered |
| `POST sales/:id/refund` | `api/v1/sales/[id]/refund.ts` | Covered |
| `POST sales/:id/void` | `api/v1/sales/[id]/void.ts` | Covered |
| `POST orders/:id/status` | `api/v1/orders/[id]/status.ts` | Covered |
| `POST orders/:id/paid` | `api/v1/orders/[id]/paid.ts` | Covered |
| `GET closeout/today` | `api/v1/closeout/today.ts` | Covered |
| `DELETE expenses/:id` | `api/v1/expenses/[id].ts` | Covered |
| `GET customers/lookup` | `api/v1/customers/lookup.ts` | Covered |
| `PUT launch-answers` | `api/v1/launch-answers.ts` | Covered by dedicated file |
| `GET tasks/:id`, `PATCH/DELETE tasks/:id` | `api/v1/tasks/[id].ts` | Covered |
| `POST faire/:id/receive` | `api/v1/faire/[id]/receive.ts` | Covered |
| `POST holds/:id/status` | `api/v1/holds/[id]/status.ts` | Covered |
| `GET payments/connections` | `api/v1/payments/connections.ts` | Covered; primary incident fix |

## Single-segment routes

The following are not nested and remain served by their existing dedicated files or the catch-all according to the current branch structure: `health`, `catalog`, `business`, `looks`, `orders`, `settings`, `audit-events`, `devices`, `dashboard`, `books`, `expenses`, `customers`, `tasks`, `faire`, and `holds`. This change does not alter their route behavior.

## Validation evidence

Local validation on the fix branch:

- `npm run typecheck` — passed.
- `npm test` — passed: 28 tests, 0 failures.
- Existing router payment test confirms Stripe, Square, and Clover each return `status: "not_connected"`.
- The new dedicated handler only supplies `/payments/connections` to the existing router; it contains no provider SDK, token, credential, or write operation.

## Required staging verification after deployment

Run these against the canonical staging domain after the branch is deployed:

```sh
curl -i https://la-posta-boutique-staging.vercel.app/api/v1/health
curl -i https://la-posta-boutique-staging.vercel.app/api/v1/payments/connections
```

Expected payment result is JSON rather than Vercel plaintext 404. With the required staff authorization, the JSON must contain:

```json
{
  "connections": {
    "stripe": { "status": "not_connected" },
    "square": { "status": "not_connected" },
    "clover": { "status": "not_connected" }
  }
}
```

The health response must continue to report HTTP 200, `configuredStoreMode: "postgres"`, `storeStatus: "ready"`, `schemaReady: true`, `durableStoreReady: true`, and `missingTableCount: 0`.

A successful local build is not deployment evidence. The release remains conservative until the canonical Vercel deployment is updated and the live probes above, plus physical iPhone and Android evidence and Dana’s remaining owner inputs, are complete.
