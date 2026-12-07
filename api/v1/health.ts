// Read-only staging/API health check for native-device preflight.
// This endpoint never provisions or mutates the database. It distinguishes
// "DATABASE_URL is configured" from "the canonical schema is ready".
import type { VercelRequest, VercelResponse } from "@vercel/node";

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
] as const;

async function inspectStore(): Promise<{
  configuredStoreMode: "memory" | "postgres";
  storeStatus: "memory" | "ready" | "schema_missing" | "unavailable";
  schemaReady: boolean;
  durableStoreReady: boolean;
  missingTableCount: number;
}> {
  if (!process.env.DATABASE_URL) {
    return {
      configuredStoreMode: "memory",
      storeStatus: "memory",
      schemaReady: false,
      durableStoreReady: false,
      missingTableCount: REQUIRED_TABLES.length,
    };
  }

  let pool: HealthPool | null = null;
  try {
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
    };
  } catch {
    return {
      configuredStoreMode: "postgres",
      storeStatus: "unavailable",
      schemaReady: false,
      durableStoreReady: false,
      missingTableCount: REQUIRED_TABLES.length,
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
}
