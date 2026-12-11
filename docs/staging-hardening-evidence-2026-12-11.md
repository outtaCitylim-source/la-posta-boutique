# La Posta staging hardening evidence — 2026-12-11

Scope: integration/pr5-main / PR #7 only. This branch is not merged into main and no production environment was written.

## Changes verified

- Dedicated Vercel handlers for settings, business, looks, and orders now delegate to the shared router, so supported methods and shared authorization rules are not lost at the edge.
- Public reservations ignore caller-supplied internal discounts and arbitrary internal customer IDs.
- Public order idempotency is atomic before inventory holds are written. The in-memory path has no async gap between duplicate check and insert; the Postgres path uses the orders unique idempotency constraint.
- Sale idempotency is atomic for both memory and Postgres paths. Duplicate retries return the existing sale and do not run a second stock decrement or audit side effect.
- Mobile offline cash/check queue mutations are serialized across SecureStore read-modify-write operations.
- GitHub Actions checkout and Node setup steps use the current v5 action majors; the Expo SDK/dependency tree remains pinned to avoid an unreviewed SDK migration.

## Automated verification

- [La Posta CI run 48732658122](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48732658122): success (final verification after the evidence note was committed).
- API test job: 41 tests passed, 0 failed; repository typecheck passed.
- Expo config and TypeScript job: success, including the staging build guard.
- Earlier regression run [48731800816](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48731800816) caught the in-memory reservation race; the follow-up run passed after the atomic fix.
- No production writes, real payment credentials, store submissions, or Dana-owned prices/photos/policies were used.

## Still outside automation

- Dana must supply and approve real catalog prices, photos, launch answers, and business policies.
- Staging owner credentials must be configured as repository secrets before the manual synthetic cash/check and photo evidence workflows can run.
- Physical iOS/Android device testing still requires installing the development builds and recording device evidence. The automated Expo validation is not a substitute for that.
- Card payments remain intentionally disconnected until a separate approved Stripe test matrix is completed.
