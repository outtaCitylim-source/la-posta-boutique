# La Posta canonical staging hardening evidence — 2026-12-11

Scope: codex/staging-native-final and the canonical staging alias only. No production deployment, real payment, App Store submission, or Google Play submission was used.

## Promoted fixes

- Shared-router delegation is active for the dedicated settings, business, looks, and orders Vercel handlers.
- Public reservations ignore caller-supplied discounts and arbitrary internal customer IDs.
- Order and sale idempotency is atomic before hold/decrement side effects, including the in-memory staging path.
- Mobile offline cash/check queue mutations are serialized around SecureStore read-modify-write.
- The mobile manifest and lockfile are now aligned, so CI installs the Expo app reproducibly.
- CI and staging smoke use the current checkout/setup action majors; the Expo SDK remains pinned to the existing SDK 52 stack.

## Live staging verification

- [Staging smoke run 48734132228](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48734132228): success.
- Canonical alias: https://la-posta-boutique-staging.vercel.app
- Health: ok=true, configuredStoreMode=postgres, storeStatus=ready, schemaReady=true, durableStoreReady=true, missingTableCount=0.
- Seed truth: 11 products, 81 units, one priced belt at 9890 cents.
- Public reads passed for catalog, business, settings, and looks.
- Admin guards returned 401 for unauthenticated products and orders.
- Smoke artifact: [artifact 16495802086](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759571/artifacts/16495802086).

## Automated code verification

- [Final staging CI run 48734132250](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48734132250): success.
- API job: 41 tests passed, 0 failed; typecheck passed.
- Expo config/TypeScript job: passed, including the staging build guard.
- The integration regression run that caught the duplicate-reservation race was fixed and then passed before promotion.

## Native build status

- The Android staging workflow reached Expo, linked the project, passed prerequisites, and uploaded the source, but [run 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) was refused before build start because the drich710 free plan has exhausted its Android build quota until January 1, 2027. This is an Expo account quota blocker, not an application test failure. Do not keep retrying it until the quota resets or the plan is upgraded.
- A prior iOS simulator EAS build artifact exists from the earlier staging build cycle; physical iPhone/iPad and Android device evidence still must be captured separately.

## Still requires a human/business decision

- Add staging-only owner credentials as GitHub secrets STAGING_OWNER_ID and STAGING_OWNER_PIN, using a synthetic PIN that is not Dana's production PIN. Then run the manual write and photo evidence workflows with confirmation YES.
- Dana must approve real prices, photos, launch answers, and policies.
- Card payments remain intentionally disconnected pending a separate approved Stripe test matrix.
- Do not merge into main or submit either store until the staging pilot and device evidence pass.
