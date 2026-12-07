// Seed a fresh, dedicated La Posta staging database from the approved manifest.
// This script is intentionally insert-only: if business 1 already exists it
// refuses to seed, so it cannot overwrite or merge into an existing database.
// Run only after npm run migrate with DATABASE_URL set.
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const seed = JSON.parse(
  readFileSync(new URL("../db/seed-approved.json", import.meta.url), "utf8"),
);
const pool = new pg.Pool({ connectionString: url });

try {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT id FROM businesses WHERE id=$1 FOR UPDATE", [seed.business.id]);
    if (existing.rows.length) {
      await client.query("ROLLBACK");
      console.error("STAGING_SEED_REFUSED: business 1 already exists; refusing to overwrite or merge.");
      process.exit(1);
    }

    await client.query(
      "INSERT INTO businesses (id, name, address, phone, email, hours_json) VALUES ($1,$2,$3,$4,$5,$6)",
      [
        seed.business.id,
        seed.business.name,
        seed.business.address,
        seed.business.phone,
        seed.business.email,
        JSON.stringify({ hours: seed.business.hours, note: seed.business.hours_note }),
      ],
    );

    for (const [key, value] of Object.entries(seed.settings)) {
      if (key === "note") continue;
      await client.query(
        "INSERT INTO business_settings (business_id, key, value, version) VALUES ($1,$2,$3,1)",
        [seed.business.id, key, String(value)],
      );
    }

    for (const role of ["owner", "staff", "consultant_admin"]) {
      await client.query(
        "INSERT INTO roles (business_id, name) VALUES ($1,$2)",
        [seed.business.id, role],
      );
    }
    const roles = await client.query("SELECT id, name FROM roles WHERE business_id=$1", [seed.business.id]);
    const roleId = (name) => roles.rows.find((row) => row.name === name).id;

    const staff = [];
    for (const [role, name] of [["owner", "Dana Bird"], ["staff", "Test Staff (staging only)"]]) {
      const result = await client.query(
        "INSERT INTO users (business_id, role_id, kind, is_active) VALUES ($1,$2,'staff',true) RETURNING id",
        [seed.business.id, roleId(role)],
      );
      const id = result.rows[0].id;
      staff.push({ id, name });
      await client.query(
        "INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,1)",
        [seed.business.id, `staff.${id}.name`, name],
      );
    }

    for (const product of seed.products) {
      const result = await client.query(
        "INSERT INTO products (business_id, name, category, description, hidden) VALUES ($1,$2,$3,NULL,false) RETURNING id",
        [seed.business.id, product.name, product.category],
      );
      const productId = result.rows[0].id;
      const variant = await client.query(
        "INSERT INTO product_variants (business_id, product_id, sku, size, price_cents, cost_cents) VALUES ($1,$2,$3,NULL,$4,NULL) RETURNING id",
        [seed.business.id, productId, `LP-${product.id}`, product.price_cents],
      );
      await client.query(
        "INSERT INTO inventory_movements (business_id, variant_id, kind, qty_delta, reason) VALUES ($1,$2,'opening',$3,'Opening inventory (seed-approved)')",
        [seed.business.id, variant.rows[0].id, product.stock_seeded],
      );
      await client.query(
        "INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,1)",
        [seed.business.id, `product.${productId}.sizes`, JSON.stringify(product.sizes)],
      );
    }

    await client.query("COMMIT");
    console.log(JSON.stringify({
      seeded: true,
      businessId: seed.business.id,
      products: seed.products.length,
      units: seed.totals_check.units_seeded,
      priced: seed.totals_check.priced,
    }, null, 2));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
