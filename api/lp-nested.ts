import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleVercelRequest } from "./_lib/vercel-adapter.ts";

// Vercel rewrites the nested path into a bounded query value. Authorization,
// action validation and response shape still belong to the same API router.
export default function handler(req: VercelRequest, res: VercelResponse) {
  const path = req.query.__lp_nested_path;
  if (typeof path !== "string" || path.length > 512 ||
      !/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)+$/.test(path)) {
    res.status(404).json({ ok: false, error: { code: "NOT_FOUND", message: "Route not found." } });
    return;
  }
  return handleVercelRequest(req, res, "/" + path);
}
