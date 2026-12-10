# Vercel nested API route coverage audit

**Repository:** `outtaCitylim-source/la-posta-boutique`  
**Fix branch:** `fix/dedicated-vercel-routes`  
**Audit date:** 2026-12-09  
**Scope:** `/api/v1/*` Vercel function coverage and the `/api/v1/payments/connections` staging 404.

## Confirmed deployment constraint

The first implementation added a dedicated Vercel file for every nested router path. Vercel built the output successfully but rejected the deployment at the final packaging step:

> `exceeded_serverless_functions_per_deployment`: No more than 12 Serverless Functions can be added to a Deployment on the Hobby plan.

The existing Codex branch already has seven route files under `api/v1` including the catch-all and six explicit public routes. Adding all nested wrappers would create approximately 30 functions, so that design cannot deploy on the current Hobby project. The non-deployable wrappers were removed from this branch rather than leaving a PR that Vercel cannot build.

## Implemented fix

`api/v1/payments/connections.ts` is now a dedicated Vercel function. It uses `api/_lib/vercel-router.ts` to call the existing framework-free router, preserving the current authentication, store selection, body parsing, and truthful payment response. It does not connect Stripe, Square, or Clover, create charges, expose credentials, or change account ownership.

The branch now adds three dedicated staff-auth functions—`auth/staff/claim`, `auth/staff/login`, and `auth/staff/logout`—alongside the payment function. The existing route set plus these four functions remains at 11 functions, below the Hobby limit of 12. The implementation is present and passes local checks, but it is not yet live-verified: the Vercel check for commit `99ed905ba39d442a9a5caa714056f5e28c99ad3f` failed with a build-rate-limit status, and the last READY preview still returns a plaintext Vercel 404 for staff login.

## Nested route audit

The router contains these nested paths. Staff authentication has dedicated function files in the branch, but those files are not live-covered until a successful deployment returns application JSON. The remaining paths depend on the catch-all or another routing strategy because adding one Vercel function per path exceeds the Hobby limit:

- `staff/:id/active`
- `products/:id`, `products/:id/photo`
- `inventory/adjust`, `inventory/receive`, `inventory/movements`
- `sales/:id/refund`, `sales/:id/void`
- `orders/:id/status`, `orders/:id/paid`
- `closeout/today`
- `expenses/:id`
- `customers/lookup`
- `launch-answers`, `launch-readiness`
- `tasks/:id`
- `faire/:id/receive`
- `holds/:id/status`

The route audit result is therefore **not fully covered by dedicated functions on Hobby**. This is an explicit deployment blocker, not a hidden claim of completion.

## Options to achieve full nested dedicated coverage

1. **Upgrade the Vercel project to Pro** and deploy the previously prepared per-route wrappers, subject to a fresh build and route probe. This is the most direct interpretation of “dedicated function per nested endpoint.”
2. **Consolidate routing into a small number of handlers** using a Vercel-supported rewrite/router design, then verify every route on a fresh preview. This stays under Hobby’s function limit but is not one dedicated function per endpoint.
3. **Keep the current conservative Hobby deployment** with the payment function fixed and treat nested route coverage as a release blocker until option 1 or 2 is completed.

No plan upgrade or routing rewrite was performed automatically because it changes deployment architecture and may affect billing or route semantics.

## Local validation

- `npm run typecheck` — passed before packaging cleanup.
- `npm test` — passed: 28 tests, 0 failures.
- `node scripts/vercel-build.mjs` — passed locally.
- The failed Vercel preview reached `Build Completed` and failed only at packaging because of the 12-function Hobby limit.

## Required live verification after the corrected preview deploys

```sh
curl -i https://la-posta-boutique-staging.vercel.app/api/v1/health
curl -i https://la-posta-boutique-staging.vercel.app/api/v1/payments/connections
```

Expected health: HTTP 200, `configuredStoreMode: "postgres"`, `storeStatus: "ready"`, `schemaReady: true`, `durableStoreReady: true`, and `missingTableCount: 0`.

Expected payment response: JSON containing Stripe, Square, and Clover with `status: "not_connected"`, and no credentials or provider secrets.

A live payment success response does not imply payment processing is connected or public-launch ready. The conservative release recommendation remains in force until the remaining route, owner-input, permission, payment, backup/restore, and physical iPhone/Android evidence gates are complete.

## Current live evidence (2026-12-10 UTC)

- Last READY preview checked: `https://la-posta-boutique-staging-m2iu52trv.vercel.app` from commit `2f71625`.
- `/api/v1/health`: HTTP 200 application JSON; Postgres ready, `schemaReady: true`, `durableStoreReady: true`, `missingTableCount: 0`.
- `/api/v1/payments/connections`: HTTP 401 application JSON `UNAUTHENTICATED`; payment providers were not connected or queried with credentials.
- `/api/v1/auth/staff/login`: HTTP 404 `text/plain` with `x-vercel-error: NOT_FOUND`; staff-auth route is not verified live.
- PR #4 Vercel check: failure with `upgradeToPro=build-rate-limit`; no deployment was found for the full `99ed905` SHA.
