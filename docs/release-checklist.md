# La Posta Release Checklist

## Current state

- [x] CI and Expo configuration pass on the staging-native branch.
- [x] Schema-aware mobile staging status is implemented.
- [x] Device-local cash/check queue with idempotent retry is implemented.
- [x] Android development APK exists as an earlier staging artifact.
- [ ] Fresh Android build from the current branch.
- [ ] iOS development build and Apple signing.
- [ ] Physical iPhone, iPad, Android, and Mac browser evidence.
- [ ] Final-branch manual Neon schema/seed workflow artifact (live health is ready; main backup/restore evidence passed; final-branch workflow artifact remains open).
- [x] Backup/restore evidence exists from the main-branch staging verification; final-branch rerun remains open.
- [x] Final-branch Vercel deployment and staging smoke pass ([deployment](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/9ZVwgeoNCrXaEguCujboP8j2s2vk), [smoke 97](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47980771081)).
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

