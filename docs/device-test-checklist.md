# La Posta device test checklist

<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Current branch head: [10a5edb5](https://github.com/outtaCitylim-source/la-posta-boutique/commit/10a5edb5500b2330e8654da6acaf37c23054f31d)
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- App-code source used for the current Android artifact: [c04737a1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c04737a1e6a014098f27f7324bafd28593723522)
- Validated runtime source: [aa6e5ab1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aa6e5ab1fb4f55148543db1f1246f7a6ba99b485)
- Latest push CI: [run 52673145881](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673145881) — green.
- Latest PR CI: [run 52673151499](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673151499) — green.
- Latest staging smoke: [run 52673145926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673145926) — green.
- Automated result: **52/52 API tests passed**.
- Staging API: [https://la-posta-boutique-staging.vercel.app](https://la-posta-boutique-staging.vercel.app) · HTTP 200 · Postgres ready · schema ready · durable store ready · 11 products · 81 units.
- Candidate preview: [https://la-posta-boutique-staging-9kbk1t3eu.vercel.app](https://la-posta-boutique-staging-9kbk1t3eu.vercel.app) · [dpl_BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/BsvrNuJxsSLkzuQHVZ2Jr3Nbo2dt)
- Current Android artifact: [run 52651914625](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52651914625) · [artifact 18200327277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18200327277) · APK SHA-256 `0680ca942b2ef471c874d2f9dd9b6e3cb2a2324b9c01ec5185e0d6a7cdd1aa30`.
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Current baseline:** branch [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2); current head [10a5edb5](https://github.com/outtaCitylim-source/la-posta-boutique/commit/10a5edb5500b2330e8654da6acaf37c23054f31d) is a documentation refresh after the app-code build at [c04737a1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c04737a1e6a014098f27f7324bafd28593723522).  
**Source gate:** latest green [Push CI run 52673145881](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673145881), current PR validation [run 52673151499](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673151499) — **52/52 API tests passed**. The validated runtime source remains `aa6e5ab1`; the later branch head is documentation-only.  
**Staging gate:** latest green [staging smoke run 52673145926](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52673145926) — Postgres ready, 11 products, 81 units, public reads, and protected admin routes.  
**SDK 54 Android Gradle build:** [run 52651914625](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52651914625) passed on the app-code source [c04737a1](https://github.com/outtaCitylim-source/la-posta-boutique/commit/c04737a1e6a014098f27f7324bafd28593723522); [artifact 18200327277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/18200327277) contains the current staging APK. SHA-256: `0680ca942b2ef471c874d2f9dd9b6e3cb2a2324b9c01ec5185e0d6a7cdd1aa30`. This is not physical-device proof.  
**Android hosted revalidation:** [run 50988698303](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50988698303) passed on retry; [evidence artifact 17522037277](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17522037277) contains the strict API-connected UI marker and screenshot. This closes the hosted-emulator gate only.  
**Visual reference:** [La Posta Muse reference](https://muse.ai/s/la-posta-boutique-ei74x0uxe6xyxzm/SNnjcUBqNZNqz_3zJPjaxXfgcHsUE3rPpOhkx9-N9lw) and [visual parity specification](visual-parity-spec.md)

This checklist is for staging and synthetic data. A Muse/design preview, simulator, CI build, or hosted emulator is not physical-device proof.

## Test record

For each platform record: device model, OS version, app/build ID, branch/commit, profile, tester, timestamp, API host, evidence location, and pass/fail. Do not record secrets, PINs, tokens, UDIDs, certificates, or production identifiers.

## 1. Install and environment

- [ ] Install the current staging build and open La Posta Boutique.
- [ ] Visible label says `STAGING` and `Development build`.
- [ ] API host is `https://la-posta-boutique-staging.vercel.app`, never localhost or production.
- [ ] Shop/catalog opens without an API error.
- [ ] Force quit/reopen keeps the app usable.
- [ ] Uninstall/reinstall clears the local session and requires a synthetic staging PIN.
- [ ] iPad wide layout, rotation, split-width layout, keyboard-safe register, and camera access are usable.
- [ ] Mac browser storefront and business workflow are usable.
- [ ] Visual treatment matches the approved Muse direction: brand hierarchy, storefront hero, catalog rhythm, register clarity, spacing, and readable status states. Record any intentional difference.

## 2. Authentication and roles

- [ ] Claim a synthetic staging owner place/PIN.
- [ ] Wrong PIN is refused in plain language.
- [ ] Login persists across restart using secure device storage.
- [ ] Staff without the required role cannot refund, void, change settings, delete, or connect a provider.
- [ ] Owner can reach approved staging settings and closeout.
- [ ] Deactivated staff access is refused after refresh.
- [ ] No secret or production identifier appears in evidence.

## 3. Catalog, inventory, and photos

- [ ] Catalog reads exactly 11 products and 81 units.
- [ ] Only the Turquoise Belt is priced at $98.90; unpriced products cannot be sold or reserved.
- [ ] Receive/adjust synthetic stock writes one ledger entry and updates the visible count.
- [ ] iPhone synthetic camera photo persists to staging.
- [ ] iPad synthetic camera photo persists to staging.
- [ ] Photo reload after restart shows the saved image.
- [ ] Photo removal restores the original/empty state.
- [ ] Refresh/restart does not invent, duplicate, or lose stock.

## 4. Register and P0 cash/check pilot

- [ ] Belt sale subtotal is $98.90.
- [ ] 8.25% tax is $8.16 and total is $107.06.
- [ ] Tendering $110 calculates $2.94 change.
- [ ] Receipt ID appears and is searchable in staff history.
- [ ] Duplicate tap/double submit rings once using the same client reference.
- [ ] Check sale with a check number remains pending, never paid.
- [ ] Owner refund restores expected stock and records a reason.
- [ ] Owner void restores expected stock and records a reason.
- [ ] Closeout reconciles synthetic counted cash.
- [ ] Restart mid-sale does not duplicate or silently lose a completed sale.
- [ ] Airplane mode visibly queues cash/check work.
- [ ] Reconnect/foreground syncs the queued item once.
- [ ] Card attempt is disabled or truthful and never reports a successful processor payment.

## 5. Customer and public flows

- [ ] Customer phone-only registration stores the 5% consent/reward choice.
- [ ] Phone plus email registration stores the 10% consent/reward choice.
- [ ] Reward lookup by phone works at the register.
- [ ] Public reservation appears in staff Orders with the correct status.
- [ ] Concurrent synthetic reservations cannot oversell stock.
- [ ] Public routes ignore caller-supplied discounts and arbitrary internal customer IDs.
- [ ] No write touches production.

## 6. Evidence and reset

- [ ] Capture sanitized screenshots for install, login, catalog, register total, receipt, photo persistence, offline queue, and closeout.
- [ ] Record build ID, device/OS, tester, timestamp, receipt IDs, and pass/fail.
- [ ] Retain only sanitized evidence.
- [ ] Verify the staging catalog is restored to 11 products/81 units and the approved seed after synthetic tests.
- [ ] Confirm no production write, real card, App Store submission, or Google Play submission.

## Release rule

The internal pilot is not ready until source CI, durable staging, current native evidence, physical-device evidence, guarded write/photo evidence, and Dana's business-data approval all pass. Public card-payment release also requires separate provider test-mode authorization, matrix results, metadata, and final approval.
