# Inventory synchronization: code and migration record

## Current authoritative model

Stock is derived from the append-only `inventory_movements` ledger. A product's balance is the sum of its movement `qty_delta` values. The API uses:

- `sale` with a negative delta when a register sale is created
- `return` with a positive delta for a full refund or void
- `hold` and `hold_release` for reserve orders
- `opening`, `adjustment`, and `correction` for approved inventory changes

The Postgres adapter now preserves both reference fields on every movement:

- `ref_sale_id` identifies a register sale, refund, or void movement
- `ref_order_id` identifies a reserve-order movement

This makes the durable ledger reconcilable with the in-memory staging path. The exact idempotency lookup for register retries is `orders.idempotency_key`; it is not a text search through receipt JSON.

## Code changes on the staging branch

1. `db/schema.sql` adds nullable `inventory_movements.ref_sale_id`.
2. `api/_lib/schema.ts` is regenerated from the canonical schema.
3. `api/_lib/db.ts`:
   - applies the idempotent inventory-sync migration during Postgres initialization;
   - writes `ref_sale_id` and `ref_order_id`;
   - returns both references from movement reads;
   - uses the unique `orders.idempotency_key` for exact retry lookup.
4. `scripts/migrate.mjs` applies the canonical schema and the additive migration.
5. `api/tests/api.test.ts` verifies a sale movement and its void restore movement retain the same sale reference.
6. `db/migrations/20261215_inventory_sync.sql` is the repeatable additive migration artifact.

## Current staging evidence

The protected [staging database verification run 49478899697](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899697) applied `db/schema.sql` and `db/migrations/20261215_inventory_sync.sql` to the isolated staging database. It reported `STAGING_SEED_SKIPPED` because the approved business already existed, then verified two inventory reference columns and two reference indexes. No sales, customer, payment, or inventory rows were created by the migration.

The successful [backup/restore run 49478620531](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478620531) attempt 2 retained [artifact 16851320339](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/16851320339); both the source and restored databases passed the same schema and seed invariants. The current source and staging smoke gates are [CI run 49478899791](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899791) and [staging smoke run 49478899735](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/49478899735).

## Controlled staging migration

The migration is idempotent. It does not seed, rewrite, or delete sales or inventory.

From a checkout of `codex/staging-native-final`:

```sh
npm ci
DATABASE_URL='the staging Neon connection string from your secret manager' npm run migrate
```

Do not place the connection string in Git, an ordinary text file, chat, a screenshot, or a workflow log. If the Vercel/Neon integration owns `DATABASE_URL`, the deployed Postgres adapter applies the same additive statements during initialization; the explicit `npm run migrate` path is the auditable operator path when a protected staging credential is available.

The migration and backup/restore evidence above are complete for the current staging schema. For any future migration or seed change, verify only the staging host:

1. `GET /api/v1/health` reports `configuredStoreMode=postgres`, `schemaReady=true`, `durableStoreReady=true`, and `missingTableCount=0`.
2. Authenticated `GET /api/v1/products` reports the approved seed: 11 products, 81 units, Turquoise Belt 9890 cents.
3. Run the manual guarded staging evidence workflow with its explicit `YES` confirmation and synthetic owner credentials. It must finish with cash/check sale, duplicate-tap, refund, void, closeout, and photo evidence, and its cleanup must restore the original stock.
4. Inspect the sanitized artifact. It must contain no PIN, bearer token, database URL, payment credential, or customer production data.

## Safety and remaining gate

This migration is staging-only. It does not authorize a production migration, Dana's production PIN, live Stripe/Square/Clover credentials, or App Store/Google Play submission.

Register sale creation plus its sale movements now run through one Postgres transaction. Full refund and void settlement also write the restore movement and payment/refund state in one transaction. The adapter locks the product variant while checking the ledger balance, so concurrent durable sales cannot oversell the same variant through this path. The public reserve-order path still needs its own end-to-end concurrency evidence before a public launch.

The guarded staging evidence workflow remains required. It must still prove the current deployed adapter through synthetic cash/check sale, duplicate-tap behavior, refund/void cleanup, closeout, and photo persistence, followed by cleanup back to the approved seed. Do not describe the current branch as public-release ready from migration or backup/restore evidence alone.
