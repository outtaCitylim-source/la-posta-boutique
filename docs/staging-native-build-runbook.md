# La Posta native build and device runbook\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->\n\n## Generated current evidence snapshot\n\n- Snapshot date: 2026-12-29\n- Staging branch: `codex/expo-sdk54-api36-staging-v2`\n- Current branch head: [3f4eb1c2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/3f4eb1c2797552bb7e2b668b1f34d4c94572748d)\n- Runtime source covered by the latest full validation: [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957b2690249da0c6d0c56f4346fc44ef36c)\n- Latest push CI: [run 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681)\n- Preceding PR CI: [run 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632)\n- Latest staging smoke: [run 52634145608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145608)\n- Automated result: **52/52 API tests passed**\n- Current branch preview: [https://la-posta-boutique-staging-ov5ec2fxy.vercel.app](https://la-posta-boutique-staging-ov5ec2fxy.vercel.app) · [dpl_CnRydQam8ov1wy1FsJ4deAu7bkNg](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/CnRydQam8ov1wy1FsJ4deAu7bkNg)\n- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).\n- Scope: staging only; no production writes, real payment data, or store submission.\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Current snapshot:** December 28, 2026  
**Scope:** staging only; no production writes and no store submission.
**Candidate:** [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2), source baseline [`1dc7b9bf`](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1dc7b9bf3f9572851b3af852a9fe44d3353eaa10), reconciled with current `main` in draft PR [#33](https://github.com/outtaCitylim-source/la-posta-boutique/pull/33).
**Runtime note:** the canonical staging alias remains deployed from `main` until the candidate is reviewed and deliberately deployed.

- [Push CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [PR CI run 52346620694](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346620694) — **52/52 API tests passed** and mobile/source guards are green.
- [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711) — Postgres/schema/durable-store ready, 11 products, 81 units, public reads, protected admin routes.
- Current SDK54 Android Gradle build: [run 51928188553](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188553), [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326), SHA-256 `dcab1042c95457ada0b1b4b7b97295fcb4f55869342ed5aca4f91c49f10cf9d3`. This is a build artifact, not physical-device proof.
- Latest Android hosted revalidation: [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed on retry; [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the strict API-connected UI marker, and [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805) is retained. Hosted evidence is not physical-device proof.
- The prior run 50966606850 failed hosted UI evidence; [diagnostic artifact 17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619) is retained.

## Build sequence

### Android

1. Record [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) as a hosted-emulator PASS and retain [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) plus [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805).
2. Move to physical Android installation and business-flow evidence; hosted evidence does not substitute for a real device.
3. Install the current SDK54 APK from [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326) on a real Android device.
4. Confirm the visible staging/development label, canonical API host, catalog, register, login, offline cash/check queue, receipt, restart, duplicate-tap, photo, permissions, and closeout behavior.
5. Record the physical test in [docs/device-test-checklist.md](device-test-checklist.md).

Do not submit the APK to Google Play. Do not retry EAS Android while the quota is exhausted.

### iPhone and iPad

1. Activate Apple Developer membership.
2. Connect each device to the Mac, trust the Mac, and enable Developer Mode.
3. From `apps/mobile`, run `npm ci` and `npm run validate`.
4. Register each device with `npx eas-cli@latest device:create`, then confirm with `device:list`.
5. Run `npx eas-cli@latest credentials -p ios` interactively.
6. Run `npm run build:ios:device`, or use the [dedicated iOS workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-ios-device.yml).
7. Install the internal IPA and complete the iPhone/iPad sections of the device checklist.

### Guarded staging evidence

After device paths are available, run the [staging write workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) and [photo workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml) with synthetic credentials and explicit `YES`. Verify cash/check, receiving, duplicate tap, reservations, refund, void, closeout, photo restore, and final 11/81 invariants.

### Evidence and release rule

Record device model, OS, build ID, profile, tester, timestamp, screenshots, receipt IDs, and pass/fail. A CI pass, simulator, APK artifact, hosted emulator, or Muse preview never replaces physical-device evidence. Do not call the pilot ready until native/device evidence, guarded staging evidence, and Dana's approval are complete. Do not activate live cards or submit to Apple/Google from this runbook.

## Current blocker update

The latest simulator attempt [51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093) used the explicit `macos-sonoma-14.6-xcode-16.1` image and still failed at `INSTALL_PODS` with `spawn pod ENOENT`; [artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490) is the sanitized record. This is a remote EAS tool-path failure before Xcode compilation. Automatic EAS push triggers are disabled. Proceed with local Mac/Xcode/CocoaPods testing after Apple Developer access, or manually retry EAS only after the builder issue is resolved.


## Mobile dependency alignment — December 24, 2026

[Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The active branch uses Expo SDK 54 with React Native 0.81.5; the earlier SDK52/React Native 0.76.x wording is historical and does not describe this candidate.
