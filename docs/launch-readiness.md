# La Posta launch readiness

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [d12ce56a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d12ce56af1af1c32e74a531b27221be4d0588a46)
- Runtime source covered by the latest full validation: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52721725489](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725489)
- Preceding PR CI: [run 52682953216](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682953216)
- Latest staging smoke: [run 52721725511](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725511)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

## Current authoritative status — December 30, 2026

This file is the single current authority for the launch decision and automated test count. The generated evidence block above is the machine-maintained status. Older reports are historical unless explicitly labeled as such.

**Environment:** staging candidate only  
**Active branch:** `codex/expo-sdk54-api36-staging-v2`  
**Latest app-code source:** [d12ce56a](https://github.com/outtaCitylim-source/la-posta-boutique/commit/d12ce56af1af1c32e74a531b27221be4d0588a46) (the branch head may advance with documentation-only commits)  
**PR state:** [PR #33](https://github.com/outtaCitylim-source/la-posta-boutique/pull/33) is draft, open, unmerged, and still requires Dillon's explicit approval before merge or promotion.  
**Canonical runtime:** [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) from runtime source `aa6e5ab1`. The branch candidate has not been promoted to the canonical alias; no production deployment has occurred.

### Verified now

- **Backend and source:** [CI run 52721725489](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725489) passed the authoritative **52/52 API tests**, type checks, Expo/mobile validation, launch-document checks, visual parity, staging isolation, health/deployment guards, and payment guards.
- **Staging runtime:** [Smoke run 52721725511](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725511) passed against the staging API. The verified runtime is Postgres-backed, schema-ready, durable-store-ready, has zero missing tables, 11 products, 81 units, and the Turquoise Belt seed price of 9890 cents.
- **Android native build:** [run 52684930227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52684930227) successfully built the SDK54 staging APK from [b39a4735](https://github.com/outtaCitylim-source/la-posta-boutique/commit/b39a4735dc2ae2f92b61ece82ea300d77069385f). [Artifact 18213069535](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18213069535) contains the APK and evidence. APK SHA-256: `94ff84d31ce4e2623b7aa4390a947d740e748991cee2b57ab1a313d9978a15d7`. This is a build artifact, not proof of a physical-phone install.
- **iOS native simulator build:** [run 52721725529](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52721725529) successfully compiled the unsigned staging iOS simulator app after Expo prebuild, CocoaPods, and React Native Codegen. [Artifact 18229637720](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18229637720) is retained; ZIP digest: `e5b44a1656ccd018c3552749a954871f78cb51b9a5645c6020d84708b2dd1655`. This is simulator compilation evidence, not a signed physical iPhone/iPad install.
- **Visual direction:** the branch carries the light Muse-aligned storefront contract: pink/magenta brand color, blush surfaces, turquoise accents, gold staging strip, and readable dark text. Automated visual parity is green; real-device visual review remains open.
- **Migration:** [staging database verification run 50664237764](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237764) passed the additive migration without reseeding.
- **Backup history:** Historical backup/restore proof is retained at [run 50664237861](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50664237861) with [artifact 17381815926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17381815926). A current-release rerun remains open.

### Current decision

**NO-GO for public release and NO-GO for Dana's unaided internal pilot at this snapshot.**

That is a verification decision, not a claim that the application is empty or broken. The engineering foundation is green; the remaining work is evidence, credentials, business approval, and device validation.

### Open gates in order

1. **Physical Android evidence.** Install the current APK on a real Android phone and record a clean install, staging marker, staff login, catalog, receiving, duplicate-tap retry, photo upload/reload/remove, offline/reconnect, cash/check sale, receipt, refund, void, and closeout.
2. **Physical Apple evidence.** Confirm Apple Developer signing and device registration, generate/configure the App Store Connect API key if release automation is desired, build a signed development app, and run it on the iPhone and iPad. The current iOS simulator artifact does not close this gate. The prior cloud EAS attempt [52682426128](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52682426128) stopped before an IPA because of exhausted included credits and unavailable internal-distribution credentials.
3. **Guarded staging writes.** With private synthetic GitHub secrets only, run the receiving and photo evidence workflows with explicit confirmation. Never paste a PIN, token, database URL, certificate, or private key in chat.
4. **Backup and restore.** [Run 52684068631](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52684068631) verified the source and isolated restore at commit `4ad75d1229c13b092bb5c7cfe5114317feeb5047` with [artifact 18213148328](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18213148328). Repeat for the final pilot commit before release.
5. **Dana's business approval.** Dana must supply or approve prices for the ten unpriced items, real photos, hours, policies, privacy/support URLs, staff/PIN setup, pilot scope, and an unaided pilot sign-off. Engineering must not invent those values.
6. **Payments and release authorization.** Cash/check P0 remains the safe pilot mode. Stripe, Square, and Clover remain disconnected. A public card launch requires separate provider approval, test-mode credentials, a complete test matrix, release metadata review, and written approval.
7. **Promotion/submission.** Only after the gates pass may Dillon approve promotion to canonical staging, production work, or store preparation. No production write, App Store submission, or Google Play submission has occurred.

### Evidence rule

A CI pass, APK artifact, simulator build, hosted emulator result, browser preview, or Muse screenshot is not physical-device proof. Each closed device gate needs the build ID/profile, device model, OS, tester, timestamp, sanitized screenshots or logs, and a workflow/artifact URL.

### Safety boundary

- Staging only; never write production.
- Synthetic accounts and approved seed only.
- Cards remain disconnected.
- Do not submit to Apple App Store or Google Play.
- Keep PR #33 draft/open until Dillon explicitly approves merge/promotion.
