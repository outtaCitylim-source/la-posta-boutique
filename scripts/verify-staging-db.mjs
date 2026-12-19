// Read-only invariant check for the approved La Posta staging seed.
// This script never migrates, inserts, updates, or deletes data.
// Run with DATABASE_URL set in the process environment.
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url });
const businessId = 1;

try {
  const query = async (sql, params = []) => {
    const result = await pool.query(sql, params);
    return result.rows;
  };

  const [business, products, stock, priced, retailValue, schema, inventoryReferenceColumns, inventoryReferenceIndexes] = await Promise.all([
    query("SELECT COUNT(*)::int AS count FROM businesses WHERE id=$1", [businessId]),
    query("SELECT COUNT(*)::int AS count FROM products WHERE business_id=$1 AND hidden=false", [businessId]),
    query(
      "SELECT COALESCE(SUM(qty_delta),0)::int AS units FROM inventory_movements WHERE business_id=$1",
      [businessId],
    ),
    query(
      "SELECT COUNT(*)::int AS count FROM product_variants WHERE business_id=$1 AND price_cents IS NOT NULL",
      [businessId],
    ),
    query(
      `SELECT COALESCE(SUM(m.qty_delta * v.price_cents),0)::int AS cents
       FROM inventory_movements m
       JOIN product_variants v ON v.id=m.variant_id
       WHERE m.business_id=$1 AND v.price_cents IS NOT NULL`,
      [businessId],
    ),
    query(
      "SELECT COUNT(*)::int AS count FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('businesses','products','product_variants','inventory_movements','orders','payments','audit_events')",
    ),
    query(
      "SELECT COUNT(*)::int AS count FROM information_schema.columns WHERE table_schema='public' AND table_name='inventory_movements' AND column_name IN ('ref_order_id','ref_sale_id')",
    ),
    query(
      "SELECT COUNT(*)::int AS count FROM pg_indexes WHERE schemaname='public' AND tablename='inventory_movements' AND indexname IN ('inventory_movements_sale_ref_idx','inventory_movements_order_ref_idx')",
    ),
  ]);

  const report = {
    businessCount: business[0]?.count ?? 0,
    visibleProductCount: products[0]?.count ?? 0,
    inventoryUnits: stock[0]?.units ?? 0,
    pricedVariantCount: priced[0]?.count ?? 0,
    pricedRetailValueCents: retailValue[0]?.cents ?? 0,
    requiredTableCount: schema[0]?.count ?? 0,
    inventoryReferenceColumnCount: inventoryReferenceColumns[0]?.count ?? 0,
    inventoryReferenceIndexCount: inventoryReferenceIndexes[0]?.count ?? 0,
    expected: {
      businessCount: 1,
      visibleProductCount: 11,
      inventoryUnits: 81,
      pricedVariantCount: 1,
      pricedRetailValueCents: 89010,
      requiredTableCount: 7,
      inventoryReferenceColumnCount: 2,
      inventoryReferenceIndexCount: 2,
    },
  };
  console.log(JSON.stringify(report, null, 2));

  const failed = Object.entries(report.expected).filter(([key, expected]) => report[key] !== expected);
  if (failed.length) {
    console.error("STAGING_INVARIANTS_FAILED", JSON.stringify(failed));
    process.exit(1);
  }
  console.log("STAGING_INVARIANTS_PASSED");
} finally {
  await pool.end();
}
