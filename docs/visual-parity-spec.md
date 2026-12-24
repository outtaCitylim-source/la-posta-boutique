# La Posta Visual Parity Specification

## Purpose

Keep La Posta's web storefront and native business app recognizable as one product while allowing each surface to do its job well. This document is implementation guidance for Codex, GitHub Copilot, Muse, and future contributors. It does not authorize production data, real payment credentials, or submission to Apple or Google.

Reference space supplied by the owner:

[La Posta Muse reference](https://muse.ai/s/la-posta-boutique-ei74x0uxe6xyxzm/SNnjcUBqNZNqz_3zJPjaxXfgcHsUE3rPpOhkx9-N9lw)

The exact Muse space is not accessible to the current repository connector, so this specification does not claim pixel-perfect parity. Until an export or screenshots from that space are provided, the inspectable repository source and the live staging storefront are the verifiable visual baseline.

## Current product surface

La Posta currently uses one agreed dark brand direction across the native app and the browser storefront:

1. **Native business app for iPhone, iPad, and Android.** This is the register, inventory, receiving, customer, closeout, and staff workflow. It uses a dark, high-contrast operational layout with hot pink and turquoise accents. iPad uses the wider business rail and cards; Android exposes the same workflows and data even when the layout is narrower.
2. **Web storefront for Mac and customer-facing browsing.** This is the dark catalog, reservation, rewards, and store-information experience. It is optimized for a browser on Mac and for customers who do not need staff permissions.

The surfaces share the token family, brand language, truthfulness, catalog data, reservation semantics, staging status, and API behavior. They intentionally use different compositions and headlines.

## Shared dark token baseline

The native source is `apps/mobile/src/theme.ts`. The web CSS source is `public/index.html`. These values are the current Dec. 10 dark brand direction:

| Concept | Native token | Native value | Web CSS token | Web value |
|---|---|---:|---|---:|
| Pink action | `hotPink` | `#e91e63` | `--pink` | `#e91e63` |
| Deep pink | `hotPinkDark` | `#c2185b` | `--pink-dark` | `#c2185b` |
| Hot accent | `hot` | `#ff2e7e` | `--hot` | `#ff2e7e` |
| Soft pink | `pinkSoft` | `#ff7eb0` | `--pink-soft` | `#ff7eb0` |
| Hero rose | `heroRose` | `#ffd3e2` | inline hero accent | `#ffd3e2` |
| Hero copy | `heroCopy` | `#fff3f7` | inline hero copy | `#fff3f7` |
| Hero soft | `heroSoft` | `#ffe7ef` | inline hero stat label | `#ffe7ef` |
| Hero glass | `heroGlass` | `rgba(255,255,255,0.16)` | inline hero glass | `rgba(255,255,255,0.16)` |
| Primary ink | `ink` | `#141114` | `--ink` | `#141114` |
| Soft ink | `inkSoft` | `#5c4f56` | `--ink-soft` | `#5c4f56` |
| Muted text | `muted` | `#b3a1ab` | `--muted` | `#b3a1ab` |
| Grey text | `greyText` | `#b8aeb4` | `--grey` | `#b8aeb4` |
| Blush accent | `blush` | `#fdeef2` | `--blush` | `#fdeef2` |
| Dark ground | `background` | `#0a0a0c` | `--bg` | `#0a0a0c` |
| Card | `card` | `#1d161d` | `--card` | `#1d161d` |
| Secondary panel | `darkPanel` | `#171217` | `--panel` | `#171217` |
| Line | `border` | `#3a3038` | `--line` | `#3a3038` |
| Teal | `teal` | `#0b7c6e` | `--teal` | `#0b7c6e` |
| Dark teal | `tealDark` | `#095c51` | `--teal-dark` | `#095c51` |
| Bright teal | `tealBright` | `#43e0cb` | `--teal-bright` | `#43e0cb` |
| Gold | `warning` | `#e0b34c` | `--gold` | `#bd7c18` |
| Danger | `danger` | `#f28b82` | `--danger` | `#f28b82` |

The gold values intentionally differ because the native warning token is tuned for dark operational text while the web reward/attention token remains the established browser value. Do not create new one-off colors without updating this specification and the source token file.

## Native visual rules

- The customer catalog hero uses the dark surface, the La Posta wordmark with a hot-pink period, the turquoise outline, and the headline `BOOTS, DENIM & TURQUOISE — STRAIGHT FROM POST, TEXAS`.
- Keep `WESTERN STYLE · SMALL-TOWN HEART` and `Reserve. Pick up. Make it yours.` recognizable across native and web surfaces.
- Keep text contrast high. Do not place muted text on the dark hero when it becomes difficult to read.
- Preserve responsive sizing for iPhone and iPad. Wider iPad screens should gain useful layout width, not simply stretch a phone column.
- When a live catalog image exists, the native hero may surface it as optional live-catalog art; it must come from the API and remain absent when no approved image exists.
- Native product cards use the same branded `Photo pending` state when no approved image exists; never substitute stock, generated, or invented product photography.
- The native app is staff-first. Do not turn the business shell into a customer-only marketing page.

## Web visual rules

- Use the dark web hero gradient `linear-gradient(135deg, #0a0a0c 0%, #141114 100%)` with the turquoise lower edge `border-bottom: 3px solid var(--teal-bright)`.
- Keep the browser headline `Your next favorite piece is waiting.` and the reservation message `Reserve. Pick up. Make it yours.`.
- When a live catalog image exists, the hero reservation card may surface it as optional hero art; it must come from the staging API and remain hidden when no approved image exists.
- When a product has no approved image, use the branded `photo pending` placeholder; never substitute stock, generated, or invented product photography.
- Keep the responsive catalog grid and the visible staging banner. A staging page must not look like production.
- Customer-facing copy must not promise an online card charge when card payments are disconnected. Reservation means hold for pickup and pay in store.

## Shared behavior and truthfulness

Both surfaces must:

- read the same staging catalog and inventory truth rather than inventing prices, photos, units, or policies;
- display a clear staging or non-production status where appropriate;
- preserve the cash/check pilot behavior and the approved belt math: $98.90 subtotal, $8.16 tax, $107.06 total, $110.00 cash, and $2.94 change;
- keep card flows disabled or explicitly disconnected until Stripe test credentials and a complete test matrix are approved;
- avoid exposing staff PINs, database URLs, access tokens, or payment secrets in source, logs, screenshots, or documentation;
- keep Apple-first usability excellent on Mac, iPhone, and iPad while retaining equivalent Android workflows;
- treat accessibility labels, readable contrast, keyboard/focus behavior on web, and usable touch targets as release requirements.

## Verification gate

`scripts/verify-visual-parity.mjs` is a source-level regression guard. It checks:

- the documented native dark token set;
- the documented web dark token set;
- the native hero structure, wordmark, turquoise outline, reservation promise, and camera-modal theme token usage;
- the absence of un-tokenized native screen color literals that could drift from the Muse-inspired dark system;
- the web dark hero, turquoise edge, headline, reservation card, responsive grid, and staging banner;
- shared Western-style and small-town brand language.

This is a regression guard, not proof of pixel-perfect Muse reproduction and not a substitute for visual review. A release candidate still needs a real iPhone or iPad review, a real Android review, and a Mac/browser review with evidence.

## Acceptance checklist

- [x] Native and web surfaces have explicit dark token contracts.
- [x] Native catalog hero reflects the current dark La Posta business design.
- [x] Web storefront reflects the current dark La Posta catalog and reservation design.
- [x] Shared brand language and reservation promise are present on both surfaces.
- [x] Visual parity script tests both platform contracts without requiring identical composition.
- [ ] Screenshots reviewed on a physical iPhone or iPad.
- [ ] Screenshot reviewed on a physical Android phone.
- [ ] Screenshot reviewed on a Mac browser.
- [ ] Muse reference export or screenshots supplied for pixel-level comparison.

## Contributor workflow

1. Make visual changes through the relevant token file or documented web CSS variables.
2. Run `node scripts/verify-visual-parity.mjs` and `npm run validate` before opening a pull request.
3. Run the staging smoke and CI workflows and confirm the canonical staging URL before device testing.
4. Record physical-device screenshots and behavior in the device-test evidence template.
5. Do not call the visual gate complete from a simulator, design preview, or hosted emulator alone.
6. Keep all changes staging-only until the internal pilot is signed off.
