// Read-only staging/API health check for native-device preflight.
// The first store-backed read also bootstraps an empty staging schema when
// DATABASE_URL points at a fresh Neon database. No production URL is used.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.js";
import type { Store } from "../_lib/store.js";

const REQUIRED_TABLE_COUNT = 23;

let storePromise: Promise<Store> | null = null;

async function getSharedStore(): Promise<Store> {
  if (!storePromise) storePromise = getStore();
  try {
    return await storePromise;
  } catch (error) {
    // Do not retain a rejected warm-lambda promise; the next health request
    // must be able to retry the staging connection cleanly.
    storePromise = null;
    throw error;
  }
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
      missingTableCount: REQUIRED_TABLE_COUNT,
      db: { schemaReady: false, products: null, units: null, beltPriceCents: null },
    };
  }

  try {
    // getStore initializes PostgresStore, including the canonical schema and
    // auxiliary tables. Reading products and stock verifies that the shared
    // store is usable without opening a second pg Pool in this function.
    const store = await getSharedStore();
    const products = await store.listProducts();
    const units = store.stockTotal
      ? await store.stockTotal(products.map(product => product.id))
      : (await Promise.all(products.map(product => store.stockOf(product.id)))).reduce((a, b) => a + b, 0);
    const belt = products.find((product) => product.name === "Turquoise Belt");
    const postgresReady = store.mode === "postgres";

    return {
      configuredStoreMode: store.mode,
      storeStatus: postgresReady ? "ready" : "schema_missing",
      schemaReady: postgresReady,
      durableStoreReady: postgresReady,
      missingTableCount: postgresReady ? 0 : REQUIRED_TABLE_COUNT,
      db: {
        schemaReady: postgresReady,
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
      missingTableCount: REQUIRED_TABLE_COUNT,
      db: { schemaReady: false, products: null, units: null, beltPriceCents: null },
    };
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
  const available = store.storeStatus !== "unavailable";
  res.status(available ? 200 : 503).json({
    ok: available,
    service: "la-posta-staging-api",
    contractVersion: "0.1.0",
    deployment: {
      platform: "vercel",
      environment: process.env.VERCEL_ENV ?? null,
      commitSha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
      commitRef: process.env.VERCEL_GIT_COMMIT_REF ?? null,
    },
    ...store,
  });
}
