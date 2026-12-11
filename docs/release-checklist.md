# La Posta Release Checklist

This checklist follows [docs/launch-readiness.md](launch-readiness.md), which is the authoritative current status and test-count source. This file records gates; it does not authorize production writes, card activation, or store submission.

## Current gate state

- [x] **API and source CI:** [CI run 48490691847](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490691847) passed **37/37 API tests**, 0 failures, API typecheck, route guards, staging-isolation guard, and the mobile validation job.
- [x] **Canonical staging smoke:** [smoke run 48490691874](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490691874) passed against the canonical Vercel staging host.
- [x] **Durable staging storage:** health reports Postgres/schema/durable-store ready with zero missing tables; catalog remains 11 products / 81 units.
- [x] **Schema, seed, invariants, backup/restore:** [run 48398929873](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48398929873) and [artifact 16331173223](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16331173223).
- [x] **Android EAS development build:** [workflow 48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), [artifact 16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314), and [Expo build 23096336-2396-408a-9127-a573d36a7f0c](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c). Staging-only; no store submission.
- [x] **iOS Simulator development build:** [Expo build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190). Simulator proof only.
- **EAS capacity note:** Android rebuild workflow [48490170415](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48490170415) passed the app prerequisites and upload but was refused by Expo's exhausted Free-plan Android build quota. This is account capacity, not a source/CI failure; the existing Android artifact remains the verified build.
- [ ] **Physical-device milestone:** Android install/evidence, signed physical iPhone/iPad build/evidence, and Mac browser evidence.
- [ ] **Product-data milestone:** Dana supplies and approves ten missing prices, real photos, policies, and launch answers.
- [ ] **Guarded staging write evidence:** synthetic cash/check sale, receipt, duplicate tap, refund, void, closeout, and clean post-run invariants.
- [ ] **Guarded photo evidence:** synthetic photo write/reload/remove workflow plus separate physical camera capture/reload/remove evidence.
- [ ] **Dana pilot approval:** Dana claims her test owner place/PIN herself and completes the approved cash/check run sheet.
- [x] **P0 payment truth:** provider connections remain intentionally `not_connected`; cash/check behavior is implemented and card-terminal recording cannot report a successful processor payment.
- [ ] **Public card-payment gate:** only after Dana/provider explicitly authorizes test mode, add staging test credentials through the secret manager and run the Stripe matrix for terminal pairing, tap/chip, decline, refund, reader restart, webhook delay, and recorded-versus-succeeded wording. This is not part of the approved P0 pilot.
- [ ] **Store/release approval:** confirm package/bundle identity, icon/splash, privacy/support metadata, Apple signing, store accounts, and final release approval.

## Mobile validation path

From the repository root:

`bash
cd apps/mobile
npm ci --ignore-scripts --no-audit --no-fund
npm run validate
`

`npm run validate` is the repeatable source gate: TypeScript typecheck, Expo config validation, and web export. It does not claim a physical-device test.

For a staging development build, use the manual [EAS development workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/eas-development.yml) with `EXPO_TOKEN` and `EXPO_PUBLIC_API_BASE_URL=https://la-posta-boutique-staging.vercel.app`. The workflow validates the mobile source before building and never submits to either store.

## Payment scope

The P0 approval is cash/check-first. The API contract intentionally reports Stripe, Square, and Clover as `not_connected`. Do not turn an API route, a manually recorded card tender, or a stored secret into a claim that card payments are live. Card credentials and Stripe testing are a later, separately authorized public-launch gate.

## Safety rules

- No production writes.
- No live customer data, Dana's production PIN, or live payment credentials.
- No App Store or Google Play submission in this workstream.
- Keep every workflow and build pointed at the canonical staging host.
- Record the device model, OS, build ID, tester, timestamp, pass/fail, and retained evidence for every closed gate.

## Integration-branch validation note

The current recommendation remains **CONDITIONAL-GO FOR INTERNAL PILOT** only after the P0 gates are satisfied, and **NO-GO for public launch**. PR #5's staging smoke, EAS, simulator, backup/restore, and CI records are retained as evidence but do not substitute for physical-device or owner acceptance.
