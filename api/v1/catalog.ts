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
    const products = await store.listProducts();
    const withStock = [];
    for (const product of products) {
      withStock.push({ ...product, stock: await store.stockOf(product.id) });
    }
    res.status(200).json({ products: withStock.filter((product) => !product.hidden) });
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "The catalog is temporarily unavailable." } });
  }
}
