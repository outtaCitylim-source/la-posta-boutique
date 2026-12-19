# La Posta — the Muse space attached to this repo

Date attached: Dec 6, 2026 (verified live Dec 7, 2026).
Repo: `outtaCitylim-source/la-posta-boutique` (private), branch `main`.
First snapshot commit: `c074dd1e907db6244d6d81cc8320d413aa0e36d5`.

## The space

- **Staging (the working app): `la-posta-staging`, v5, live.** This is the
  consolidated La Posta app: customer Shop + staff POS/back office in one
  system, one shared catalog, one database.
- **Production: `la-posta-app`, v11 — untouched.** All pilot and
  consolidation work happens in staging first. Do not write to production
  from this repo until Dana's pilot passes.
- **Staging is NOT shared — there is no public link.** It opens in Muse
  from its card (`web-artifact-build-completed-8212c53a-413e-49b1-981e-b3f651d155aa`).
  Do not publish a staging link.

## What the space is

- Customer entry opens directly on Shop — storefront hero ("Boots, denim &
  turquoise — straight from Post, Texas"), rewards, FAQ. No back-office tabs
  visible to customers. Hold-list flow only, no checkout: pick a size, Add
  to My Hold List, copy the list, call Dana, pay in store on pickup.
- Staff entry is a slim "Staff sign-in" bar to Today behind a PIN.
  Staff shell (10 tabs): Today, Shop, Register, Payments, Money, Orders,
  Products, People, Faire, How-To — plus the Marketing (Spread the Word) tab
  added in the Dec 6 consolidation.
- Register: cash / check / card-recorded sales, receipts, refunds, voids,
  daily closeout, Books, inventory ledger, customers, loyalty, Faire +
  Receive Stock, AI intake (draft only), holds, gift cards, Launch Answers,
  audit log.

## Verified state (live read, Dec 7, 2026 — `getstaginginfo`)

- Catalog: **11 products / 81 units. Only the Turquoise Belt is priced
  ($98.90, S–XL).** The other 10 are "Price in store" until Dana names them.
- Customers: 2 (test customers, staging seed). Sales: 0. Staff places: 2
  (Test Owner / Test Staff, PINs unclaimed after reseed).
- Card providers: **Stripe, Square, Clover all `not_connected`.**
  Recorded card tenders are never labeled paid.
- Tax 8.25% (Post, TX). Delivery $8.95, free at $150. Loyalty: $5 per $100
  standard, $10 per $100 VIP. Signup incentives: phone 5% off, +email
  another 5%, share + tell us 20% off first order.
- P0 evidence board: **P0-01 through P0-12 all passed** (Dec 3, 2026 run):
  shared catalog, signup + consent, PIN claim/login, role permissions,
  inventory ledger, cash sale LP-1001 ($98.90 + $8.16 tax = $107.06,
  change $2.94 on $110, duplicate clientRef rings once), check sale
  LP-1002 (check #2001, pending), payment-state model, receipts, refunds,
  voids, closeout + backup/restore/reset.
- Shop: 412 N Broadway St, Post, TX 79356, (806) 495-2648,
  dana.emiliano@yahoo.com, Mon–Sat 10–5, closed Sundays.
- Palette/type: bg #fffcfd, blush #fdeef2, pink #e91e63 / deep #c2185b,
  teal #0b7c6e, bright turquoise #43e0cb, ink #141114; Pinyon Script
  wordmark, Great Vibes, Anton, Archivo.

## PIN — there is no link for it

Dana claims her Test Owner PIN **herself, inside the staging app**:
open the space → Staff sign-in → claim her owner place → type her own
PIN (4–8 numbers). Nobody sees, writes down, stores, or enters it for
her. Builders must never set, change, or store any PIN.

## What this repo is (and is not)

- This repo is the **Vercel API + Expo scaffold that mirrors the space**:
  `api/` (Vercel serverless API), `apps/mobile/` (Expo app), `db/`
  (Postgres schema + approved seed), `server/` (money/tax/ledger logic),
  `docs/api-contract.yaml` (25 endpoints).
- **The space's live code and live data live in Muse, not in this repo.**
  This repo cannot be pushed back into the Muse space, and the Muse
  space's source cannot be exported (it is a fullstack artifact). The two
  are kept aligned by the P0 spec and the verified seed data, not by a
  shared codebase.
- The static public storefront IS exportable: the `la-posta-boutique`
  space (web_static) was exported Dec 7, 2026 (8,157,362 bytes, 17
  inlined assets) to `workspace/your_files/la-posta-boutique/la-posta-boutique.html`.
  It is the customer storefront look the staging Shop was matched to —
  hold list only, no checkout, no back office. It is NOT in this repo:
  the GitHub connector rejected the 8.2 MB file with HTTP 413 (request
  body too large) when this note was pushed. Add it later via a git
  clone or the GitHub web upload, if wanted.

## Costs to start (Dec 6, 2026, Dillon's words)

- App fee: **$1,000**.
- Apple Developer: **$99/yr**, Google Play Console: **$25 one-time** —
  both in Dillon's name. Total to start: **$1,124** ($1,000 + $124).
- No monthly app fee to start. Stripe takes a cut only when a card runs
  (~$275 per $10,000 in card sales). Card reader optional later ($59–$299).

## Next steps (not done yet)

1. Vercel team access approval (scope `outtacitylim-sources-projects`,
   team `team_3wSWO7I3ZstA8zLwCugDuo0E`) → create Vercel project,
   provision Postgres, set `DATABASE_URL` in Vercel env only, run
   `npm run migrate` once, deploy, smoke-test the live API.
2. Expo token via Secure Vault → EAS dev builds. Bundle
   `com.laposta.boutique` is a placeholder; Dana must confirm it.
3. Dana pilot in staging (claim PIN, prices, photos, test sale/refund/
   void/closeout) → Stripe test matrix → store submission.
4. Promote staging → production only after the pilot passes; then retire
   the duplicate spaces (Business Hub, Boutique, La Posta).

## Where the fuller brief lives

The Codex brief (copy-paste brief for the next builder) is in the Muse
workspace, not in this repo:
`workspace/goals/la-posta-boutique-shop-and-business-system/files/la-posta-codex-brief-2026-12-06.md`
— it now carries this repo link and the Vercel decision.
