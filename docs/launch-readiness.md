# La Posta launch readiness

## Current authoritative status — December 21, 2026

This file is the single source of truth for the current launch decision and automated test count. Other README, checklist, runbook, and evidence files must link here rather than inventing a competing status.

**Environment:** canonical staging only  
**Active branch:** \`codex/staging-native-rebased\`  
**Branch head:** [16b449da](https://github.com/outtaCitylim-source/la-posta-boutique/commit/16b449da3b570fb6d28f1c09d527e5ea93b06bce)  
**Application hardening baseline:** [d2b9a03e](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d2b9a03e13ce63c355e285686247e76bb3659c55)  
**Canonical API:** [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app)

### What is verified now

- [CI run 50852369166](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369166) passed **52 API tests, 0 failed**, API typecheck, Expo config validation, web export, mobile validation, staging isolation/health/payment/public-storefront guards, and the visual-parity guard.
- [Staging smoke run 50852369153](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369153) passed against the canonical alias. It verified Postgres mode, schema-ready and durable-store-ready status, zero missing tables, 11 products, 81 units, the Turquoise Belt at 9890 cents, public reads, and protected admin routes returning 401.
- The current Android release build in [run 50852369243](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369243) completed successfully. The APK is [artifact 17459418731](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17459418731); its APK SHA-256 is \`d47349f2426cb4b49a37dabcd506b6c6e39f02919144d655065d5c68f7be9d2e\`. The artifact zip digest is \`sha256:fa1770c10a1adf00b9f101bb81b5f962f1bd35150fe9dc01785a816000b168bc\`.
- The Android hosted-emulator evidence job [156957278585](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369243/job/156957278585) in run 50852369243 is **still in progress** at the time of this snapshot. It has not produced a terminal result or emulator evidence artifact. It must not be called PASS until the strict UI check reports \`STAGING · Development build · API connected\` and the evidence artifact is uploaded.
- Run 73 [50845488495](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495) is historical pending evidence from the prior candidate; the current candidate is run 74.(https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900349) is historical failure evidence; its strict emulator step failed before producing API-connected UI proof. The prior Android attempt [run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400) is historical and failed during the hosted-emulator network path. Its diagnostic artifact is [17452249579](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452249579); it is not current proof.
- The current staging database verification run 50664237764 passed. The backup/restore evidence is [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with artifact 17381815926 (https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926).

### Decision

**NO-GO for public release and NO-GO for Dana's internal pilot at this snapshot.**

The backend and source gates are green, but release readiness still requires current native evidence, real-device testing, guarded synthetic writes, photo persistence evidence, Dana's business-data approval, and final release approval. Production, live card payments, Apple App Store submission, and Google Play submission remain untouched.

## Authoritative automated count

**52 API tests passed, 0 failed** in [CI run 50852369166](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369166). Use **52/52** as the current automated count.

The same run passed typecheck, Expo config, web export, mobile validation, route/isolation guards, payment truth guards, public storefront checks, staging-target checks, and visual parity. Older counts such as 23, 29, 37, 42, and 43 are historical snapshots and do not override 52/52.

## Verified staging state

- Health reports \`configuredStoreMode=postgres\`, \`schemaReady=true\`, \`durableStoreReady=true\`, \`missingTableCount=0\`, 11 products, 81 units, and the belt price 9890 cents.
- The approved seed remains 11 products and 81 units. Only the Turquoise Belt is priced at $98.90; ten prices remain intentionally blank.
- Cash/check P0 behavior is implemented. Stripe, Square, and Clover remain \`not_connected\`; no live card tender may be presented as a succeeded processor payment.
- Inventory migration and backup/restore evidence remain valid. Re-run backup/restore after any later schema or seed change before pilot approval.
- The public storefront visual guard passed through the existing responsive capture workflow. The Muse reference remains a visual direction; it is not device evidence. Mac Safari, iPhone, iPad, and Android visual review still require recorded tests.
- Android package identity is \`com.laposta.boutique\`. The current APK is staging-only and signed for internal testing, not store release.

## Release blockers in exact order

1. **Finish the current Android hosted job.** Wait for run 50852369243 to reach a terminal result. If it passes, retain its sanitized evidence artifact and verify the exact UI marker. If it fails, inspect the network/emulator diagnostics and fix the runner path before treating Android hosted evidence as closed.
2. **Physical devices.** Install the current APK on a real Android device. After Apple Developer access is active, register the iPhone and iPad, create an iOS development build, install it, and complete the iPhone/iPad checklist. Test the Mac browser against staging.
3. **Guarded synthetic staging evidence.** Run the [staging write evidence workflow](../actions/workflows/staging-write-evidence.yml) and [photo evidence workflow](../actions/workflows/staging-photo-evidence.yml) only with synthetic credentials and explicit \`YES\`. Verify cash/check sale, receipt, duplicate tap, receiving, refund, void, closeout, reservation oversell protection, photo persist/reload/remove, and final 11/81 invariants.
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
