# La Posta Native Build Pack

Updated December 8, 2026. This is the active staging handoff for the La Posta ecosystem.

## Product direction

La Posta uses one Expo/React Native codebase for iPhone, iPad, and Android. iPhone and iPad are the primary business surfaces. Mac uses the responsive web/business surface against the same API. Android preserves the same catalog, register, inventory, orders, people, money, payments, and guide workflows.

No store submission or production write is part of this build.

## Verified code state

- Branch: `codex/staging-native-final`
- Current final-branch head: `4aefb33d4642f0fb9913c7457dc29c30770f885f` (canonical staging URL correction); a fresh CI run and Vercel deployment are required before this head is marked verified.
- Previous native CI run 222 passed API tests, Expo config/typecheck, and native TypeScript validation; the current URL-only commit requires a new CI run.
- iPad support, rotation, wide business rail, keyboard-safe screens, camera-only Android permission, and staging/schema banners are implemented.
- Staff tokens are stored in Expo SecureStore.
- Cash/check offline failures now persist locally with the original `clientRef`, retry when the app becomes active, and show a pending count. Card and processor-backed tenders are never silently queued.
- The native product-photo feature now uses CameraView, validates compressed image data, uploads through the authenticated API, persists in `media_assets`, reloads in the catalog, and supports removal. Physical-device/live Neon evidence remains open; external object storage can replace the bounded Postgres media adapter later if scale requires it.

## Artifact state

- Android development artifact exists: [EAS build af6391ed](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253). It must be rebuilt after the current offline-queue commits before device evidence is accepted.
- iOS development artifact: not yet built; Apple Developer signing access is required.
- Physical evidence: not run for Android, iPhone, iPad, or Mac.
- App Store Connect and Google Play: no submissions.

## Backend and storage gates

Neon is linked to Vercel staging. The canonical deployment reports Postgres schema ready with 11 products, 81 units, and the approved belt price. Final-branch deployment and smoke evidence are still open.

```
configuredStoreMode: postgres
storeStatus: ready
schemaReady: true
durableStoreReady: true
products: 11
units: 81
beltPriceCents: 9890
```

Run the manual staging database workflow with a dedicated `STAGING_DATABASE_URL`, `STAGING_WRITE_CONFIRMATION=YES`, and a separate restore database for backup evidence. Approve the staging environment only after the health status is `ready`, the seed invariants are 11 products/81 units/one priced belt, and backup/restore passes.

The canonical staging deployment is READY at [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app). The final native branch must deploy and pass its own health/smoke checks before pilot approval.

## Required build sequence

1. Re-run the manual staging verification workflow on `codex/staging-native-final` and retain its backup/restore artifact.
2. Obtain a fresh deployment of the current branch once Vercel permits it; verify health and protected routes.
3. Add the Expo Actions secrets and run the manual Android and iOS development builds.
4. Install on physical devices and complete the checklist.
5. Complete the photo storage path, then record photo evidence.
6. Dana runs the isolated cash/check pilot and reviews policies, prices, photos, and launch answers.
7. Only after those gates pass may a separate store-release decision be considered. This pack does not authorize submission.

