// Read-only staging/API health check for native-device preflight.
// This route never writes business data and never exposes secrets.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.ts";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ ok: false, message: "Method not allowed" });
    return;
  }

  try {
    const store = await getStore();
    const business = await store.getBusiness();
    res.status(200).json({
      ok: true,
      service: "la-posta-staging-api",
      contractVersion: "0.1.0",
      storeMode: store.mode,
      businessName: business.name,
    });
  } catch {
    res.status(503).json({
      ok: false,
      service: "la-posta-staging-api",
      message: "API or database is unavailable",
    });
  }
}
