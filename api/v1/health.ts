// Read-only staging/API health check for native-device preflight.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.ts";
import type { Store } from "../_lib/store.ts";

// One store per warm lambda instance, like api/v1/[...route].ts. In Postgres
// mode the first store-backed call runs the in-runtime schema bootstrap
// (api/_lib/db.ts), so this probe also proves the database is migrated.
let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  if (!storePromise) storePromise = getStore();
  return storePromise;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ ok: false, message: "Method not allowed" });
    return;
  }

  // Public, read-only database probe: catalog counts are public already
  // (the storefront lists all 11 products). schemaReady false means the
  // store could not be read — it never leaks an error message or a secret.
  let db: {
    schemaReady: boolean;
    products: number | null;
    units: number | null;
    beltPriceCents: number | null;
  } = { schemaReady: false, products: null, units: null, beltPriceCents: null };
  try {
    const store = await getSharedStore();
    const products = await store.listProducts();
    let units = 0;
    for (const p of products) units += await store.stockOf(p.id);
    // Match by name, not by id: node-postgres returns BIGINT ids as
    // strings, so a numeric id comparison would miss. (See Manus
    // must-fix: the adapter casts those ids `as number` without converting.)
    const belt = products.find((p) => p.name === "Turquoise Belt");
    db = {
      schemaReady: true,
      products: products.length,
      units,
      beltPriceCents: belt?.priceCents ?? null,
    };
  } catch {
    db = { schemaReady: false, products: null, units: null, beltPriceCents: null };
  }

  res.status(200).json({
    ok: true,
    service: "la-posta-staging-api",
    contractVersion: "0.1.0",
    configuredStoreMode: process.env.DATABASE_URL ? "postgres" : "memory",
    db,
  });
}
