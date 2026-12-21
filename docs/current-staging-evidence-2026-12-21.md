# La Posta Current Staging Evidence — December 21, 2026

## Scope

This is the current staging-only evidence snapshot for the active mobile verification branch. It does not authorize production writes, real card payments, App Store submission, or Google Play submission.

## Source and CI

- Active branch: `codex/staging-native-rebased`
- Commit: [6822c3f](https://github.com/outtaCitylim-source/la-posta-boutique/commit/6822c3fb7f90e84ee12da0ad4b0615439efbfc6f)
- The original `codex/staging-native-final` branch remains untouched.
- Source/validation: [CI run 50758999068](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999068), passed.
- CI covered the 52/52 API suite, typecheck, Expo config validation, web export, mobile validation, staging guards, and the native/web visual-parity guard.
- Canonical staging API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app).
- The last verified staging health response was HTTP 200 with Postgres/schema/durable-store ready, zero missing tables, 11 products, 81 units, and the Turquoise Belt at 9890 cents.

## Android hosted-device evidence

- Workflow: [run 50758999092](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999092)
- Emulator job: [156637926451](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50758999092/job/156637926451)
- Emulator: Android API 35 Google APIs, x86_64 Pixel 7, software graphics, Vulkan disabled.
- Result: PASS.
- APK artifact: [17419684892](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17419684892)
- APK SHA-256: `42aaf92a1be803656e3e3faad6c01f72cb551e9922db1f9ab6bb3d4c23244cb6`
- Sanitized evidence artifact: [17421282414](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17421282414)
- The exact release APK built in the Linux job was installed by the hosted emulator job.
- Runtime evidence confirmed `com.laposta.boutique/.MainActivity` was resumed and focused.
- The captured UI hierarchy contained `STAGING · Development build · API connected`, `La Posta`, `Your next favorite piece is waiting.`, `11` catalog pieces, `81` pieces in stock, and `I work here — Staff sign-in`.
- The strict inspection rejected `DevLauncherMainScreen`, `Development servers`, and `Start a local development server` markers.
- This proves the installed staging app screen on a hosted emulator. It does not prove a physical Android/iPhone/iPad installation.

## Remaining gates

- Physical Android installation and sanitized business-flow evidence.
- Apple Developer membership, device registration, iOS development credentials, and a physical iPhone/iPad development build.
- Physical iPhone/iPad, Android, and Mac/browser visual and workflow records.
- Guarded synthetic staging write/photo evidence with explicit operator authorization.
- Dana’s business-data approval and internal pilot.
- Payment-provider test authorization and matrix.
- Final release approval.

## Visual-parity note

The native customer hero now mirrors the inspectable storefront/Muse-derived composition: Western-style eyebrow, La Posta wordmark, the shared headline, catalog/inventory stats, and the truthful reservation card. The Muse share URL was not accessible to the current connector, so pixel-perfect parity remains unclaimed until screenshots or an export can be compared on real devices. The visual-parity guard verifies the shared tokens and hero copy; it is not a substitute for physical visual review.

## Boundary

No production database was written. No real payment data was used. Nothing was submitted to Apple App Store or Google Play.
