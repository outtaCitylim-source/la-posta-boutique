# La Posta launch readiness\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-29
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Current branch head: [52f42b95](https://github.com/outtaCitylim-source/la-posta-boutique/commit/52f42b95b60298150494f2d13faf2e07150b8dd8)
- Runtime source covered by the latest full validation: [52f42b95](https://github.com/outtaCitylim-source/la-posta-boutique/commit/52f42b95b60298150494f2d13faf2e07150b8dd8)
- Latest push CI: [run 52639662979](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52639662979)
- Preceding PR CI: [run 52639669793](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52639669793)
- Latest staging smoke: [run 52639663634](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52639663634)
- Automated result: **52/52 API tests passed**
- Current branch preview: [https://la-posta-boutique-staging-j4yd1fg3i.vercel.app](https://la-posta-boutique-staging-j4yd1fg3i.vercel.app) · [dpl_9pPEJHmZZtBYGojzkpeZna9j7Ris](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/9pPEJHmZZtBYGojzkpeZna9j7Ris)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

## Current authoritative status — December 29, 2026

This file is the single source of truth for the current launch decision and automated test count. Other README, checklist, runbook, and evidence files must link here rather than inventing a competing status.

**Environment:** canonical staging only  
**Active branch:** `codex/expo-sdk54-api36-staging-v2`  
**Latest code-bearing candidate source:** [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957b2690249da0c6d0c56f4346fc44ef36c) (latest fully CI-tested source; subsequent changes remain documentation-only)
**Latest fully CI-tested source:** [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957b2690249da0c6d0c56f4346fc44ef36c)
**Latest fully CI-tested mobile/workflow source:** [d59fe957](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d59fe957b2690249da0c6d0c56f4346fc44ef36c)
**Application hardening baseline:** [d2b9a03e](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d2b9a03e13ce63c355e285686247e76bb3659c55)  
**Canonical API:** [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app)  
**Canonical deployment record:** [Vercel deployment dpl_4YJ8ZChDuKRtBgW6X2aLeohFeqTE](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/dpl_4YJ8ZChDuKRtBgW6X2aLeohFeqTE) is READY and serves the canonical staging alias; the health endpoint verifies Postgres/schema/durable-store readiness but does not expose the source SHA.
**Deployment identity contract:** [5255f557](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5255f557abe5c5731fd8fd7886069bd9bccaedfc) adds the read-only health metadata and [manual verification workflow](../actions/workflows/staging-deployment-identity.yml). The current runtime candidate is deployed and verified on the READY non-canonical Vercel preview [la-posta-boutique-staging-oljh71i9i.vercel.app](https://la-posta-boutique-staging-oljh71i9i.vercel.app) with deployment [dpl_2WJynniR5maFuKXKewyW6wXoVch6](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/2WJynniR5maFuKXKewyW6wXoVch6): HTTP 200, `deployment.commitSha=d59fe957b2690249da0c6d0c56f4346fc44ef36c`, Postgres/schema/durable-store ready, 11 products, 81 units, belt price 9890 cents, and the approved Muse-directed light storefront tokens/fonts. The canonical alias remains unchanged; this preview is the application evidence target.
**Latest code validation:** [push CI 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681) and the preceding [PR CI 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632) are green; [staging smoke 52634145608](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145608) is also green. The full jobs passed launch-doc verification, visual parity, **52 API tests**, typecheck, Expo validation, mobile validation, and staging guards. The later branch commits are documentation-only evidence clarifications; the approved 523466 runs remain the protected historical authority.

**Candidate boundary:** the SDK 54 branch is CI-, artifact-, and preview-deployment-verified. The canonical alias remains on its prior READY deployment until PR #33 is approved/merged or an explicit canonical staging promotion is authorized. No production deployment or store submission is part of this candidate.

### What is verified now

- [SDK 54 Android Gradle run 51928188553](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188553) compiled and uploaded a staging-only development APK from `81291d88`; [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326) contains the APK, SHA-256 file, and staging build manifest. SHA-256: `dcab1042c95457ada0b1b4b7b97295fcb4f55869342ed5aca4f91c49f10cf9d3`. This is a build artifact, not physical-device evidence.
- [Candidate CI 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681) passed **52 API tests, 0 failed**, API typecheck, Expo config validation, web export, mobile validation, all staging safety guards, and the visual-parity guard on the SDK54 branch. The preceding [PR CI run 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632) is also green.
- [Staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711) passed against the canonical alias. It verified Postgres mode, schema-ready and durable-store-ready status, zero missing tables, 11 products, 81 units, the Turquoise Belt at 9890 cents, public reads, and protected admin routes returning 401.
- The candidate includes a **read-only deployment identity verifier**. The current preview deployment was checked directly and reports `deployment.commitSha=d59fe957b2690249da0c6d0c56f4346fc44ef36c`, with no PINs, secrets, or writes. The canonical-alias identity check remains pending until PR #33 is approved/merged or staging is explicitly promoted.
- [Read-only staging smoke artifact 17902214859](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17902214859) retains the sanitized health/catalog/admin-guard JSON from that run.
- [Android run 50960529910](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50960529910) built the staging release APK successfully from `e38ba5e0`. Its ARM64 emulator attempt is retained as a failed compatibility experiment; it is not device evidence.
- [Android run 50966606850](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50966606850) built the staging release APK successfully on workflow head `a82d7974`, but its emulator evidence job failed. The diagnostic artifact is [17510128619](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17510128619). It recorded guest DNS failure (`unknown host la-posta-boutique-staging.vercel.app`) and the slow software install exceeded the helper wrapper; it did not produce a valid API-connected UI pass.
- [run 50972214418](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50972214418) completed successfully on the corrected API 34 x86_64 software-emulated path. The APK build passed, the installed `com.laposta.boutique` package launched, and [evidence artifact 17512354222](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17512354222) records the exact `STAGING · Development build · API connected` marker, 11-product/81-unit catalog, and screenshot. This is hosted-emulator evidence, not physical-device proof.
- [Latest Android run 50988698303 (attempt 2)](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed after the first attempt encountered transient hosted-emulator DNS failure. Retry job [157433593854](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303/job/157433593854) verified the strict `STAGING · Development build · API connected` marker and produced [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277); the same run retained [staging APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). This is hosted-emulator evidence, not physical-device proof.
- [Latest Android retry run 51108484027](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51108484027) did not replace the hosted pass: the APK launched and rendered the La Posta hero, package, catalog seed, and truthful `STAGING · Development build · Seed preview` state, but the emulator repeatedly reported `unknown host la-posta-boutique-staging.vercel.app` during its network preflight. [Diagnostic artifact 17571791174](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17571791174) is retained. This is a hosted-runner DNS/network failure, not evidence of an app crash or source regression; keep [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) as the latest passing hosted API-connected evidence.
- The immediately preceding Android candidate [run 80](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50916043835) proved the APK build but failed before app inspection because the hosted runner denied KVM access to the x86_64 image. Its sanitized diagnostics are [artifact 17488722906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17488722906). That is a runner limitation, not Android app evidence.
- The current staging database verification run 50664237764 passed. The backup/restore evidence is [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with artifact 17381815926 (https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

### Native build status — December 29, 2026

- Android remains green at the source and hosted-emulator gates: the retained hosted API-connected evidence is [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303), with [UI evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) and [APK artifact 17518206805](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17518206805). Physical Android testing is still open. EAS Android remains quota-blocked and must not be retried until the quota resets or the account plan changes.
- The latest iOS simulator attempt, [EAS run 51232333093](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51232333093), reached Expo successfully with `EXPO_TOKEN`, used the explicit `macos-sonoma-14.6-xcode-16.1` image, and still failed in Expo's `INSTALL_PODS` phase with `spawn pod ENOENT`. [Sanitized evidence artifact 17621062490](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17621062490) records the failure. This is an EAS builder/tool-path failure before Xcode compilation, not a La Posta API or UI test failure.
- Physical iOS remains open for two separate reasons: Apple internal-distribution credentials are not configured, and the current EAS builder has the CocoaPods tool-path failure. The safe next route is a local Mac build after Apple Developer access and CocoaPods/Xcode are ready; cloud EAS should be manually retried only after Expo resolves the image/tool issue.
- [Mobile dependency alignment run 51475945691](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51475945691) passed React Native `0.76.9` lockfile regeneration, `npm ci`, typecheck, Expo config, and web export. The active candidate uses Expo SDK 54 with React Native 0.81.5; the regenerated lockfile, npm ci, typecheck, Expo config, and web export are green.

### Decision

**NO-GO for public release and NO-GO for Dana's internal pilot at this snapshot.**

The backend and source gates are green, but release readiness still requires current native evidence, real-device testing, guarded synthetic writes, photo persistence evidence, Dana's business-data approval, and final release approval. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

## Authoritative automated count

**52 API tests passed, 0 failed** in approved [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820). Use **52/52** as the current automated count. The newer candidate [push CI 52634145681](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52634145681) and [PR CI 52633534632](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633534632) also passed 52/52, but remain additional evidence until the root README current-status block is approved for update.

The same current run passed typecheck, Expo config, web export, mobile validation, route/isolation guards, payment truth guards, public storefront checks, staging-target checks, and visual parity. Older counts such as 23, 29, 37, 42, and 43 are historical snapshots and do not override 52/52. The latest hosted Android validation is run 50988698303; it does not replace the physical-device gate. The current runtime candidate preview is separately verified at https://la-posta-boutique-staging-oljh71i9i.vercel.app from `d59fe957`; the canonical alias remains unchanged until promotion approval.

## Verified staging state

- Health reports `configuredStoreMode=postgres`, `schemaReady=true`, `durableStoreReady=true`, `missingTableCount=0`, 11 products, 81 units, and the belt price 9890 cents.
- The approved seed remains 11 products and 81 units. Only the Turquoise Belt is priced at $98.90; ten prices remain intentionally blank.
- Cash/check P0 behavior is implemented. Stripe, Square, and Clover remain `not_connected`; no live card tender may be presented as a succeeded processor payment.
- Inventory migration and backup/restore evidence remain valid. Re-run backup/restore after any later schema or seed change before pilot approval.
- The [responsive storefront visual evidence run 51924283670](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51924283670) passed Chromium desktop/tablet/phone capture; its [sanitized artifact 17903075708](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17903075708) is retained. The Muse reference remains a visual direction; it is not device evidence. Mac Safari, iPhone, iPad, and Android visual review still require recorded tests.
- Candidate-triggered [web visual run 51928188539](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188539) remains historical diagnostic evidence: it rendered the canonical alias and stopped when that alias lacked the candidate hero copy. The workflow now requires exact deployment identity; candidate source styling remains covered by the CI visual-parity guard.
  The current candidate is now deployed and verified on its READY preview at https://la-posta-boutique-staging-oljh71i9i.vercel.app, while the canonical alias still awaits PR #33 approval or explicit staging-promotion authorization.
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
