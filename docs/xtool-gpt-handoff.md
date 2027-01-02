# La Posta Boutique — xTool GPT handoff

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [1ea82f4b](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1ea82f4b1f53067ae9b3ef3497fbe834d92e6771)
- Runtime source covered by the latest full validation: [1ea82f4b](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1ea82f4b1f53067ae9b3ef3497fbe834d92e6771)
- Latest push CI: [run 52730318616](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318616)
- Preceding PR CI: [run 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216)
- Latest staging smoke: [run 52730318799](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318799)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-bb567tyno.vercel.app](https://la-posta-boutique-staging-bb567tyno.vercel.app) · [dpl_G3mHEgvyfQ999ZVid3WxPq6KXLQU](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/G3mHEgvyfQ999ZVid3WxPq6KXLQU)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Purpose:** Continue this existing La Posta Boutique staging project toward a verified internal pilot. Do not restart or replace the application.

## Repository and safety

- Repository: https://github.com/outtaCitylim-source/la-posta-boutique
- Pull request: https://github.com/outtaCitylim-source/la-posta-boutique/pull/33
- Branch: `codex/expo-sdk54-api36-staging-v2`
- Current branch head: [1ea82f4b1f53067ae9b3ef3497fbe834d92e6771](https://github.com/outtaCitylim-source/la-posta-boutique/commit/1ea82f4b1f53067ae9b3ef3497fbe834d92e6771)
- PR #33 is draft, open, and unmerged. Do not merge or promote without Dillon's explicit approval.
- Work is staging-only. Do not write production, submit to either app store, connect live card credentials, or process real payments.
- Never place PINs, tokens, database URLs, Apple credentials, certificates, private keys, or device UDIDs in chat, source, screenshots, or artifacts.

## Authoritative verified state

- [Push CI 52730318616](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318616) is green with **52/52 API tests passed**, plus typecheck, Expo/mobile validation, visual parity, launch-doc verification, and staging/payment guards.
- [Staging smoke 52730318799](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52730318799) is green. Stable staging is Postgres-backed and schema/durable-store ready with 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- Verified runtime preview: [https://la-posta-boutique-staging-bb567tyno.vercel.app](https://la-posta-boutique-staging-bb567tyno.vercel.app) from runtime source `1ea82f4b1f53067ae9b3ef3497fbe834d92e6771`, deployment `dpl_G3mHEgvyfQ999ZVid3WxPq6KXLQU`. The canonical staging alias is assigned to this deployment and health has returned HTTP 200 with Postgres ready.
- Visual contract is the Muse-aligned light boutique direction: pink/magenta, blush/light surfaces, turquoise accents, gold staging strip, readable dark type. Automated parity is green; physical visual review remains open.

## Native evidence

### Android

- [Build run 52684930227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52684930227) passed from source [b39a4735](https://github.com/outtaCitylim-source/la-posta-boutique/commit/b39a4735dc2ae2f92b61ece82ea300d77069385f).
- [Artifact 18213069535](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18213069535) contains the staging APK and manifest.
- APK SHA-256: `94ff84d31ce4e2623b7aa4390a947d740e748991cee2b57ab1a313d9978a15d7`.
- Package: `com.laposta.boutique`; debug-development staging build.
- This is not physical Android evidence.

### iOS

- [Simulator build run 52728278074](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52728278074) passed native compilation with Expo prebuild, CocoaPods, and manual React Native Codegen.
- [Artifact 18232746202](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18232746202) contains the unsigned simulator app; ZIP digest `sha256:c2e21450d3d33305d580a3c0bcad2211cc78aee551da3a22ed3a01640d9f6fd9`.
- This is not a signed iPhone/iPad build. Apple Developer signing, device registration, and physical-device evidence remain open.
- Prior cloud EAS attempt [52682426128](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682426128) stopped before an IPA because included credits were exhausted and internal-distribution credentials were unavailable in noninteractive mode. Do not retry until those gates change.

## Exact next work order

1. Install the Android artifact on a real phone and record sanitized evidence for staging marker, login, catalog, receiving, duplicate-tap retry, camera photo upload/reload/remove, offline/reconnect, cash/check sale, receipt, refund, void, and closeout.
2. On the Mac, prepare Xcode/CocoaPods and run the branch in Xcode. Register the iPhone/iPad and use a signed development profile. Create local `apps/mobile/.env.local` with only:
   ```
   EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app
   EXPO_PUBLIC_ENVIRONMENT=staging
   ```
   Never put secrets in that file.
3. Run the current staging receiving and photo workflows against the canonical alias after the private synthetic secret gate is complete. The alias and branch deployment are now aligned. Never paste a PIN or secret in chat.
4. Rerun current-release staging backup/restore against the aligned branch deployment and retain the sanitized artifact.
5. Dana supplies/approves business inputs and completes an unaided pilot.
6. Keep cards disconnected. Only after written approval may release metadata, promotion, production work, or store preparation be considered.

## Definition of done

Do not call the project complete until current backup/restore, authenticated receiving/photo evidence, physical Android evidence, physical iPhone/iPad evidence, staff login, catalog, receiving, duplicate-tap retry, offline/reconnect, cash/check sale, receipt, refund, void, closeout, and Dana's unaided pilot approval are all evidenced. No production deployment or store submission is part of this work.


## Dec 30 staging API handoff reconciliation

The pasted Dec 30 handoff named three failures, but the current branch and run evidence distinguish them:

- The current branch contains `scripts/verify-staging-writes.mjs` and `scripts/verify-staging-photo.mjs`; it does not contain the older `verify-staging-write.mjs` or `verify-photo-evidence.mjs` names.
- Current router inspection finds no `draft` endpoint. The current P0 workflow does not implement AI intake/draft creation; that remains post-P0. Run [52708984074](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52708984074) did not execute a draft verifier.
- The sanitized run logs show the write verifier stopped on a transient TLS connection failure during login, while the photo verifier reached the photo contract and failed because the Postgres write response did not include the persisted `imageKey`.
- Fixed on the staging branch: Postgres `setProductPhoto()` now returns the photo-aware `getProduct()` result after persisting media. The disposable Postgres integration test now covers set, catalog reload, and delete.
- The claim `500` from run [52706524454](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52706524454) was observed on the older runtime. The corrected atomic claim implementation is now on the canonical staging deployment; an authenticated live claim probe is still required before calling the claim lane green.
- The current branch deployment is READY and assigned to the canonical staging alias. No production deployment, payment connection, or store submission was attempted. Run the guarded receiving/photo workflow with the private secrets and explicit `YES` confirmation.
