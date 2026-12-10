# La Posta Mobile (Expo SDK 52)

Expo React Native + TypeScript app for La Posta Boutique. It uses the shared
staging API at `https://la-posta-boutique-staging.vercel.app` in the EAS
development and preview profiles. Bundle ID/package are currently
`com.laposta.boutique` and still require owner confirmation before any future
store work.

## Customer design

The customer face matches Dillon's dark La Posta webapp screenshot
(Dec. 10, 2026): black ground, spaced announcement with turquoise
LA POSTA BOUTIQUE, huge white script "La Posta." with pink period, pink
spaced BOUTIQUE · POST, TEXAS, grey address/hours with turquoise phone,
solid hot-pink Shop the Racks pill + white-outline pills, turquoise-bordered
hero card with shop-table caption, pink script "welcome in, y'all", huge
white "BOOTS, DENIM & TURQUOISE — STRAIGHT FROM POST, TEXAS" headline,
"the racks" with search + category pills, blush product cards, black
rewards band, visit/FAQ, and dark "You're shopping" + Staff sign-in
bottom bar. Palette: black `#0a0a0c`, blush `#fdeef2`, pink `#e91e63`,
deep `#c2185b`, hot `#ff2e7e`, teal `#0b7c6e`/`#095c51`, turquoise
`#43e0cb`, ink `#141114`, radius 18. Hero uses the real shop-table photo
extracted Dec. 10, 2026 from `La_Posta_Boutique.html`
(`assets/shop-table-hero.jpg`, 1672×941). Staff screens and data/API behavior are unchanged.
Only the Turquoise Belt is priced ($98.90); other products say "Price in
store" and show a labelled photo placeholder until Dana supplies prices
and real photos.

## Build evidence

Android EAS development builds **have** been produced:

- `af6391ed-2f67-4a1f-8446-e76d6720a253` — internal development build.
- `d39668e0-2ec1-45fd-8345-fa8e0de98d91` — later internal development build
  using the canonical staging API URL.

Both use Expo SDK 52 and package `com.laposta.boutique`. They are development
builds, not store builds. No App Store or Google Play submission has been made.

A signed physical-device iOS development build remains blocked on the Apple
Developer account ($99/year), Apple ID sign-in, and provisioning. Do not claim
iOS device readiness until that build exists and passes on hardware.

The older Nov. 23 APK was a separate WebView wrapper to the static storefront;
it is not evidence for this native codebase.

## Repeatable validation (no secrets required)

From `apps/mobile/` after `npm install`:

```bash
npm run typecheck
npx expo config --json
CI=1 npx expo export --platform ios --output-dir /tmp/la-posta-mobile-export-ios
CI=1 npx expo export --platform android --output-dir /tmp/la-posta-mobile-export-android
```

The root `.github/workflows/ci.yml` runs the API tests/typecheck plus mobile
typecheck, Expo config, and iOS/Android bundle exports. Basic CI does not need
`EXPO_TOKEN` and does not create a native store build.

Native EAS builds remain a separate manual workflow
(`.github/workflows/eas-development.yml`) because they need Expo/Apple/Google
account access and produce signed/internal artifacts.

## Run locally

```bash
npm install
npx expo start
```

## Device-testing milestone

The app is **not release-ready** until physical-device evidence is recorded in
`../../docs/device-test-checklist.md`:

- Apple first: physical iPhone, iPad, and Mac-browser business-side checks.
- Then physical Android checks with the same shared catalog/backend.
- Cover install/update, auth/session, catalog/stock, camera/photo flow,
  cash/check register, refund/void/closeout, offline queue, customer signup,
  reserve flow, and Dana's unaided usability pass.
- Record device model, OS version, build ID/number, date, tester, pass/fail,
  screenshots, and receipt IDs.

Simulator or bundle-export success does not count for camera, secure storage,
push, payments, or physical-device readiness. Card/processor tenders remain
disabled or truthfully `recorded` until the separate future Stripe gate passes.
