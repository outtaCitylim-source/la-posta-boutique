// Read-only staging/API health check for native-device preflight.
// The first store-backed read also bootstraps an empty staging schema when
// DATABASE_URL points at a fresh Neon database. No production URL is used.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.ts";
import type { Store } from "../_lib/store.ts";

type HealthPool = {
  query: (text: string) => Promise<{ rows: Record<string, unknown>[] }>;
  end: () => Promise<void>;
};

type PgModule = {
  default?: { Pool?: new (options: Record<string, unknown>) => HealthPool };
  Pool?: new (options: Record<string, unknown>) => HealthPool;
};

const REQUIRED_TABLES = [
  "businesses",
  "roles",
  "users",
  "business_settings",
  "products",
  "product_variants",
  "inventory_movements",
  "customers",
  "customer_consent",
  "loyalty_accounts",
  "orders",
  "order_items",
  "payments",
  "refunds",
  "receipts",
  "media_assets",
  "content_approvals",
  "audit_events",
  "device_registrations",
  "app_versions",
  "categories",
  "staff_invitations",
  "staff_sessions",
] as const;

let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  if (!storePromise) storePromise = getStore();
  return storePromise;
}

async function inspectStore(): Promise<{
  configuredStoreMode: "memory" | "postgres";
  storeStatus: "memory" | "ready" | "schema_missing" | "unavailable";
  schemaReady: boolean;
  durableStoreReady: boolean;
  missingTableCount: number;
  db: {
    schemaReady: boolean;
    products: number | null;
    units: number | null;
    beltPriceCents: number | null;
  };
}> {
  if (!process.env.DATABASE_URL) {
    return {
      configuredStoreMode: "memory",
      storeStatus: "memory",
      schemaReady: false,
      durableStoreReady: false,
      missingTableCount: REQUIRED_TABLES.length,
      db: { schemaReady: false, products: null, units: null, beltPriceCents: null },
    };
  }

  let pool: HealthPool | null = null;
  try {
    // This initializes the PostgresStore, including the empty-database
    // bootstrap and the auxiliary staff_sessions table.
    const store = await getSharedStore();
    const products = await store.listProducts();
    let units = 0;
    for (const product of products) units += await store.stockOf(product.id);
    const belt = products.find((product) => product.name === "Turquoise Belt");

    const pg = (await import("pg")) as unknown as PgModule;
    const PoolCtor = pg.default?.Pool ?? pg.Pool;
    if (!PoolCtor) throw new Error("pg Pool unavailable");
    pool = new PoolCtor({
      connectionString: process.env.DATABASE_URL,
      max: 1,
      connectionTimeoutMillis: 3000,
    });
    const columns = REQUIRED_TABLES.map(
      (table) => `to_regclass('public.${table}') IS NOT NULL AS "${table}"`,
    ).join(", ");
    const result = await pool.query(`SELECT ${columns}`);
    const row = result.rows[0] ?? {};
    const missingTableCount = REQUIRED_TABLES.filter((table) => row[table] !== true).length;
    const schemaReady = missingTableCount === 0;
    return {
      configuredStoreMode: "postgres",
      storeStatus: schemaReady ? "ready" : "schema_missing",
      schemaReady,
      durableStoreReady: schemaReady,
      missingTableCount,
      db: {
        schemaReady,
        products: products.length,
        units,
        beltPriceCents: belt?.priceCents ?? null,
      },
    };
  } catch {
    return {
      configuredStoreMode: "postgres",
      storeStatus: "unavailable",
      schemaReady: false,
      durableStoreReady: false,
      missingTableCount: REQUIRED_TABLES.length,
      db: { schemaReady: false, products: null, units: null, beltPriceCents: null },
    };
  } finally {
    if (pool) await pool.end().catch(() => undefined);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ ok: false, message: "Method not allowed" });
    return;
  }

  const store = await inspectStore();
  res.status(200).json({
    ok: true,
    service: "la-posta-staging-api",
    contractVersion: "0.1.0",
    ...store,
  });
};
