# La Posta Visual Parity Specification

## Purpose

This specification defines the visual contract for the La Posta ecosystem: the native business app on iPhone, iPad, and Android, plus the browser storefront used from a Mac and by customers.

The supplied owner screenshot of the La Posta iPhone storefront is the current visual source of truth. It shows a light, warm storefront with magenta branding, pale-pink product surfaces, a gold staging strip, readable dark text, and turquoise placeholder art. The earlier repository language describing an agreed dark direction was incorrect and is superseded by this document.

The Muse share URL was supplied as an additional reference, but the exact shared page is not accessible to the current repository connector. This document therefore does not claim pixel-perfect Muse reproduction. The inspectable screenshot and the source tokens below are the authoritative, testable contract until an export or additional reference images are available.

## Product surfaces

1. **Native business app for iPhone, iPad, and Android.** This is the operational app for the register, inventory, receiving, customer records, closeout, staff permissions, and pilot workflows. iPhone is the primary reference size. iPad should use the available width for a useful business layout and Android must expose the same workflows and data.
2. **Web storefront for Mac and customer browsing.** This is the public catalog, reservation, rewards, and store-information experience. It shares the same light visual language and staging truth, while keeping its responsive browser composition.

Both surfaces must share brand language, catalog truth, reservation semantics, staging status, API behavior, and accessibility expectations. They do not need to use identical component geometry.

## Shared light palette

The native source is apps/mobile/src/theme.ts. The web source is the CSS in public/index.html. These values are the screenshot-led baseline:

| Concept | Native token/value | Web token/value |
| --- | --- | --- |
| Primary brand | `hotPinkDark` · #c2185b | `--pink-deep` · #c2185b |
| Brand/action pink | `hotPink` · #e91e63; `hot` · #f21a63 | `--pink` · #e91e63; `--hot` · #ff2e7e |
| Blush surface | `blush` · #fff0f4 | `--blush` · #fdeef2 |
| Warm page background | `background` · #fffafd | `--ground` · #fffcfd |
| Card surface | `card` · #ffffff | `--white` · #ffffff |
| Border | `border` · #f1cbd7 | `--line` · #f0ccd6 |
| Primary text | `ink` · #201b1e | `--ink` · #141114 |
| Secondary text | `inkSoft` · #7f737a; `muted` · #8c8087 | `--ink-soft` · #5b5258; `--muted` · #837780 |
| Turquoise placeholder | `tealBright` / `placeholderTeal` · #16b8ad | `--turquoise` · #43e0cb |
| Staging strip | `staging` / `warning` · #9a7900 | `--staging` · #9a7900 |
| Error | `danger` · #c63a4c | `--danger` · #b9364b |

The two surfaces intentionally have slightly different source values: native follows the supplied owner iPhone screenshot, while the web storefront follows the approved Muse-directed Phase 0 tokens. Do not silently unify the palettes without a recorded native and browser visual review.

Do not add one-off screen colors. Update the token file and this specification together when the brand palette changes.

## Native visual rules

- Use a warm white page background, not a dark canvas.
- The customer-facing catalog header begins with a large magenta La Posta wordmark and a letter-spaced magenta BOUTIQUE lockup.
- Keep the italic Coco Chanel quote, the Post address, hours, phone, follower count, review count, and the underlined “I work here — Staff sign-in” entry readable in muted gray.
- Show the staging state in a gold/mustard strip with white uppercase text in staging builds. The expected marker is “STAGING · Development build · API connected” when the API is reachable; a truthful seed-preview or disconnected state must remain distinct.
- Use hot-pink filled treatment for the selected All category. Use pale-pink, lightly bordered pills with magenta text for the inactive categories.
- Use white product cards with light-pink borders and rounded corners. Product titles are dark ink; category, sizing, and secondary metadata are muted gray; price-in-store text is hot pink.
- When a product has no approved image, use a pale blush image area with turquoise dress placeholder art and “No photo yet.” Never invent a product photograph.
- When a live catalog image exists, it may be surfaced as API-backed catalog art. It must disappear cleanly when no approved image exists.
- Keep touch targets accessible and maintain readable contrast for iPhone, iPad, and Android.
- On iPad, use the extra width for a stable business rail, wider cards, or a useful two-column composition. Do not merely stretch a narrow phone column.

## Web visual rules

- Use the warm-white web ground `#fffcfd` with blush surfaces `#fdeef2`.
- Use the gold staging strip and the web magenta family `#e91e63`, `#c2185b`, and `#ff2e7e`.
- Keep the hero as the approved black ink frame with a turquoise `#43e0cb` border; this is the Muse-directed focal treatment in the current web implementation.
- Keep product cards white with light-pink borders or soft shadows, and keep the turquoise accent available where the storefront design calls for it.
- Use the same no-photo truth: turquoise dress placeholder art and “no photo yet,” with no stock or fabricated product photography.
- Keep responsive behavior useful on Mac desktop, tablet, and phone widths.
- Customer-facing web routes may show catalog and reservation information, but protected staff actions must remain behind the API permission boundary.

## Behavior and truthfulness

- Visual polish cannot change business truth. Prices, inventory, product photographs, payments, customer data, and launch status must come from approved data or an explicitly labeled seed/staging state.
- Card payments remain disconnected for the internal cash/check pilot unless Dana and the payment provider approve test-mode integration and the complete payment matrix passes.
- All changes in this visual workstream are staging/candidate changes. Production and store submissions remain untouched.

## Regression guard

scripts/verify-visual-parity.mjs is a source-level guard. It checks:

- the native light token set;
- the web light token set;
- the native wordmark, Boutique lockup, quote/address block, staging marker, category controls, card treatment, no-photo placeholder, accessibility labels, and responsive image sizing;
- the web light hero, gold staging strip, magenta brand, white cards, turquoise accent, responsive grid, staging marker, and no-photo placeholder;
- the absence of the old un-tokenized dark literals in the relevant native screens;
- shared brand and reservation truth.

This guard is not proof of pixel-perfect Muse reproduction and is not a substitute for human visual review. A release candidate still requires a recorded Mac/browser review, a real iPhone or iPad review, and a real Android review.

## Acceptance checklist

- [x] Native and web surfaces have an explicit screenshot-led light token contract.
- [x] Native catalog header follows the supplied light storefront reference.
- [x] Web storefront follows the same light palette and no-photo truth.
- [x] Shared brand language and staging truth are documented on both surfaces.
- [x] Visual parity script checks both platform contracts without requiring identical composition.
- [x] Current candidate branch passes CI; [PR CI run 52633311202](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52633311202) passed the visual-parity and source gates on the final branch-head candidate.
- [ ] Mac/browser screenshot reviewed against the supplied reference.
- [ ] Physical iPhone or iPad screenshot and workflow evidence recorded.
- [ ] Physical Android screenshot and workflow evidence recorded.

## Change protocol

1. Make visual changes through the native token file or documented web CSS variables.
2. Keep the supplied screenshot as the visual review reference unless the owner approves a new source of truth.
3. Run node scripts/verify-visual-parity.mjs and the repository validation commands before opening or updating a pull request.
4. Run the staging smoke and CI workflows before device testing.
5. Record physical-device screenshots and behavior in the device-test evidence template.
6. Do not call the visual gate complete from a simulator, design preview, or hosted emulator alone.
7. Keep all changes staging-only until the internal pilot is signed off.