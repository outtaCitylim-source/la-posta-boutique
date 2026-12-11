// Original Vercel catch-all for single-segment API routes.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleVercelRequest } from "../_lib/vercel-adapter.ts";

export default function handler(req: VercelRequest, res: VercelResponse) {
  const route = req.query.route;
  const segments = Array.isArray(route) ? route : route ? [route] : [];
  return handleVercelRequest(req, res, "/" + segments.join("/"));
}
