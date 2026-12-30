# La Posta device test checklist\n\n<!-- LA_POSTA_CURRENT_EVIDENCE_START -->

## Generated current evidence snapshot

- Snapshot date: 2026-12-30
- Staging branch: `codex/expo-sdk54-api36-staging-v2`
- Validated candidate source: [a0dec859](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a0dec859f6c8ebd2ab2ce4fb2e0ebe14519744d0)
- Runtime source covered by the latest full validation: [a0dec859](https://github.com/outtaCitylim-source/la-posta-boutique/commit/a0dec859f6c8ebd2ab2ce4fb2e0ebe14519744d0)
- Latest push CI: [run 52644036933](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52644036933)
- Preceding PR CI: [run 52644045697](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52644045697)
- Latest staging smoke: [run 52644036932](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52644036932)
- Automated result: **52/52 API tests passed**
- Candidate preview: [https://la-posta-boutique-staging-etzua9mp0.vercel.app](https://la-posta-boutique-staging-etzua9mp0.vercel.app) · [dpl_7mntmtnodKqsby672EXcWtMaqzqi](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/7mntmtnodKqsby672EXcWtMaqzqi)
- Protected launch-doc authority remains [CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820) and [staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711).
- Scope: staging only; no production writes, real payment data, or store submission.

<!-- LA_POSTA_CURRENT_EVIDENCE_END -->

**Current baseline:** branch [`codex/expo-sdk54-api36-staging-v2`](https://github.com/outtaCitylim-source/la-posta-boutique/tree/codex/expo-sdk54-api36-staging-v2); the latest source/runtime changes are on this staging branch  
**Source gate:** approved authority remains [Push CI run 52346613820](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613820); the latest green validation is [Push CI run 52645200366](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200366), with current PR validation [run 52645207689](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645207689) — **52/52 API tests passed**. The validated runtime source is `a0dec859`; the later branch head is documentation-only.
**Staging gate:** approved authority remains [Staging smoke run 52346613711](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52346613711); the latest current smoke is [run 52645200300](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/52645200300) — Postgres ready, 11 products, 81 units, public reads, and protected admin routes.
**SDK 54 Android Gradle build:** [run 51928188553](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/51928188553) passed; [artifact 17905030326](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17905030326) contains the staging APK, SHA-256, and manifest. SHA-256: `dcab1042c95457ada0b1b4b7b97295fcb4f55869342ed5aca4f91c49f10cf9d3`. This is not physical-device proof.  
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
