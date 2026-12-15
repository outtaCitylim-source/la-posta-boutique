# La Posta canonical staging hardening evidence — December 14, 2026

Scope: codex/staging-native-final and the canonical staging alias only. No production deployment, real payment, App Store submission, or Google Play submission was used.

## Current verification refresh

- Application hardening baseline: [07f3434](https://github.com/outtaCitylim-source/la-posta-boutique/commit/07f3434bad6ae40328d2863c9c8ff0142d806307). Later commits on this branch are documentation/workflow refreshes unless stated otherwise.
- [Current staging smoke run 49469386747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49469386747): success.
- [Current staging CI run 49469386835](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49469386835): success.
- API job: 41 tests passed, 0 failed; typecheck passed.
- Expo config/TypeScript job: passed, including the staging build guard and web export.
- EAS staging-config guard: passed; physical iOS and simulator profiles remain explicitly separated, and store submission remains disabled.
- Canonical alias: https://la-posta-boutique-staging.vercel.app.
- Health: ok=true, configuredStoreMode=postgres, storeStatus=ready, schemaReady=true, durableStoreReady=true, missingTableCount=0.
- Seed truth: 11 products, 81 units, one priced belt at 9890 cents.
- Public reads passed for catalog, business, settings, and looks.
- Admin guards returned 401 for unauthenticated products and orders.

## Promoted fixes

- Shared-router delegation is active for the dedicated settings, business, looks, and orders Vercel handlers.
- Public reservations ignore caller-supplied discounts and arbitrary internal customer IDs.
- Order and sale idempotency is atomic before hold/decrement side effects, including the in-memory staging path.
- Mobile offline cash/check queue mutations are serialized around SecureStore read-modify-write.
- The mobile manifest and lockfile are aligned, so CI installs the Expo app reproducibly.
- CI and staging smoke use the current checkout/setup action majors; the Expo SDK remains pinned to the existing SDK 52 stack.
- Documentation now keeps the 41/41 current count, current smoke run, and physical iOS handoff in one reconciled set.

## Durable storage and retained evidence

- The staging API reports Postgres/schema/durable-store ready with zero missing tables.
- The latest retained backup/restore verification is [run 48710867855](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867855) with [artifact 16485726227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16485726227).
- Re-run backup/restore after any future schema or seed change. This document does not authorize synthetic writes by itself.

## Native build status

- The current-code Android staging attempt [run 48733759559](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48733759559) reached Expo, linked the project, passed prerequisites, and uploaded the source, but Expo refused to queue the build because the drich710 Free plan has exhausted its Android quota until January 1, 2027. This is an Expo account-capacity blocker, not an application test failure. Do not keep retrying it.
- A prior Android EAS artifact remains available as historical staging packaging evidence, but it is not a current-code binary for this head.
- A quota-independent current-code fallback is prepared: the manual Gradle APK workflow and manual hosted emulator smoke workflow use the committed lockfile, current action majors, the EAS/staging guard, and no Expo Android quota.
- A prior iOS Simulator EAS artifact exists, but it is simulator-only. Physical iPhone/iPad evidence requires the active Apple Developer membership, registered devices, EAS-managed credentials, and the development profile. See [docs/ios-development-handoff.md](ios-development-handoff.md).

## Still requires a human/business decision

- Add staging-only owner credentials as GitHub secrets STAGING_OWNER_ID and STAGING_OWNER_PIN, using a synthetic PIN that is not Dana's production PIN. Then run the manual write and photo evidence workflows with confirmation YES.
- Activate Apple Developer access, register the iPhone/iPad, establish iOS credentials, and run the physical-device build.
- Dana must approve real prices, photos, launch answers, and policies.
- Card payments remain intentionally disconnected pending a separate approved Stripe test matrix.
- Do not merge into main or submit either store until the staging pilot and device evidence pass.
