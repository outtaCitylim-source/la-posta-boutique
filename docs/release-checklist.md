# La Posta Release Checklist

## Current state

- [x] CI and Expo configuration pass on the staging-native branch ([CI 245](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47981397994)).
- [x] Schema-aware mobile staging status is implemented.
- [x] Device-local cash/check queue with idempotent retry is implemented.
- [x] Android development APK exists as an earlier staging artifact.
- [ ] Fresh Android build from the current branch.
- [ ] iOS development build and Apple signing.
- [ ] Physical iPhone, iPad, Android, and Mac browser evidence.
- [ ] Final-branch manual Neon schema/seed workflow artifact (live health is ready; main backup/restore evidence passed; final-branch workflow artifact remains open).
- [x] Backup/restore evidence exists from the main-branch staging verification; final-branch rerun remains open.
- [x] Final-branch Vercel deployment and staging smoke pass ([deployment BXoufuc](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BXoufucPRHbd79NC3UsaTdZhJtMV), [smoke 99](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47981398202)).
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

