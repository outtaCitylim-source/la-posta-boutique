# La Posta Native Build Pack

Updated December 10, 2026. This is the active staging handoff for the La Posta ecosystem.

## Product direction

La Posta uses one Expo/React Native codebase for iPhone, iPad, and Android. iPhone and iPad are the primary business surfaces. Mac uses the responsive web/business surface against the same API. Android preserves the same catalog, register, inventory, orders, people, money, payments, and guide workflows.

No store submission or production write is part of this build.

## Verified code state

- Branch: `codex/staging-native-final`
- Current implementation code head: `be62296f392b06c0440dbf5c03b4f4e1e91f3b11`; current handoff branch head: `a77fb714fa664e96c7db22e56e6f804292dcf8d6` ([branch](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/staging-native-final)). The branch contains the Android launcher fix, staging-only backup/restore evidence, the iOS credential-gated workflow, and reconciled release documentation.
- The Expo Actions token is configured and accepted. The current Android retry passed dependency installation, isolated Gradle-wrapper generation, and Expo project initialization/linking.
- CI and staging smoke for the current branch pass: [CI run 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016612) and [staging smoke run 48436016647](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016647).
- The manual [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) supports `development` and `development-simulator` profiles, uses a 120-minute timeout, and has passed CI.
- The EAS workflow refuses any API base URL other than `https://la-posta-boutique-staging.vercel.app`.
- iPad support, rotation, wide business rail, keyboard-safe screens, camera-only Android permission, and staging/schema banners are implemented.
- Staff tokens are stored in Expo SecureStore.
- Cash/check offline failures now persist locally with the original `clientRef`, retry when the app becomes active, and show a pending count. Card and processor-backed tenders are never silently queued.
- The backend durability gate is green in CI 48436016612: the generated runtime schema matches `db/schema.sql`, empty staging bootstraps safely, concurrent duplicate-table races are the only tolerated bootstrap failure, and `staff_sessions` stores SHA-256 bearer-token hashes.
- The native product-photo feature uses CameraView, validates compressed image data, uploads through the authenticated API, persists in `media_assets`, reloads in the catalog, and supports removal. Physical-device/live Neon evidence remains open; external object storage can replace the bounded Postgres media adapter later if scale requires it.

## Artifact state

- Current Android EAS development build is verified: [run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872), Expo build [901749be](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/901749be-f5f0-4856-a973-365394249c55), APK SHA-256 `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`.
- iOS Simulator development build is verified successful: [EAS build `bc0f1b10`](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). The physical-device attempt [run 48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) reached Expo but could not find an iOS distribution certificate/profile, so no `.ipa` was produced. Physical iPhone/iPad evidence remains open.
- Physical evidence has not yet been run for Android, iPhone, iPad, or Mac.
- App Store Connect and Google Play: no submissions.

## Backend and storage gates

Neon is linked to Vercel staging. The canonical final-branch live deployment reports Postgres schema ready with 11 products, 81 units, and the approved belt price. Final-branch staging migration, seed safety, and invariant verification passed in [run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864), with retained [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458); backup/restore is also complete in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).

```
configuredStoreMode: postgres
storeStatus: ready
schemaReady: true
durableStoreReady: true
products: 11
units: 81
beltPriceCents: 9890
```

The final-branch staging migration, seed, invariant checks, and backup/restore are complete. [Backup/restore run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) restored the Neon staging dump into an ephemeral PostgreSQL 17 service and passed the same invariants; retained JSON evidence: [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223). The workflow never retains the database dump or writes production. The older two-database workflow remains available when a separate disposable `STAGING_RESTORE_DATABASE_URL` is explicitly supplied.

The current final-branch Vercel deployment is READY at [canonical staging project](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging), and the canonical staging domain is bound to it. Live health currently reports Postgres ready, schema ready, durable storage ready, and zero missing tables. Its staging smoke rerun is green; no pilot is approved until native device evidence and Dana's pilot sign-off are complete.

## Required build sequence

1. [x] Run the manual-only [staging backup/restore evidence workflow](../.github/workflows/staging-backup-restore.yml); [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) passed and retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
2. [x] Verify the current-branch Android EAS artifact and iOS Simulator build. [ ] Configure Apple distribution credentials for the manual iOS device workflow.
3. Install the current builds on physical devices and complete the checklist.
4. Complete the photo storage path, then record photo evidence.
5. Dana runs the isolated cash/check pilot and reviews policies, prices, photos, and launch answers.
6. Only after those gates pass may a separate store-release decision be considered. This pack does not authorize submission.

