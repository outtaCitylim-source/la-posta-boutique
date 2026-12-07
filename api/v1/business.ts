import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Method not allowed." } });
    return;
  }
  try {
    const store = await getStore();
    res.status(200).json({ business: await store.getBusiness() });
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "Business details are temporarily unavailable." } });
  }
}
