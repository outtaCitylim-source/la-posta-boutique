# La Posta Native Build Pack

Updated December 7, 2026. This is the active staging handoff for the La Posta ecosystem.

## Product direction

La Posta uses one Expo/React Native codebase for iPhone, iPad, and Android. iPhone and iPad are the primary business surfaces. Mac uses the responsive web/business surface against the same API. Android preserves the same catalog, register, inventory, orders, people, money, payments, and guide workflows.

No store submission or production write is part of this build.

## Verified code state

- Branch: `codex/staging-native-final`
- Latest documented head: `671a224155b91cd7b531b52400c251d8900851ec`
- [CI run 205](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47781519930) passed API tests/typecheck and Expo config/typecheck.
- iPad support, rotation, wide business rail, keyboard-safe screens, camera-only Android permission, and staging/schema banners are implemented.
- Staff tokens are stored in Expo SecureStore.
- Cash/check offline failures now persist locally with the original `clientRef`, retry when the app becomes active, and show a pending count. Card and processor-backed tenders are never silently queued.
- The photo/media feature is not yet complete: `media_assets` exists in the database schema, but the native product screen does not yet have a verified object-storage upload path. The photo checklist item remains open.

## Artifact state

- Android development artifact exists: [EAS build af6391ed](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/af6391ed-2f67-4a1f-8446-e76d6720a253). It must be rebuilt after the current offline-queue commits before device evidence is accepted.
- iOS development artifact: not yet built; Apple Developer signing access is required.
- Physical evidence: not run for Android, iPhone, iPad, or Mac.
- App Store Connect and Google Play: no submissions.

## Backend and storage gates

Neon is linked to Vercel staging, but the canonical schema is not migrated. The current live health evidence is:

```
configuredStoreMode: postgres
storeStatus: schema_missing
schemaReady: false
durableStoreReady: false
missingTableCount: 22
```

Run the manual staging database workflow with a dedicated `STAGING_DATABASE_URL`, `STAGING_WRITE_CONFIRMATION=YES`, and a separate restore database for backup evidence. Approve the staging environment only after the health status is `ready`, the seed invariants are 11 products/81 units/one priced belt, and backup/restore passes.

The latest Vercel branch preview is not the current branch head, and a new deployment is temporarily blocked by the account’s daily free deployment quota. Do not use either that preview or the stable older alias as final-branch evidence.

## Required build sequence

1. Migrate and verify isolated Neon staging.
2. Obtain a fresh deployment of the current branch once Vercel permits it; verify health and protected routes.
3. Add the Expo Actions secrets and run the manual Android and iOS development builds.
4. Install on physical devices and complete the checklist.
5. Complete the photo storage path, then record photo evidence.
6. Dana runs the isolated cash/check pilot and reviews policies, prices, photos, and launch answers.
7. Only after those gates pass may a separate store-release decision be considered. This pack does not authorize submission.

