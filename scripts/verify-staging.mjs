import pg from "pg";

const { Client } = pg;
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");

const client = new Client({ connectionString: url, ssl: url.includes("neon.tech") ? { rejectUnauthorized: false } : undefined });
await client.connect();
try {
  const tableNames = [
    "products",
    "product_variants",
    "inventory_movements",
    "orders",
    "payments",
    "receipts",
    "refunds",
    "audit_events",
    "signups",
    "customers",
    "device_registrations",
  ];
  const counts = {};
  for (const table of tableNames) {
    const result = await client.query(`SELECT COUNT(*)::text AS count FROM ${table}`);
    counts[table] = Number(result.rows[0].count);
  }

  const inventoryReferences = await client.query(`
    SELECT
      (
        SELECT COUNT(*)::int
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'inventory_movements'
          AND column_name IN ('ref_order_id', 'ref_sale_id')
      ) AS reference_columns,
      (
        SELECT COUNT(*)::int
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'inventory_movements'
          AND indexname IN ('inventory_movements_sale_ref_idx', 'inventory_movements_order_ref_idx')
      ) AS reference_indexes
  `);
  const catalog = await client.query(`
    SELECT
      COUNT(DISTINCT p.id)::int AS products,
      COUNT(v.id)::int AS variants,
      COUNT(DISTINCT p.id) FILTER (WHERE v.price_cents IS NOT NULL)::int AS priced_products,
      COUNT(DISTINCT p.id) FILTER (WHERE v.price_cents IS NULL)::int AS unpriced_products,
      COALESCE(SUM(m.qty_delta), 0)::int AS units
    FROM products p
    LEFT JOIN product_variants v ON v.product_id = p.id AND v.business_id = p.business_id
    -- A sale, void or receiving entry changes stock, never the catalog size.
    LEFT JOIN (
      SELECT business_id, variant_id, SUM(qty_delta) AS qty_delta
      FROM inventory_movements
      WHERE business_id = 1
      GROUP BY business_id, variant_id
    ) m ON m.variant_id = v.id AND m.business_id = p.business_id
    WHERE p.business_id = 1
  `);
  const belt = await client.query(`
    SELECT v.price_cents::int AS price_cents
    FROM products p
    JOIN product_variants v ON v.product_id = p.id AND v.business_id = p.business_id
    WHERE p.business_id = 1 AND p.name = 'Turquoise Belt'
    ORDER BY v.id LIMIT 1
  `);
  const summary = {
    ...catalog.rows[0],
    belt_price_cents: belt.rows[0]?.price_cents ?? null,
    inventory_reference_columns: inventoryReferences.rows[0]?.reference_columns ?? 0,
    inventory_reference_indexes: inventoryReferences.rows[0]?.reference_indexes ?? 0,
    counts,
  };

  const failures = [];
  if (summary.products !== 11) failures.push(`expected 11 products, got ${summary.products}`);
  if (summary.variants !== 11) failures.push(`expected 11 variants, got ${summary.variants}`);
  if (summary.units !== 81) failures.push(`expected 81 opening units, got ${summary.units}`);
  if (summary.priced_products !== 1) failures.push(`expected 1 priced product, got ${summary.priced_products}`);
  if (summary.unpriced_products !== 10) failures.push(`expected 10 unpriced products, got ${summary.unpriced_products}`);
  if (summary.belt_price_cents !== 9890) failures.push(`expected Turquoise Belt at 9890 cents, got ${summary.belt_price_cents}`);
  if (summary.inventory_reference_columns !== 2) failures.push(`expected ref_order_id and ref_sale_id columns, got ${summary.inventory_reference_columns}`);
  if (summary.inventory_reference_indexes !== 2) failures.push(`expected inventory reference indexes, got ${summary.inventory_reference_indexes}`);
  if (failures.length) {
    console.error(JSON.stringify({ ok: false, failures, ...summary }, null, 2));
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify({ ok: true, ...summary }, null, 2));
  }
} finally {
  await client.end();
}
