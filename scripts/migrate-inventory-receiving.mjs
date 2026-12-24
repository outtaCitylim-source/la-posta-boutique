// Applies the inventory receiving migration to the Postgres named by DATABASE_URL.
// Staging only: back up the database first and never paste the URL into chat.
// Run with: DATABASE_URL=postgres://... npm run migrate:inventory
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Nothing to migrate.");
  console.error("Set DATABASE_URL in the environment (never in a file) and re-run.");
  process.exit(1);
}

const { default: pg } = await import("pg");
const migration = `
BEGIN;

ALTER TABLE inventory_movements
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

ALTER TABLE inventory_movements
  DROP CONSTRAINT IF EXISTS inventory_movements_kind_check;

ALTER TABLE inventory_movements
  ADD CONSTRAINT inventory_movements_kind_check
  CHECK (kind IN (
    'opening', 'sale', 'return', 'receiving', 'adjustment',
    'damage', 'correction', 'recount', 'hold', 'hold_release'
  ));

CREATE UNIQUE INDEX IF NOT EXISTS inventory_movements_business_idempotency_key_idx
  ON inventory_movements (business_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

COMMIT;
`;

const pool = new pg.Pool({ connectionString: url });
try {
  await pool.query(migration);
  const result = await pool.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'inventory_movements'
      AND column_name = 'idempotency_key'
  `);
  if (result.rows.length !== 1) throw new Error("Migration verification failed: idempotency_key is missing.");
  console.log("Inventory receiving migration applied and verified.");
  console.log("Existing movement rows were preserved; new receiving/recount rows are first-class and retry-safe.");
} catch (error) {
  console.error("Inventory receiving migration failed. The transaction was rolled back.");
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
