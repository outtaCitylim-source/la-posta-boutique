# La Posta Release Checklist

## Current state

- [x] CI and Expo configuration pass on the staging-native branch ([CI 295](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48404692483)).
- [x] Schema-aware mobile staging status is implemented.
- [x] Device-local cash/check queue with idempotent retry is implemented.
- [x] Current staging branch Android development APK produced by [workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and retained as [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) (57.6 MB, non-expired, CI-only debug signing).
- [ ] Expo-managed Android EAS build: prior fallback [48406025951](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48406025951) failed with `EAS_BUILD_UNKNOWN_GRADLE_ERROR` on the older missing-splash revision; corrected retries [run 48415827301](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415827301), [run 48415956368](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415956368), and [run 48415971987](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48415971987) are running from the fixed branch.
- [x] iOS Simulator development build completed in [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). [ ] Physical iPhone/iPad signed build and device evidence.
- [ ] Physical iPhone, iPad, Android, and Mac browser evidence.
- [x] Final-branch Neon schema/seed/invariant artifact ([run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864), [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458)).
- [x] Backup/restore evidence verified in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
- [x] Final-branch Vercel deployment and staging smoke pass ([canonical staging project](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging), [smoke 149](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47990524418)).
- [x] EAS workflow refuses a non-canonical or production API URL.
- [x] EAS workflow generates an ephemeral Android debug signing keystore for the remote staging build; it contains no production/store credential.
- [x] Product photo capture plus bounded database-backed upload/storage path implemented; device/live staging evidence remains.
- [ ] Dana’s prices, photo approvals, policies, launch answers, and pilot approval.
- [ ] Cash/check sale, receipt, refund, void, closeout, consent, and duplicate-tap evidence.
- [ ] Stripe test matrix after Dana authorizes test mode.
- [ ] Final store metadata and release approval.

## Safety rules

- No production writes.
- No live customer data, Dana’s production PIN, or live payment credentials.
- Card states remain disabled or truthful until a separate provider test matrix passes.
- No App Store or Google Play submission in this workstream.

