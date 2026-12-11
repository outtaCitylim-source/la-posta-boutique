# La Posta staging pilot candidate — December 10, 2026 (Central)

This branch starts from main at da96a24, not from the unmerged native PR #5 or routing PR #4. It is a staging/review candidate only. Do not merge or promote it based on these local checks.

- Canonical web answered HTTP 200. Its health endpoint reported Postgres, schema ready, 11 products, 81 units, and the Turquoise Belt at 9890 cents. Its protected single-level products route answered JSON 401 without credentials; the public-address nested payments route answered a Vercel plaintext 404 instead of application JSON.
- Reproduced the clean Android Metro failure from the missing shop-table JPEG. Restored the already tracked logo rather than substituting an unapproved photo.
- Local verification: root typecheck, mobile typecheck, 33 API tests (including grouped handler request/authorization tests), and Expo JavaScript/asset export for iOS and Android using the staging API URL. Expo exports are not signed device builds.
- The nested Vercel rewrite sends nested paths to one shared application adapter. Do not connect a payment provider, expose PINs, or perform live card transactions.
- Preview acceptance: confirm Postgres (not memory) and application JSON on nested routes. The unauthenticated payments route must return JSON 401; an authenticated owner can separately verify the three disconnected statuses. Staff login should reach application validation. Confirm inventory/checkout pilot flows against approved disposable staging data before promoting any candidate.
- Owner/device gates remain: Dana approves the ten unpriced products, stock, approved photos/policies and internal cash/check pilot; Dana controls Apple enrollment/provisioning and the actual iPhone run. Dillon coordinates an Android development build and device run against the same candidate.
- Main and the canonical staging alias are unchanged by the review-branch commit. Public launch, live payments, production writes, and app-store submissions remain outside scope.
