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
    res.status(200).json({
      settings: await store.getSettings(),
      launchAnswers: await store.getLaunchAnswers(),
    });
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "Shop settings are temporarily unavailable." } });
  }
}
