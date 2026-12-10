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
    const looks = await store.listLooks();
    const products = (await store.listProducts()).filter((product) => !product.hidden);
    const byId = new Map(products.map((product) => [product.id, product]));
    res.status(200).json({
      looks: looks.map((look) => ({
        ...look,
        products: look.productIds.map((id) => byId.get(id)).filter(Boolean),
      })),
    });
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "Looks are temporarily unavailable." } });
  }
}
