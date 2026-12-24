# La Posta Visual Parity Specification

## Purpose

Keep the web storefront, iPhone, iPad, and Android app surfaces recognizable as one La Posta product. This specification is implementation guidance for Codex, GitHub Copilot, Muse, and future contributors. It does not authorize production data, real payment credentials, or store submission.

Reference space supplied by the owner:

[La Posta Muse reference](https://muse.ai/s/la-posta-boutique-ei74x0uxe6xyxzm/SNnjcUBqNZNqz_3zJPjaxXfgcHsUE3rPpOhkx9-N9lw)

The exact Muse space was not accessible to the current browser connector, so this document does not claim pixel-perfect parity. The repository's existing `public/index.html` is the inspectable visual source of truth until screenshots or an export of the Muse space are supplied.

## Canonical design tokens

These values are shared by the storefront and mobile theme:

| Token | Value | Use |
|---|---|---|
| La Posta pink | `#c9185b` | primary actions, active states |
| Deep berry | `#8d1042` | wordmark, headings, emphasized labels |
| Cream | `#fffaf7` | page/app background |
| Blush | `#fff1f6` | secondary cards, chips, empty states |
| Ink | `#20131a` | primary text and staging bar |
| Muted | `#715e68` | supporting text |
| Line | `#ead8e0` | borders and separators |
| Teal | `#0c726e` | success and inventory accent |
| Gold | `#bd7c18` | warning / attention |
| Danger | `#a32635` | destructive or unavailable states |

Use the mobile values in `apps/mobile/src/theme.ts`; do not introduce one-off colors in individual screens without updating the token file.

## Current implementation baseline

The native customer hero now follows the inspectable storefront composition: Western-style eyebrow, La Posta wordmark, the “Your next favorite piece is waiting.” headline, catalog/inventory stats, and the truthful “Reserve. Pick up. Make it yours.” card. It also uses a restrained berry glow/outline treatment and responsive product imagery so the composition reads cleanly on iPhone, iPad, and Mac-width layouts. The native app keeps the same customer-first entry and staff separation while using native controls for device-safe interaction.

The Muse space itself was not accessible to the current connector, so this is an evidence-backed parity improvement, not a claim of pixel-perfect equivalence. Any remaining visual difference must be reviewed on a real iPhone, iPad, Android device, and Mac browser and recorded with screenshots.

## Composition rules

- Preserve a warm cream canvas with blush support surfaces, dark berry brand type, and hot-pink primary actions.
- Use rounded cards and pill buttons. The web storefront uses a 24px/30px card language and 999px pill actions; mobile tokens follow that language.
- Keep the La Posta wordmark prominent but never let it compete with the action the user needs to take.
- Use one clear primary action per screen.
- Keep staging status visible and explicit. The app must say STAGING / Development build and must never imply a production payment state.
- Keep unpriced products visibly unpriced. Never use placeholder prices or stock counts to improve the visual presentation.
- Prefer large readable type, generous spacing, and high-contrast text for Dana's iPhone/iPad business use.
- Do not add decorative imagery that is not in the approved catalog or supplied brand assets.

## Platform layout rules

### iPhone

- Customer opens directly to Shop/Catalog.
- Staff tools stay behind the staff entry and authenticated session.
- Use bottom navigation only when staff is signed in and the device is narrow.
- Keep the register keyboard-safe and keep primary totals visible above the keyboard.
- Preserve readable tap targets of at least 44pt.

### iPad

- Treat iPad as the primary business surface.
- At widths of 768px and above, use the business rail with the La Posta wordmark and staff tabs.
- Keep register, inventory, people, orders, money, payments, and guide available without forcing deep navigation.
- Support portrait and landscape, wide register layouts, keyboard-safe forms, and camera/photo flows.
- Do not merely stretch the phone layout; use the rail and wider content max-width.
- Scale catalog product imagery by usable content width: 150pt on phone, 180pt on tablet, and 210pt on desktop-width content; keep the hero accents clipped to the hero surface.

### Android

- Keep the same Shop, Register, inventory, customer, and permission capabilities.
- Use the narrow bottom tab bar on phones and switch to the wider rail only at the Android breakpoint.
- Preserve the same colors, status banners, disabled payment truth, offline queue messaging, and accessibility labels.
- Android is functionally equal to iPhone; iPad gets the wider business composition because Dana primarily works on Apple hardware.

### Mac/browser

- Use the existing responsive storefront as the browser reference.
- Keep the sticky header, warm cream background, pink hero/CTA language, catalog grid, rewards, visit information, and staff separation.
- Business writes remain authenticated and staging-only.

## Acceptance checklist

- [ ] Web, iPhone, iPad, and Android use the canonical token values.
- [ ] The Shop/Catalog is the first customer surface.
- [ ] Staff navigation is hidden until authenticated.
- [ ] iPad uses the business rail at the intended width.
- [ ] Android retains the same business capability set.
- [ ] Staging banner is visible and truthful.
- [ ] Unpriced catalog items remain visibly unpriced and cannot be sold.
- [ ] Cash/check register states, card-disabled state, and offline queue state are readable.
- [ ] No screenshot uses invented product photos, prices, customers, or receipts.
- [ ] Visual review is performed on a real iPhone, iPad, Android device, and Mac browser.
- [ ] Any exact Muse mismatch is recorded with a screenshot and a follow-up issue rather than hidden.

## Change discipline

When changing the visual system:

1. Update the canonical token file first.
2. Keep web and mobile wording aligned.
3. Run `npm run validate` in `apps/mobile`.
4. Run the staging smoke and CI workflows.
5. Record device screenshots in the physical-device test record template.
6. Do not call the visual gate complete from a simulator, design preview, or hosted emulator alone.
