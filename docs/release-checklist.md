# La Posta Release Checklist

## Current state

- [x] CI and Expo configuration pass on the staging-native branch ([CI 265](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47984350705)).
- [x] Schema-aware mobile staging status is implemented.
- [x] Device-local cash/check queue with idempotent retry is implemented.
- [x] Android development APK exists as an earlier staging artifact.
- [ ] Fresh Android build from the current branch (`EXPO_TOKEN` is currently missing from Actions secrets).
- [ ] iOS development build and Apple signing.
- [ ] Physical iPhone, iPad, Android, and Mac browser evidence.
- [x] Final-branch Neon schema/seed/invariant artifact ([run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864), [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458)).
- [ ] Backup/restore evidence: final-branch run skipped it because `STAGING_BACKUP_RESTORE` was not enabled; a separate restore database and rerun are still required.
- [x] Final-branch Vercel deployment and staging smoke pass ([deployment GjfHpNag7tDtGXWPpA893DUT7fxT](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/GjfHpNag7tDtGXWPpA893DUT7fxT), [smoke 119](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47984350754)).
- [x] EAS workflow refuses a non-canonical or production API URL.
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

