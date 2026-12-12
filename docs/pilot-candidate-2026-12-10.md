# La Posta staging pilot candidate — December 10, 2026 (Central)

This branch starts from main at da96a24, not from the unmerged native PR #5 or routing PR #4. It is a staging/review candidate only. Do not merge or promote it based on these local checks.

- Canonical web answered HTTP 200. Its health endpoint reported Postgres, schema ready, 11 products, 81 units, and the Turquoise Belt at 9890 cents. Its protected single-level products route answered JSON 401 without credentials; the public-address nested payments route answered a Vercel plaintext 404 instead of application JSON.
- Reproduced the clean Android Metro failure from the missing shop-table JPEG. Restored the already tracked logo rather than substituting an unapproved photo.
- Local verification: root typecheck, mobile typecheck, 33 API tests (including grouped handler request/authorization tests), and Expo JavaScript/asset export for iOS and Android using the staging API URL. Expo exports are not signed device builds.
- The nested Vercel rewrite sends nested paths to one shared application adapter. Do not connect a payment provider, expose PINs, or perform live card transactions.
- Preview acceptance: confirm Postgres (not memory) and application JSON on nested routes. The unauthenticated payments route must return JSON 401; an authenticated owner can separately verify the three disconnected statuses. Staff login should reach application validation. Confirm inventory/checkout pilot flows against approved disposable staging data before promoting any candidate.
- Owner/device gates remain: Dana approves the ten unpriced products, stock, approved photos/policies and internal cash/check pilot; Dana controls Apple enrollment/provisioning and the actual iPhone run. Dillon coordinates an Android development build and device run against the same candidate.
- Main and the canonical staging alias are unchanged by the review-branch commit. Public launch, live payments, production writes, and app-store submissions remain outside scope.


## Device build status (December 11 Central)

- This candidate uses Expo's AppEntry to register the app at startup. Android
  and iOS bundle exports use the pinned staging origin. A cold launch on
  actual hardware is still pending.
- The December 11 EAS job reported that this Expo project's account, `drich710`,
  had exhausted Android builds on its free plan until January 1, 2027. Do not
  keep retrying or assume a paid upgrade. This does not establish iPhone
  availability or completion.
- Keep this review candidate read-only on shared staging. The separate native
  branch's offline cash/check queue and server-side duplicate handling have
  not passed together on this candidate. Reconcile and verify both against a
  disposable staging database before any shared staging write or pilot signoff.

## Same-API internal builds

- Backend: `937a3cd80e78d4497f86ca2f8f6132cabb87f945`, Vercel deployment
  `dpl_EDnU54bEVxsZ2kB6wYHEp7qvrW6e`, origin
  `https://la-posta-boutique-staging-flcxhx46j.vercel.app`. The original
  deployment URL is deliberately pinned even when this branch creates a newer
  automatic preview. Do not point an accepted device run at the canonical alias.
- Mobile: use the follow-up commit's `pilot` profile (standalone Android APK
  and physical iPhone ad hoc build). Do not use `development` or `preview`
  for pilot sign-off. Do not change project linkage, approve spending, or submit
  to either store as part of this workflow. Android native generation uses Expo
  SDK 52 and retains Kotlin 1.9.25 from the earlier builds.
- Before queueing, run `node scripts/pilot-preflight.mjs` from `apps/mobile/`.
  The unauthenticated health and protected-route checks should pass. Confirm on
  each phone's normal connection that the same health URL opens without any
  Vercel login. If it doesn't, stop rather than embedding an access token.
- After build, record the mobile commit, Vercel deployment ID above, Android EAS
  build ID, iOS EAS build ID, phone/OS and evidence together. Before staging
  writes, get owner approval for isolated test data. Run the existing
  [device checklist](device-test-checklist.md); cash/check, refund, void and
  closeout must reconcile. Verify no Vercel secret, PIN or raw payment details
  are recorded in evidence.

### Catalog to give Dana for one review

The November 26 pricing approval PDF in Drive lists the same counts and leaves
the same ten prices blank; it is not an approval. Its dated public launch copy
does not belong in this staging handoff.

| # | Product | Starting stock (confirm) | Owner inputs |
|---|---|---:|---|
| 1 | Embroidered Jeans | 12 | Price, photo, fit/fabric |
| 2 | Fringed Jacket | 6 | Price, photo, fit/fabric |
| 3 | Embroidered Jacket | 5 | Price, photo, fit/fabric |
| 4 | Silver Heeled Boots | 4 | Price and photo |
| 5 | Turquoise Heels | 3 | Price and photo |
| 6 | Beige Booties | 7 | Price and photo |
| 7 | Sparkly Black Boot | 2 | Price, photo, confirm low stock |
| 8 | Turquoise Belt | 9 | Confirm photo; $98.90 already recorded |
| 9 | Knit Sweater | 8 | Price, photo, fit/fabric |
| 10 | Western Top | 10 | Price, photo, fit/fabric |
| 11 | Leather Roses | 15 | Price and photo |

Ask Dana to mark any item she wants held out for explicit scope approval.
Confirm store/pickup/returns policy, owner-created PIN (never shared here),
and iPhone provisioning separately from catalog data.
