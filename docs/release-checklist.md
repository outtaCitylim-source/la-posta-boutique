# La Posta release checklist

This checklist follows [docs/launch-readiness.md](launch-readiness.md), which is the authoritative current status and test count. It records gates; it does not authorize production writes, live cards, or store submission.

## Current candidate — December 24, 2026

- Branch: `main`; current source [6347147d](https://github.com/outtaCitylim-source/la-posta-boutique/commit/6347147d255d582866e6a494e2754cab4326a880).
- [CI run 51484698520](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51484698520) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity on current `main`.
- [Staging smoke run 51483043135](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043135) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin routes.
- [Database verification run 51483043153](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043153) and [backup/restore run 51483043118](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043118) passed on the canonical staging environment.
- [Android run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the current staging release APK successfully; build job [157341670912](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850/job/157341670912) passed.
- Hosted Android emulator job [157344873736](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850/job/157344873736) failed with guest DNS resolution and slow-install timeout; [diagnostic artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained. It is not a UI pass.
- Corrected Android revalidation [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) completed successfully with the expanded DNS/network and timeout settings. [evidence artifact 17512354222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17512354222) contains the passing hosted UI evidence.
- [Latest Android run 50988698303 (attempt 2)](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed after the first attempt encountered transient hosted-emulator DNS failure. Retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the strict `STAGING · Development build · API connected` marker and produced [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277); the same run retained [staging APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). This is hosted-emulator evidence, not physical-device proof.
- [Latest Android retry run 51108484027](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51108484027) did not replace the hosted pass: the APK launched and rendered the La Posta hero, package, catalog seed, and truthful `STAGING · Development build · Seed preview` state, but the emulator repeatedly reported `unknown host la-posta-boutique-staging.vercel.app` during its network preflight. [Diagnostic artifact 17571791174](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17571791174) is retained. This is a hosted-runner DNS/network failure, not evidence of an app crash or source regression; keep [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) as the latest passing hosted API-connected evidence.
- [Current main APK build 51483043109](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043109) completed the staging APK build successfully in [job 159100066904](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043109/job/159100066904); [artifact 17726127423](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17726127423) is the current APK for physical Android testing. The same run's emulator job [159105082761](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043109/job/159105082761) completed failed after 12 guest-DNS attempts returned `unknown host la-posta-boutique-staging.vercel.app`. The APK installed and rendered the La Posta staging screen and truthful seed-preview state, but this is not API-connected evidence; [diagnostic artifact 17728501587](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17728501587) is retained.
- Public launch and Dana pilot remain **NO-GO** until the open gates below close.

## Gate state

- [x] API/source CI, typecheck, Expo config, web export, mobile validation, route guards, and visual parity.
- [x] Canonical staging health, durable Postgres, approved seed, public reads, and protected admin guards.
- [x] Inventory migration and retained backup/restore evidence: [database run 51483043153](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043153), [backup/restore run 51483043118](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51483043118). Re-run backup/restore after a later schema or seed change.
- [x] Current-source Android release APK packaging.
- [x] Latest hosted Android emulator terminal evidence for Android [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303); [retry job 157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the API-connected marker and [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277).
- [ ] Physical Android installation and business-flow evidence.
- [ ] Apple Developer access, registered iPhone/iPad, iOS credentials, and physical iOS development build.
- [ ] Physical iPhone/iPad and Mac browser evidence.
- [ ] Guarded synthetic write evidence: receiving, cash/check, receipt, duplicate tap, reservation oversell, refund, void, closeout, and final seed invariants.
- [ ] Guarded synthetic photo persist/reload/remove evidence.
- [ ] Dana's ten prices, real photos, policies, launch answers, URLs/hours, staff/PIN setup, and pilot approval.
- [x] P0 payment truth: Stripe/Square/Clover remain \`not_connected\`; card-terminal behavior never reports processor success.
- [ ] Public card-payment matrix after separate Dana/provider test-mode approval.
- [ ] Final icon, splash, package/bundle identity, privacy/support metadata, signing, store-account readiness, and written release approval.

## Exact next order

1. Treat hosted Android evidence as closed from [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303).
2. Install the retained APK from [artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) on a physical Android device and complete the Android checklist.
3. Activate Apple Developer access, register iPhone/iPad, build \`ios/development\`, install, and complete the iPhone/iPad checklist.
4. Test Mac browser storefront and business workflows.
5. Run guarded write/photo workflows with synthetic credentials and explicit YES.
6. Restore and verify the approved seed; inspect artifacts for secrets.
7. Dana supplies/approves business data and completes the cash/check pilot.
8. Only with separate approval, run the payment matrix and finish release metadata.

## Mobile source validation

    cd apps/mobile
    npm ci --ignore-scripts --no-audit --no-fund
    npm run validate

This is a source/config/export gate, not physical-device evidence. Use [docs/ios-development-handoff.md](ios-development-handoff.md) for the Apple-first build path.

## Safety

- Staging only; no production writes.
- Synthetic data only; no Dana production PIN or real card data.
- No secrets in chat, source, logs, screenshots, or artifacts.
- No App Store or Google Play submission.
