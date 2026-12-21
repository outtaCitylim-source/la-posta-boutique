import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../../../_lib/db.js";
import { handleRequest, type ApiRequest } from "../../../_lib/router.js";

function requestHeaders(req: VercelRequest): Record<string, string | undefined> {
  const headers: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    headers[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return headers;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const store = await getStore();
    const apiRequest: ApiRequest = {
      method: req.method ?? "GET",
      path: "/auth/staff/login",
      query: {},
      headers: requestHeaders(req),
      body: req.body,
    };
    const result = await handleRequest(store, apiRequest);
    res.status(result.status).json(result.body);
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "The staff authentication service is temporarily unavailable." } });
  }
}
