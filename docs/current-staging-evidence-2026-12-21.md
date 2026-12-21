# La Posta Current Staging Evidence — December 21, 2026

## Latest code revalidation — December 21, 2026

The current application commit is [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f). The mobile API client now aborts a network request after 15 seconds, refreshes the public catalog when the app returns to the foreground, and the hosted emulator helper requires a live API-connected marker instead of accepting seed fallback.

- [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847) passed 52/52 API tests, typecheck, Expo config, web export, staging guards, and visual parity.
- [Staging smoke run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770) passed with Postgres/schema/durable-store ready, 11 products, 81 units, and the $98.90 belt price.
- Android local development build: [run 50806235867](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235867), [artifact 17439938037](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17439938037).
- Android release APK build: [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842), [artifact 17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052). The strict hosted emulator inspection passed in [job 156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982) with [evidence artifact 17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449): the UI hierarchy reported `STAGING · Development build · API connected`, 11 catalog pieces, and 81 units. This is hosted-emulator proof, not physical-device proof.

This remains staging-only. No production write, real payment, App Store submission, or Google Play submission occurred.

## Scope

This is the current staging-only evidence snapshot for the active mobile verification branch. It does not authorize production writes, real card payments, App Store submission, or Google Play submission.

## Source, CI, and staging API

- Active branch: `codex/staging-native-rebased`
- Current validated application/workflow commit: [5e2f1e6](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5e2f1e6d251786b63c4b0abc848e10eebb2d987f)
- The current branch head includes the mobile network-timeout hardening and the latest documentation/evidence reconciliation.
- Latest full validation: [CI run 50806235847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235847), current application validation, passed.
- CI covered **52/52 API tests**, typecheck, Expo config validation, web export, mobile validation, staging guards, and the native/web visual-parity guard.
- Latest staging smoke: [run 50806235770](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235770), current staging smoke, passed against the canonical staging host.
- Canonical staging API: [la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app).
- The smoke response was HTTP 200 with `storeStatus=ready`, `schemaReady=true`, `durableStoreReady=true`, zero missing tables, 11 products, 81 units, and the Turquoise Belt at 9890 cents.
- Payment providers remain disconnected. Cash/check-first behavior is the only approved P0 path.

## Automated responsive storefront evidence

- Workflow: [La Posta web visual evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/web-visual-evidence.yml)
- Run: [50799204524](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524), job [156768709523](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50799204524/job/156768709523)
- Artifact: [17436557057](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17436557057)
- Result: **PASS**. The job verified staging health before opening the storefront, then captured desktop (1440×1000), tablet (1024×1366), and phone (390×844) Chromium screenshots.
- Verified on every surface: HTTP 200, 11 products, 81 units, the La Posta brand, the customer headline, and the reservation card.
- Boundary: public reads only; no production target, payment provider, or physical device. This is automated Chromium responsive evidence, not Mac/Safari, iPhone, iPad, or Android physical-device proof.

## Android hosted-device evidence

- Workflow: [run 50806235842](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842)
- Emulator job: [156796734982](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50806235842/job/156796734982)
- Exact current release APK artifact: [17441130052](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17441130052)
- Strict sanitized emulator evidence: [17442596449](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17442596449)
- Result: **PASS**. The final UI hierarchy reported `STAGING · Development build · API connected`, 11 catalog pieces, and 81 units; the app package `com.laposta.boutique/.MainActivity` was installed, resumed, and focused.
- This proves the current staging app on a hosted emulator. It does not prove a physical Android, iPhone, or iPad installation.

## Remaining gates

- Physical Android installation and sanitized business-flow evidence.
- Apple Developer membership, device registration, iOS development credentials, and a physical iPhone/iPad development build.
- Physical iPhone/iPad, Android, and Mac/browser visual and workflow records.
- Guarded synthetic staging write/photo evidence with explicit operator authorization.
- Dana's business-data approval and internal pilot.
- Payment-provider test authorization and matrix.
- Final release approval.

## Visual-parity note

The native customer hero mirrors the inspectable storefront/Muse-derived composition: Western-style eyebrow, La Posta wordmark, shared headline, catalog/inventory stats, and the truthful reservation card. The Muse share URL was not accessible to the current connector, so pixel-perfect parity remains unclaimed until screenshots or an export can be compared on real devices. The visual-parity guard verifies shared tokens and hero copy; it is not a substitute for physical visual review.

## Boundary

No production database was written. No real payment data was used. Nothing was submitted to Apple App Store or Google Play.
