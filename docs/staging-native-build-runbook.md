# La Posta native build and device runbook

**Current snapshot:** December 21, 2026  
**Scope:** staging only; no production writes and no store submission.

- [CI run 50960530008](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50960530008) — **52/52 API tests passed** and mobile/source guards are green.
- [Staging smoke run 50966606813](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606813) — Postgres/schema/durable-store ready, 11 products, 81 units, public reads, protected admin routes.
- Current Android revalidation: [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) is active after the guest-DNS and slow-install fixes.
- The prior run 50966606850 failed hosted UI evidence; [diagnostic artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained.

## Build sequence

### Android

1. Wait for the current [Android workflow run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) to finish.
2. If the strict UI evidence passes, retain its sanitized evidence artifact; if it fails, use the diagnostic files to correct the runner/network issue.
3. After a current APK artifact is uploaded, install it on a real Android device.
4. Confirm the visible staging/development label, canonical API host, catalog, register, login, offline cash/check queue, receipt, restart, duplicate-tap, photo, permissions, and closeout behavior.
5. Record the physical test in [docs/device-test-checklist.md](device-test-checklist.md).

Do not submit the APK to Google Play. Do not retry EAS Android while the quota is exhausted.

### iPhone and iPad

1. Activate Apple Developer membership.
2. Connect each device to the Mac, trust the Mac, and enable Developer Mode.
3. From \`apps/mobile\`, run \`npm ci\` and \`npm run validate\`.
4. Register each device with \`npx eas-cli@latest device:create\`, then confirm with \`device:list\`.
5. Run \`npx eas-cli@latest credentials -p ios\` interactively.
6. Build \`npx eas-cli@latest build --platform ios --profile development --wait\`, or use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml).
7. Install the internal IPA and complete the iPhone/iPad sections of the device checklist.

### Guarded staging evidence

After device paths are available, run the [staging write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) with synthetic credentials and explicit \`YES\`. Verify cash/check, receiving, duplicate tap, reservations, refund, void, closeout, photo restore, and final 11/81 invariants.

### Evidence and release rule

Record device model, OS, build ID, profile, tester, timestamp, screenshots, receipt IDs, and pass/fail. A CI pass, simulator, APK artifact, hosted emulator, or Muse preview never replaces physical-device evidence. Do not call the pilot ready until native/device evidence, guarded staging evidence, and Dana's approval are complete. Do not activate live cards or submit to Apple/Google from this runbook.
