# La Posta Current Staging Evidence — December 20, 2026

## Scope

This is a staging-only evidence snapshot. It does not authorize production writes, real card payments, App Store submission, or Google Play submission.

## Current verified state

- Receiving reliability source is merged into `codex/staging-native-final` at [01ff2cdc](https://github.com/outtaCitylim-source/la-posta-boutique/commit/01ff2cdc29ee1043d01f69932922932de4d4b428) through [PR #16](https://github.com/outtaCitylim-source/la-posta-boutique/pull/16).
- Canonical staging health is 200 and reports Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, and the $98.90 belt.
- Post-merge CI, smoke, database verification, and backup/restore passed in runs [50664237808](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237808), [50664237747](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237747), [50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764), and [50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861).
- The current merged-source Android APK is [artifact 17381512841](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381512841), SHA-256 `dc302970ff677dc2d0eae900c38e6ca71c8a5b2401d9f73e00e4a544f69aea2c`.
- Hosted Android inspection is [run 50664237790](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237790); it is not a pass until the emulator inspection step completes.
- The guarded live receiving/cash/check/refund/void/closeout evidence workflow remains unrun pending explicit `YES` authorization. iOS physical development build, Android physical installation, iPad/Mac evidence, Dana pilot, payment approval, and release sign-off remain open.

## Deployment note

Vercel's free account reached its daily API deployment limit while the integration branch was being assembled. The canonical staging domain was safely assigned to the existing READY integration deployment containing the merged receiving code, and canonical health was re-verified. A new Vercel build is not required to test this source; the alias points at the READY staging artifact.

