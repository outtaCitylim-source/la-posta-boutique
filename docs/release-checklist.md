# La Posta Release Checklist

## Current state

- [x] CI and Expo configuration pass on the staging-native branch ([CI 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016612)).
- [x] Schema-aware mobile staging status is implemented.\n- [x] Backend durability gate: CI 48436016612 passes 36 API tests, including canonical schema bootstrap and durable hashed staff sessions; smoke 48436016647 is green.
- [x] Device-local cash/check queue with idempotent retry is implemented.
- [x] Current staging branch Android development APK produced by [workflow 48413069985](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48413069985) and retained as [artifact 16339368425](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16339368425) (149,919,137 bytes, non-expired, CI-only debug signing).
- [x] Expo-managed Android EAS development build completed in [run 48424434446](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48424434446), retained as [artifact 16345497872](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16345497872), with Expo build [901749be](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/901749be-f5f0-4856-a973-365394249c55), package `com.laposta.boutique`, 149,919,137-byte APK, and SHA-256 `e8a1924e9f2c2a07f535ec8c662a4426edb3bd9ac7ca09f187c1b31604adeb42`. No store submission.
- [x] iOS Simulator development build completed in [EAS build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). [ ] Physical iPhone/iPad signed build and device evidence; the first physical EAS attempt [48432092023](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48432092023) is documented as blocked on missing Apple distribution credentials.
- [ ] Physical iPhone, iPad, Android, and Mac browser evidence.
- [x] Final-branch Neon schema/seed/invariant artifact ([run 47982930864](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864), [artifact 16131879458](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47982930864/artifacts/16131879458)).
- [x] Backup/restore evidence verified in [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) with retained [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
- [x] Final-branch Vercel deployment and staging smoke pass ([canonical staging project](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging), [smoke 48436016647](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016647)).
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

