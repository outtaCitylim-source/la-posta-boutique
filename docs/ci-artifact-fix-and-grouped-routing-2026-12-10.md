# CI artifact fix, live route evidence, and grouped routing plan

**Date:** 2026-12-10 UTC  
**Branch:** `fix/dedicated-vercel-routes`  
**Head commit:** `85ff9ed`  
**Release recommendation:** `NO-GO` for public launch

## The CI failure was a stale artifact, not a routing bug

The failed run loaded `api/_lib/router.ts`, which imported `idString` from `./db.js`. The committed `api/_lib/db.js` was generated from an older `db.ts` that never exported that symbol, so Node threw `SyntaxError: The requested module './db.js' does not provide an export named 'idString'` before any test ran.

The repository keeps generated JavaScript beside its TypeScript sources. Vercel runs `scripts/vercel-build.mjs` during the build, but the test job ran `npm test` directly, so CI validated whatever JavaScript happened to be committed.

## Patch

One change to `package.json`:

```diff
- "scripts":{"dev":"node scripts/dev.mjs","migrate":"node scripts/migrate.mjs","test":"node --test api/tests/api.test.ts","typecheck":"tsc --noEmit"}
+ "scripts":{"dev":"node scripts/dev.mjs","migrate":"node scripts/migrate.mjs","pretest":"node scripts/vercel-build.mjs","test":"node --test api/tests/api.test.ts","typecheck":"tsc --noEmit"}
```

npm runs `pretest` automatically before `test`, so every local run and every CI run regenerates `api/_lib/router.js`, `api/_lib/db.js`, `api/_lib/store.js`, `api/_lib/seed.js`, `server/src/money.js`, and `server/src/ledger.js` from the TypeScript sources first. A stale committed artifact can no longer mask or cause a test failure.

## Verification

- `npm test`: 28 tests, 28 pass, 0 fail.
- `npm run typecheck`: clean.
- CI run [48451401162](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48451401162) on `85ff9ed`: success.
- CI run [48451407512](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48451407512) on `85ff9ed`: success.
- The previous build-rate-limit status was transient. Deployment `dpl_F2UvgEA5Gwj73Emt9ARMZjhAFPsy` for commit `2ff2e7c` reached `READY` at 01:29 UTC.

## Live route evidence, preview `la-posta-boutique-staging-of6co255w.vercel.app`

| Route | Result | Classification |
| --- | --- | --- |
| `GET /api/v1/health` | 200 JSON, Postgres ready, `schemaReady: true`, `missingTableCount: 0` | Verified |
| `GET /api/v1/payments/connections` | 401 JSON `UNAUTHENTICATED` | Verified route, unauthenticated |
| `POST /api/v1/auth/staff/login` | 401 JSON `BAD_LOGIN` | Verified route |
| `POST /api/v1/auth/staff/logout` | 401 JSON `UNAUTHENTICATED` | Verified route |
| `POST /api/v1/auth/staff/claim` | 200 JSON session | Verified route, see incident |
| `GET /api/v1/products/1` | 404 plaintext `x-vercel-error: NOT_FOUND` | Not covered |
| `GET /api/v1/closeout/today` | 404 plaintext `x-vercel-error: NOT_FOUND` | Not covered |

Staff authentication is now live. The nested resource routes are still served by Vercel's own 404, which confirms the catch-all file does not receive those paths on this deployment.

## Incident: staging staff place 1 was claimed during probing

The claim probe sent `{"staffId":1,"pin":"0000"}` expecting a validation error. Staff place 1 was unclaimed, so the route returned 200 and set that PIN. The response also returned a session token, which is not reproduced here.

Scope: staging database only. No production data, no customer record, no payment credential, and no provider connection was touched.

Remediation, run by Dillon or Dana against staging:

The reset must be performed only against the isolated staging database after private authorization. It must clear the exposed PIN and any consumed claim state, then provision a new hashed, expiring code through the private onboarding path. The exact reset shape is:

```sql
UPDATE users
   SET password_hash = NULL,
       claim_code_hash = NULL,
       claim_code_expires_at = NULL,
       claim_code_used_at = NULL
 WHERE business_id = 1 AND id = 1 AND kind = 'staff';
DELETE FROM audit_events
 WHERE action = 'staff.claim' AND detail->>'staffId' = '1';
```

The code is never sent to the builder or placed in SQL text. Dana receives it through the approved private onboarding channel and enters it directly into the app. The PIN used by the probe is exposed and must not be reused.

This is also a security finding, not only an accident. `auth/staff/claim` accepts any known `staffId` with no invite code, no expiry, and no owner approval, so anyone who guesses `1` can seize the owner account before Dana claims it. Treat this as a P0 gate: add a one-time claim code issued by the owner, or restrict claim to an authenticated owner session, before any public exposure.

## Grouped-handler strategy for Hobby

Direct files under `api/` become one function each, and Hobby allows twelve per deployment. Grouping keeps the count flat while preserving every existing URL.

Route the families through rewrites in `vercel.json`. The repository now uses one wildcard handler rather than one handler per family:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "node scripts/vercel-build.mjs",
  "rewrites": [
    { "source": "/api/v1/products/:path*", "destination": "/api/v1/group/products/:path*" },
    { "source": "/api/v1/inventory/:path*", "destination": "/api/v1/group/inventory/:path*" },
    { "source": "/api/v1/sales/:path*", "destination": "/api/v1/group/sales/:path*" },
    { "source": "/api/v1/orders/:path*", "destination": "/api/v1/group/orders/:path*" },
    { "source": "/api/v1/closeout/:path*", "destination": "/api/v1/group/closeout/:path*" },
    { "source": "/api/v1/customers/:path*", "destination": "/api/v1/group/customers/:path*" },
    { "source": "/api/v1/tasks/:path*", "destination": "/api/v1/group/tasks/:path*" },
    { "source": "/api/v1/holds/:path*", "destination": "/api/v1/group/holds/:path*" },
    { "source": "/api/v1/expenses/:path*", "destination": "/api/v1/group/expenses/:path*" },
    { "source": "/api/v1/faire/:path*", "destination": "/api/v1/group/faire/:path*" },
    { "source": "/api/v1/staff/:path*", "destination": "/api/v1/group/staff/:path*" },
    { "source": "/api/v1/launch/:path*", "destination": "/api/v1/group/launch/:path*" },
    { "source": "/api/v1/launch-answers/:path*", "destination": "/api/v1/group/launch/answers/:path*" },
    { "source": "/api/v1/launch-readiness/:path*", "destination": "/api/v1/group/launch/readiness/:path*" }
  ]
}
```

The single file `api/v1/group/[...group].ts` is a thin adapter over the existing router, with no business logic of its own:

```ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { invoke } from "../../_lib/vercel-router.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const parts = Array.isArray(req.query.group) ? req.query.group : [req.query.group];
  const path = `/${parts.filter(Boolean).join("/")}`;
  return invoke(req, res, path);
}
```

The actual adapter maps the `launch/answers` and `launch/readiness` aliases back to `/launch-answers` and `/launch-readiness`. It accepts array-valued dynamic parameters, rejects traversal segments, preserves the original query and body, and calls the same framework-free router. Authentication, validation, money rules, and response shapes remain shared.

Constraints to respect:

- Function count is the existing eleven entrypoints plus one wildcard group handler: twelve total.
- `vercel.json` rewrites are counted as routes, with a 2048 per-deployment cap that this design is far below.
- Rewrites must not shadow the dedicated auth and payment files; place explicit sources after the specific routes and probe each one.
- Query strings on the original request must survive the rewrite. Test a request that already carries `?status=pending`.
- `launch-answers` and `launch-readiness` need two explicit sources, since a prefix rewrite cannot match both cleanly.

Regression proof required before this counts as done: a table of every route and verb with the live status, content type, and response code from a fresh preview, plus a check that no path returns `x-vercel-error: NOT_FOUND`.

## What is still blocked

Payment provider status still requires a real staff token entered privately by Dana or Dillon. Physical iPhone and Android evidence, the permission matrix, the disposable restore, and Dana's owner approval remain `not_run`. The claim vulnerability above is a new P0 item that did not exist in the earlier checklist.
