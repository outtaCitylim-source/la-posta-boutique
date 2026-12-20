# La Posta staging test evidence — December 10, 2026

## Scope

This evidence is for the canonical staging environment only:

- API: https://la-posta-boutique-staging.vercel.app
- Branch under test: codex/staging-native-final
- Production was not written.
- No live card payment was attempted.
- No Apple App Store or Google Play submission was made.
- The temporary push triggers used to start the verification runs were removed immediately after each run was accepted. The repository workflows are back to their normal triggers.

## Results

### Passed: canonical staging smoke

[GitHub Actions run 48710867806](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867806) passed against the canonical host.

The smoke run verified the public health/catalog contract and protected-route behavior. The staging health probe reported:

- `configuredStoreMode: postgres`
- `schemaReady: true`
- `products: 11`
- `units: 81`
- `beltPriceCents: 9890` ($98.90)
- Unauthenticated protected reads remained `401`.

### Passed: backup and disposable restore

[GitHub Actions run 48710867855](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867855) passed all backup/restore steps.

[Evidence artifact 16485726227](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16485726227) contains the backup, checksum, manifest, source counts, and restored counts. The artifact is retained by GitHub until January 10, 2027.

The run:

1. Read the canonical staging health probe.
2. Created a PostgreSQL custom-format backup of staging.
3. Verified the source counts.
4. Restored the backup into a disposable PostgreSQL 18 service.
5. Compared source and restored counts.

The source and restored catalog evidence matched: 11 products, 1 priced product, 10 unpriced products, and 81 units.

### Passed: code and mobile validation

[GitHub Actions run 48710867704](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710867704) passed:

- 37/37 API tests
- API typecheck
- staging-isolation guard
- health-route guard
- payment-route guard
- public-storefront guard
- Expo mobile validation and staging build guard

The automated suite covers the money calculation ($98.90 plus 8.25% tax = $107.06), $2.94 change on $110, check-pending state, card-not-connected state, duplicate client-reference behavior, ledger balance after sale/refund/void, role restrictions, closeout exclusion of voided sales, consent, and Postgres bootstrap/session durability.

### Blocked before write: live synthetic business flow

[GitHub Actions run 48710718643](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48710718643) was intentionally stopped by its guard before it called the staging API.

The guard showed that these two required GitHub Actions secrets were empty:

- `STAGING_OWNER_ID`
- `STAGING_OWNER_PIN`

Because the guard failed first:

- No synthetic cash sale was created.
- No check sale was created.
- No photo was changed.
- No stock was changed.
- No receipt or closeout write was generated.
- No cleanup was needed.

This is a blocked evidence gate, not a product or API failure. After the two secrets are added, run the existing manual workflow [Staging write evidence](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml) with the confirmation input `YES). Its scripts are hard-coded to the canonical staging URL and immediately void/restore synthetic data.

## Current decision

Staging is operational, durable, and backed up. The live synthetic business-flow evidence is not complete until the two staging test-owner secrets are configured and the manual workflow passes. This does not authorize production writes, real payment credentials, or store submission.
