# La Posta release decision and Vercel routing summary

**Date:** 2026-12-10 UTC  
**Recommendation:** `NO-GO` for public launch

## Decision

Do not upgrade to Vercel Pro as the first response. Redesign the Hobby routing around a small number of grouped handlers or supported rewrites, then prove every required route on a fresh preview. Keep the current 11-function arrangement as the short-term fallback while the redesign is tested.

Upgrade to Pro only if dedicated function-per-endpoint coverage is a firm acceptance requirement, or if the project needs Pro-only operational capacity after the owner approves the recurring cost. Pro removes the Hobby function-count ceiling for direct Vercel Functions, but it does not fix the application test failure, stale generated artifacts, incorrect route packaging, missing owner approvals, or unperformed device and restore gates.

## What the Vercel errors mean

The first deployment failure was a packaging limit. The all-nested-wrapper design created about 30 direct functions, while direct API files on Hobby are limited to 12 functions per deployment. Vercel completed the build and rejected the deployment at packaging. The current branch reduces the intended set to 11 functions by dedicating payment connections and three staff-auth routes.

The later PR status is different. GitHub shows the Vercel check as failed with `upgradeToPro=build-rate-limit`, and no deployment exists for commit `99ed905ba39d442a9a5caa714056f5e28c99ad3f`. This indicates a Vercel deployment/build allowance problem, not proof that the 11-function design still exceeds the function cap. Vercel documents separate Hobby deployment/build quotas and a 12-function limit for direct-function projects. Pro provides higher deployment capacity and no function-count limit for this case, with a $20 monthly platform fee and $20 monthly usage credit. [1] [2] [3]

The Vercel status should not be treated as the only failed check. The GitHub API test job also failed because the runner loaded `router.ts` with an `idString` import that was absent from the generated `db.js`. Local tests currently pass, but the repository contains tracked generated JavaScript beside TypeScript. That mismatch must be removed or generated deterministically before another release attempt.

## Current live evidence

The last READY preview, `https://la-posta-boutique-staging-m2iu52trv.vercel.app`, returns health HTTP 200 with Postgres ready, `schemaReady: true`, `durableStoreReady: true`, and zero missing tables. Its payment endpoint returns application JSON HTTP 401 with `UNAUTHENTICATED`, proving that endpoint reaches application code. The staff-login endpoint returns Vercel plaintext HTTP 404, so the new login function is not live-verified.

Stripe, Square, and Clover remain unconnected. No charge or payment-account connection was performed.

## Coverage review

The updated release checklist covers the intended physical iPhone and Android scenarios, staging-only cash/check/refund/void/inventory testing, backup creation, disposable restore, integrity comparison, canonical deployment, protected payment probing, and owner sign-off. It correctly records iPhone, Android, backup, restore, and authenticated payment evidence as `not_run` or `blocked`.

The nested-route audit correctly documents the 12-function constraint, the 11-function implementation target, the remaining catch-all-dependent paths, and the three routing choices. Its coverage claim must be read as implementation mapping, not live route proof. Staff authentication is listed as covered by dedicated files, but live coverage remains pending because the login route still returns a Vercel 404.

The documents do not yet contain evidence for a completed server-side permissions matrix, owner approval, provider setup, canonical promotion, or a route-by-route deployed regression pass. Those are release gaps, not documentation defects.

## Blocking issues and release gates

1. **Deployment and CI:** resolve the Vercel build-rate-limit status and the generated JS/TypeScript `idString` mismatch. Then deploy commit `ecf5344` or a later corrected commit and capture the deployment ID.
2. **Route coverage:** prove staff claim, login, logout, payment status, and every required nested route with application JSON on a fresh preview. Record catch-all failures explicitly.
3. **Protected payment verification:** have Dana or Dillon enter the staging PIN locally. Confirm only `not_connected` statuses for Stripe, Square, and Clover. Rotate the PIN previously exposed in chat.
4. **Permissions:** test owner, consultant, staff, and unauthenticated boundaries in staging. Capture the response code and audit event for each protected operation.
5. **Physical devices:** complete owner-verified evidence on a real iPhone and a real Android device. Simulator evidence is insufficient for camera, secure storage, offline recovery, and device behavior.
6. **Backup and restore:** create a staging-only dump, restore it into a disposable database, verify 11 products, 81 units, one priced variant, `$890.10` priced retail value, seven required tables, and ledger integrity.
7. **Owner and content approval:** Dana must approve prices, product facts, photos, payment ownership, permissions, and the internal pilot scope.
8. **Canonical promotion:** promote only after the preview passes the gates. Re-run health and the protected payment probe on `la-posta-boutique-staging.vercel.app`.

A conditional internal cash/check pilot remains possible only after the staging route, permissions, catalog, device, restore, and owner gates are evidenced. Public launch is not approved.

## Routing choice and next action

Use Hobby consolidation first. Group routes by responsibility, preserve the original path in a controlled parameter, keep authentication and response contracts in the shared adapter, and run a route regression suite against every method. Do not hide missing routes behind the catch-all. If the grouped design cannot provide reliable coverage for the required pilot paths, present the Pro cost and dedicated-wrapper plan to the owner for approval.

Do not connect Stripe, Square, or Clover during this work. Do not run live charges or production writes.

## References

[1]: https://vercel.com/docs/functions/runtimes "Vercel runtimes and functions created per deployment"
[2]: https://vercel.com/docs/limits "Vercel plan limits and deployment quotas"
[3]: https://vercel.com/docs/plans/pro-plan "Vercel Pro plan pricing and included credit"
