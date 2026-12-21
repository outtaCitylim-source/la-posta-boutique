# La Posta release checklist

This checklist follows [docs/launch-readiness.md](launch-readiness.md), which is the authoritative current status and test count. It records gates; it does not authorize production writes, live cards, or store submission.

## Current candidate — December 21, 2026

- Branch: \`codex/staging-native-rebased\`, head [aadc691c](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aadc691c99fd5bdb33cfd4a9b68d4ad7b47f171d).
- [CI run 50845488471](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488471) passed **52/52 API tests**, typecheck, Expo config, web export, mobile validation, staging guards, and visual parity.
- [Staging smoke run 50845488497](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488497) passed Postgres/schema/durable-store readiness, 11 products, 81 units, public reads, and protected admin routes.
- [Android run 50845488495](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495) built the staging release APK successfully; [artifact 17455604906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17455604906) has SHA-256 \`a43c167666b3df361252c87f4d9abd793c9c39557ffbc52ce6ec7d7ff66fefa2\`.
- The hosted Android job [156932960503](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495/job/156932960503) remains **in progress**. It is not a current UI pass and has no current evidence artifact yet.
- Public launch and Dana pilot remain **NO-GO** until the open gates below close.

## Gate state

- [x] API/source CI, typecheck, Expo config, web export, mobile validation, route guards, and visual parity.
- [x] Canonical staging health, durable Postgres, approved seed, public reads, and protected admin guards.
- [x] Inventory migration and retained backup/restore evidence. Re-run backup/restore after a later schema or seed change.
- [x] Current-source Android release APK packaging.
- [ ] Hosted Android emulator terminal evidence for the current run.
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

1. Let the current Android hosted job finish and retain only terminal evidence.
2. Install the retained APK on a physical Android device and complete the Android checklist.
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
