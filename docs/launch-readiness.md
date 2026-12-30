# La Posta launch readiness\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [960fbf9a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/960fbf9a36a54adac8736286b0b52369e2cae997)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52680779232](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779232)
- Preceding PR CI: [run 52680785070](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680785070)
- Latest staging smoke: [run 52680779226](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52680779226)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

## Current authoritative status — December 30, 2026

This file is the single source of truth for the current launch decision and automated test count. The generated evidence block above is authoritative; older dated details below are historical context unless they are explicitly labeled current.

**Environment:** staging candidate only  
**Active branch:** `codex/expo-sdk54-api36-staging-v2`  
**Latest validated candidate:** [fd578ba2](https://github.com/outtaCitylim-source/la-posta-boutique/commit/fd578ba24f8526193f81097146804065c7acefca)
**Current branch head:** See [PR #33](https://github.com/outtaCitylim-source/la-posta-boutique/pull/33) for the exact head; documentation-only commits are not treated as the app-code source.
**Last verified runtime preview:** [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt) from runtime source `aa6e5ab1`.
**Latest candidate evidence:** [push CI 52677808960](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808960), [PR CI 52677814281](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677814281), and [staging smoke 52677808973](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808973) are green. The checks covered launch-doc sync, launch-doc verification, visual parity, 52 API tests, typecheck, Expo/mobile validation, and staging guards.
**Runtime health:** the current preview reports Postgres mode, schema-ready and durable-store-ready status, zero missing tables, 11 products, 81 units, and the approved Turquoise Belt seed price.  
**Candidate boundary:** the SDK54 branch is CI-, artifact-, and preview-verified. The canonical staging alias remains on its prior READY deployment until PR #33 is approved/merged or an explicit canonical staging promotion is authorized. No production deployment or store submission is part of this candidate.
### What is verified now

- [Visual-refresh Android run 52674854089](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52674854089) passed on source `fd578ba2`; [artifact 18208219087](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18208219087) is non-expired and contains the Muse-aligned staging APK with SHA-256 `1e97208c54ceefeed6e7670bca0ad37dcfc9f6300df32388db2f493860a72168`. This is a build artifact, not physical-device evidence.
- [Candidate CI 52677808960](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808960) passed **52 API tests, 0 failed**, API typecheck, Expo config validation, web export, mobile validation, staging safety guards, and visual parity on the SDK54 branch. The [PR CI run 52677814281](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677814281) is also green.
- [Staging smoke run 52677808973](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808973) passed against the canonical alias. It verified Postgres mode, schema-ready and durable-store-ready status, zero missing tables, 11 products, 81 units, the Turquoise Belt at 9890 cents, public reads, and protected admin routes returning 401.
- The last verified runtime preview is from `aa6e5ab1`. The current visual candidate from `fd578ba2` is CI-verified but has not replaced the runtime preview because Vercel returned HTTP 402 `api-deployments-free-per-day`; no candidate deployment was created, and no PINs, secrets, or writes were used.
- [Read-only staging smoke artifact 17902214859](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17902214859) retains the sanitized health/catalog/admin-guard JSON from that run.
- [Android run 50960529910](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50960529910) built the staging release APK successfully from `e38ba5e0`. Its ARM64 emulator attempt is retained as a failed compatibility experiment; it is not device evidence.
- [Android run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the staging release APK successfully on workflow head `a82d7974`, but its emulator evidence job failed. The diagnostic artifact is [17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619). It recorded guest DNS failure (`unknown host la-posta-boutique-staging.vercel.app`) and the slow software install exceeded the helper wrapper; it did not produce a valid API-connected UI pass.
- [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) completed successfully on the corrected API 34 x86_64 software-emulated path. The APK build passed, the installed `com.laposta.boutique` package launched, and [evidence artifact 17512354222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17512354222) records the exact `STAGING · Development build · API connected` marker, 11-product/81-unit catalog, and screenshot. This is hosted-emulator evidence, not physical-device proof.
- [Latest Android run 50988698303 (attempt 2)](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed after the first attempt encountered transient hosted-emulator DNS failure. Retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the strict `STAGING · Development build · API connected` marker and produced [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277); the same run retained [staging APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). This is hosted-emulator evidence, not physical-device proof.
- [Latest Android retry run 51108484027](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51108484027) did not replace the hosted pass: the APK launched and rendered the La Posta hero, package, catalog seed, and truthful `STAGING · Development build · Seed preview` state, but the emulator repeatedly reported `unknown host la-posta-boutique-staging.vercel.app` during its network preflight. [Diagnostic artifact 17571791174](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17571791174) is retained. This is a hosted-runner DNS/network failure, not evidence of an app crash or source regression; keep [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) as the latest passing hosted API-connected evidence.
- The immediately preceding Android candidate [run 80](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50916043835) proved the APK build but failed before app inspection because the hosted runner denied KVM access to the x86_64 image. Its sanitized diagnostics are [artifact 17488722906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17488722906). That is a runner limitation, not Android app evidence.
- Historical backup/restore proof is retained at [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926), but a current-release rerun remains open after later branch changes. No new write was performed.

### Native build status — December 30, 2026

- Android remains green at the source and hosted-emulator gates: the retained hosted API-connected evidence is [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303), with [UI evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) and [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). Physical Android testing is still open. EAS Android remains quota-blocked and must not be retried until the quota resets or the account plan changes.
- The latest iOS simulator attempt, [EAS run 51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093), reached Expo successfully with `EXPO_TOKEN`, used the explicit `macos-sonoma-14.6-xcode-16.1` image, and still failed in Expo's `INSTALL_PODS` phase with `spawn pod ENOENT`. [Sanitized evidence artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490) records the failure. This is an EAS builder/tool-path failure before Xcode compilation, not a La Posta API or UI test failure.
- Physical iOS remains open for two separate reasons: Apple internal-distribution credentials are not configured, and the current EAS builder has the CocoaPods tool-path failure. The safe next route is a local Mac build after Apple Developer access and CocoaPods/Xcode are ready; cloud EAS should be manually retried only after Expo resolves the image/tool issue.
- [Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The active candidate uses Expo SDK 54 with React Native 0.81.5; the regenerated lockfile, npm ci, typecheck, Expo config, and web export are green.

### Decision

**NO-GO for public release and NO-GO for Dana's internal pilot at this snapshot.**

The backend and source gates are green, but release readiness still requires current native evidence, real-device testing, guarded synthetic writes, photo persistence evidence, Dana's business-data approval, and final release approval. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

## Authoritative automated count

**52 API tests passed, 0 failed** in the authoritative [candidate CI run 52677808960](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808960), with [PR validation 52677814281](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677814281); [staging smoke 52677808973](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52677808973) is also green. Use **52/52** as the current automated count. Older counts such as 23, 29, 37, 42, and 43 are historical snapshots and do not override 52/52. The last verified runtime preview is `aa6e5ab1`; the visual candidate remains pending a staging deployment after the Vercel quota resets.

## Verified staging state

- Health reports `configuredStoreMode=postgres`, `schemaReady=true`, `durableStoreReady=true`, `missingTableCount=0`, 11 products, 81 units, and the belt price 9890 cents.
- The approved seed remains 11 products and 81 units. Only the Turquoise Belt is priced at $98.90; ten prices remain intentionally blank.
- Cash/check P0 behavior is implemented. Stripe, Square, and Clover remain `not_connected`; no live card tender may be presented as a succeeded processor payment.
- Inventory migration remains valid: staging database verification run 50664237764 passed the additive migration without reseeding.
- Historical backup/restore proof is retained at [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926); rerun backup/restore against the current release after any later schema or seed change before pilot approval.
- The [responsive storefront visual evidence run 51924283670](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51924283670) passed Chromium desktop/tablet/phone capture; its [sanitized artifact 17903075708](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17903075708) is retained. The Muse reference remains a visual direction; it is not device evidence. Mac Safari, iPhone, iPad, and Android visual review still require recorded tests.
- Candidate-triggered [web visual run 51928188539](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188539) remains historical diagnostic evidence: it rendered the canonical alias and stopped when that alias lacked the candidate hero copy. The workflow now requires exact deployment identity; candidate source styling remains covered by the CI visual-parity guard.
  The last verified runtime preview is deployed and verified at https://la-posta-boutique-staging-9kbk1t3eu.vercel.app from `aa6e5ab1`. The current visual candidate from `fd578ba2` is not live yet because Vercel's deployment quota returned HTTP 402; the canonical alias and production remain untouched.
- Android package identity is `com.laposta.boutique`. The current APK is staging-only and signed for internal testing, not store release.

## Release blockers in exact order

1. **Android hosted evidence is closed.** [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) and [retry job 157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) passed, and [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) is retained. The next gate is physical Android installation and business-flow evidence; do not treat hosted-emulator evidence as physical-device proof.

2. **Physical devices.** Install the current APK on a real Android device. After Apple Developer access is active, register the iPhone and iPad, create an iOS development build, install it, and complete the iPhone/iPad checklist. Test the Mac browser against staging.
3. **Guarded synthetic staging evidence.** Run the [staging write evidence workflow](../actions/workflows/staging-write-evidence.yml) and [photo evidence workflow](../actions/workflows/staging-photo-evidence.yml) only with synthetic credentials and explicit `YES`. Verify cash/check sale, receipt, duplicate tap, receiving, refund, void, closeout, reservation oversell protection, photo persist/reload/remove, and final 11/81 invariants.
4. **Dana-owned business inputs.** Dana supplies and approves the ten missing prices, real photos, policies, launch answers, privacy/support URLs, hours, staff/PIN setup, and pilot scope. Engineering must not fabricate these values.
5. **Payment approval.** P0 is cash/check-first. A public card-payment launch needs Dana/provider approval, test-mode credentials in the secret manager, a complete Stripe test matrix, and truthful connected/succeeded wording. Do not use real card data.
6. **Release metadata and approval.** Confirm the final icon, splash, bundle/package identity, privacy/support metadata, Apple signing, Google Play/Apple account readiness, and written release approval. Submission remains outside this workstream.

## Evidence rule

A source CI pass, APK artifact, iOS Simulator build, hosted emulator compile, browser design preview, or Muse screenshot is not physical-device proof. Every closed device gate needs the build ID, platform/profile, device model, OS, tester, timestamp, sanitized screenshots or logs, and the workflow/artifact URL.

## Safety boundary

- Staging only; never write production.
- Synthetic accounts and approved seed only.
- Never place PINs, tokens, database URLs, certificates, private keys, or payment credentials in chat, source, screenshots, or artifacts.
- Do not activate live card payments.
- Do not submit to Apple App Store or Google Play.
- Do not retry Android EAS while its quota is exhausted.
- Do not automatically retry iOS EAS while the builder reports `spawn pod ENOENT`; use the local Mac path or wait for an Expo image/tool fix.
