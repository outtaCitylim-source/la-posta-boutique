# La Posta staging deployment evidence — 2026-12-10

## Scope and safety

- This work is staging-only.
- No production deployment was created or modified.
- Nothing was submitted to Apple App Store or Google Play.
- No real card payment was connected or run.

## Current code

- Branch: `codex/staging-native-final`
- Latest branch commit: `2ae1ce06968a516cf3429449ab0ce1feb61cfc48`
- Health-fix commit: `4f8ff782def816e63ce8fb6cd6157ceddf4daae6`
- Runtime-pin commit: `1121f12`
- Health retry/import fix: `ab9a6b8`
- Postgres idle-error handler: `da1fd82`
- Health-route CI guard: `2ae1ce0`
- `api/v1/health.ts` now uses the already-initialized shared store for the read-only health probe. It no longer opens a second `pg` pool inside the Vercel function.
- `package.json` now pins the Vercel runtime to Node `22.x`; the previous `>=22` range allowed Vercel to select Node 26.
- The health handler keeps the existing public contract:
  - `configuredStoreMode`
  - `storeStatus`
  - `schemaReady`
  - `durableStoreReady`
  - `missingTableCount`
  - `db.products`
  - `db.units`
  - `db.beltPriceCents`

## Automated evidence for the latest branch

GitHub Actions completed successfully for the latest code/evidence commit `2ae1ce0`:

- [La Posta CI run 48467172088](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48467172088)
  - API tests/typecheck and storefront guard: passed
  - Expo config, web export, and TypeScript: passed
- [La Posta staging API smoke run 48467172134](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48467172134)
  - Health check: passed against the current canonical staging deployment
  - Public storefront reads: passed
  - Admin guards: passed
  - Staging smoke evidence: uploaded

These checks prove the source and existing canonical deployment remain healthy; the health retry fix and its CI regression guard also passed the same gates. They do not by themselves prove that the new health handler and Node 22 pin are live until Vercel accepts another deployment.

## Vercel deployment observations

Canonical staging project:

- Project: `la-posta-boutique-staging`
- Project ID: `prj_a9oB6nbdXxkyz8JZrRkvqMbwJD4r`
- Canonical host: https://la-posta-boutique-staging.vercel.app
- Canonical `/api/v1/health`: HTTP 200, Postgres ready, schema ready, durable store ready, 0 missing tables.
- Canonical root is still the older API status page. It has not been aliased to the new storefront.

A non-production staging deployment was created and verified for the storefront source:

- Deployment: `dpl_4Na7PkE5g1ac9KKmd1vuP4RwkjvU`
- Commit: `779e896`
- URL: https://la-posta-boutique-staging-3y53u1mzg.vercel.app
- Root HTML: HTTP 200 and contains the full La Posta storefront.
- `/api/v1/catalog`: HTTP 200 with the approved 11 products and 81 units; only the Turquoise Belt is priced at 9890 cents.
- `/api/v1/health`: currently fails with `FUNCTION_INVOCATION_FAILED` because that deployment predates the shared-store health fix.

## Current external blocker

A new non-production Vercel deployment for the fixed branch was requested after CI passed. Vercel rejected it with:

- HTTP 402 `payment_required`
- resource: `api-deployments-free-per-day`
- message: more than 100 deployments; retry after 86400 seconds
- latest controlled staging request was rejected with the same response after the health fix passed CI

The health-fix code is now in the branch: the health handler imports the same `.js` module form as the other Vercel routes, clears a rejected warm-lambda store promise for retry, and the Postgres adapter attaches an idle-client error listener so a transient Neon error cannot terminate the function.

The latest recheck found preview deployment `dpl_5WZavEhHHXTsc7XinrYTS4hCrUPY` from the earlier documentation commit, but no deployment for the health-fix commit. The fixed branch has not auto-deployed. This is a Vercel Hobby deployment quota, not an application-code failure. No billing or plan change was made.

The safe next action is to retry the exact staging deployment after the quota window resets, then verify:

1. Root storefront is HTTP 200.
2. `/api/v1/health` is HTTP 200 and reports Postgres/schema/durable readiness.
3. `/api/v1/catalog` is HTTP 200 with 11 products and 81 units.
4. Unauthenticated protected routes remain HTTP 401.
5. Node 22.x is the runtime shown in the deployment.
6. Only then consider assigning the canonical staging domain to the verified staging deployment.

No alias change was made while the candidate health endpoint was failing.
