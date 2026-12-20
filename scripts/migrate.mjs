// Applies db/schema.sql to the Postgres named by DATABASE_URL (env only).
// Never hardcodes a connection string or a credential. Run with:
//   DATABASE_URL=postgres://... npm run migrate
// The schema file itself is canonical — this script only executes it, and
// then lets the API adapter create its small auxiliary tables on first use.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Nothing to migrate.");
  console.error("Set DATABASE_URL in the environment (never in a file) and re-run.");
  process.exit(1);
}

const { default: pg } = await import("pg");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sql = readFileSync(join(root, "db", "schema.sql"), "utf8");
const receivingSql = readFileSync(join(root, "db", "migrations", "001_inventory_receiving.sql"), "utf8");
const inventorySyncSql = readFileSync(join(root, "db", "migrations", "20261215_inventory_sync.sql"), "utf8");

const pool = new pg.Pool({ connectionString: url });
try {
  const existing = await pool.query("SELECT to_regclass('public.inventory_movements') AS inventory_movements");
  if (existing.rows[0].inventory_movements) await pool.query(receivingSql);
  await pool.query(sql);
  await pool.query(inventorySyncSql);
  console.log("db/schema.sql applied successfully.");
  console.log("Existing inventory tables were upgraded before applying the schema.");
  console.log("db/migrations/20261215_inventory_sync.sql applied successfully.");
  console.log("Auxiliary tables (tasks, signups, faire, holds, alerts, expenses) are created by the API on first use.");
} finally {
  await pool.end();
}
