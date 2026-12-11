import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.js";
import { handleRequest, type ApiRequest } from "../_lib/router.js";

function requestHeaders(req: VercelRequest): Record<string, string | undefined> {
  const headers: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    headers[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return headers;
}

function requestQuery(req: VercelRequest): Record<string, string | string[] | undefined> {
  const query: Record<string, string | string[] | undefined> = {};
  for (const [key, value] of Object.entries(req.query)) {
    if (key !== "route") query[key] = value as string | string[] | undefined;
  }
  return query;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const store = await getStore();
    const apiRequest: ApiRequest = {
      method: req.method ?? "GET",
      path: "/business",
      query: requestQuery(req),
      headers: requestHeaders(req),
      body: req.body,
    };
    const result = await handleRequest(store, apiRequest);
    res.status(result.status).json(result.body);
  } catch {
    res.status(503).json({ error: { code: "STORE_UNAVAILABLE", message: "The request is temporarily unavailable." } });
  }
}
