# La Posta current release status — 2026-12-10

This is a dated evidence snapshot for the La Posta staging-native branch. The current decision and authoritative test count are maintained in [docs/launch-readiness.md](launch-readiness.md); this file is supporting evidence.

## Safety boundary

- Environment: staging only.
- Production: untouched.
- Apple App Store submission: not performed.
- Google Play submission: not performed.
- Live card payments: not connected or run.
- Test data: approved seed plus synthetic test data only.

## Source and automated verification

- Branch: `codex/staging-native-final`
- Verification baseline: [5fa92fd8](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5fa92fd80dd8343e6b7358c2b49720452ac75918)
- CI: [run 48488842689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488842689) — passed, **37/37 API tests, 0 failures**
  - API tests
  - API typecheck
  - staging isolation guard
  - health-route guard
  - dedicated payment-route guard
  - public storefront guard
  - Expo config
  - Expo web export
  - mobile TypeScript
- Staging smoke: [run 48488842749](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48488842749) — passed
  - health
  - public storefront reads
  - protected admin guards
  - staging persistence/invariant gate

## Live staging verification

- Read-only recheck at 2026-12-10 06:14 CST: health and catalog returned 200; Postgres/schema/durable-store gates remained ready; protected products and payment-connection routes returned 401 without staff authentication.

The current canonical staging host is assigned to the verified READY deployment. The latest mobile-only source commit passed CI and the Android EAS build; it does not change the deployed Vercel backend runtime. A separate READY preview is available for visual review at https://la-posta-boutique-staging-gj718v6lj.vercel.app.

The current deployment is:

- Deployment: `dpl_Fa7ovMtAciU4KNCac3rMpxyP4wmb`
- Runtime commit: `ded98ffe8a66f84ad84c46256f7526ea9bef2d82`
- URL: https://la-posta-boutique-staging-fzqyayl89.vercel.app
- Vercel record: [open deployment](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/Fa7ovMtAciU4KNCac3rMpxyP4wmb)
- State: READY
- Target: staging preview assigned to the canonical staging alias; not production
- Canonical alias: https://la-posta-boutique-staging.vercel.app

Live requests verified on 2026-12-10:

| Request | Result | Evidence |
|---|---:|---|
| `GET /api/v1/health` | 200 | Postgres, schema ready, durable store ready, 0 missing tables |
| `GET /api/v1/catalog` | 200 | 11 products, 81 units, Turquoise Belt $98.90 |
| `GET /api/v1/payments/connections` without staff bearer | 401 | Staff authentication is enforced |
| `GET /api/v1/products` without staff bearer | 401 | Admin reads remain protected |

The health response reported:

```json
{
  "configuredStoreMode": "postgres",
  "storeStatus": "ready",
  "schemaReady": true,
  "durableStoreReady": true,
  "missingTableCount": 0,
  "products": 11,
  "units": 81,
  "beltPriceCents": 9890
}
```

The payment status route is intentionally truthful. It does not connect Stripe, Square, or Clover and cannot report a provider as succeeded.

## What changed in the current source

- The payment-connection status route is an explicit Vercel function at `api/v1/payments/connections.ts`.
- It delegates to the shared API router, so authentication and payment-state wording remain centralized.
- Staff sessions are persisted as hashed tokens in the shared `staff_sessions` table, so a session created by one serverless function can be checked by another.
- A route guard runs in CI to prevent the dedicated function and shared-session contract from drifting.
- Database failure returns a truthful 503 from the dedicated route; it does not report a false payment state.
- The staff business rail uses an iPad-friendly portrait breakpoint while retaining the Android phone/tablet layout behavior.

## Native build evidence

- Android EAS development build: [Expo build 23096336](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/23096336-2396-408a-9127-a573d36a7f0c)
  - package: `com.laposta.boutique`
  - staging/development only
  - EAS workflow [48473153065](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48473153065), evidence artifact [16366139314](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16366139314)
  - no Google Play submission
- iOS Simulator development build: [Expo build bc0f1b10](https://expo.dev/accounts/drich710/projects/la-posta-boutique/builds/bc0f1b10-5298-4d3d-a92f-84798e015190)
  - simulator build verified
  - no App Store submission
- Physical Android, iPhone, and iPad evidence: still open. The latest hardware-accelerated hosted-emulator run [48481429698](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48481429698) compiled the APK but timed out because the AVD never appeared as `emulator-5554`; [artifact 16372305648](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16372305648) records the infrastructure failure. This is reproducible across three hosted-runner configurations and does not invalidate the APK build.
- Physical iOS build: still requires Apple distribution credentials.

## Secret and write-evidence status

The user reports that the GitHub staging secrets have been updated. Secret values are not readable through the connector and were not displayed or committed. The cash/check and photo workflows still require their explicit `YES` confirmation input before synthetic staging writes occur.

## Remaining gates

| Gate | Owner | Status |
|---|---|---|
| Exact iPad-layout preview deployment | Vercel account | READY at [la-posta-boutique-staging-gj718v6lj.vercel.app](https://la-posta-boutique-staging-gj718v6lj.vercel.app); not assigned to the canonical backend alias |
| Install and test Android APK on a real phone | Dillon/tester | Open |
| Install and test on a physical iPhone/iPad | Dillon/tester | Open; Apple signing required |
| Test Mac browser storefront and staff workflow | Dillon/tester | Open |
| Dana claims owner place/PIN | Dana | Open; never enter her PIN in repository or chat |
| Dana supplies prices, photos, policies, and launch answers | Dana | Open |
| Live synthetic cash/check/refund/void/closeout evidence | Approved staging owner/tester | Open |
| Photo save/reload/remove evidence | Approved staging owner/tester | Open |
| Card-provider test matrix | Dana + provider authorization | Intentionally not started |
| Production deployment or store submission | Explicit approval required | Out of scope for this workstream |

## Exact next order

1. Do not change production and do not submit either store.
2. Install the Android development APK and record device model, Android version, build ID, and screenshots.
3. Run the Mac browser checklist against the verified staging URL.
4. Obtain Apple Developer signing access if physical iPhone/iPad evidence is required.
5. Run the iOS device build workflow; do not use a simulator result as physical-device evidence.
6. Run the approved synthetic staging write-evidence workflow for cash, check, duplicate tap, refund, void, and closeout.
7. Run the approved photo-evidence workflow.
8. Have Dana complete the business-data and usability pilot.
9. Keep the verified canonical backend alias unchanged; use the READY preview for visual review, and deploy a new backend only when backend source changes and the Vercel quota permits it.
10. Keep cards disabled until a separate provider test matrix is authorized and passes.

## Decision

The staging backend is operational and durable, and the source/CI gates are green. The La Posta ecosystem is not yet approved for a public launch or a Dana internal pilot because physical-device evidence, live staging write evidence, Dana's business-data approval, and the card/store gates remain incomplete.