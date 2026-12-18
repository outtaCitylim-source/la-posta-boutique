// Dedicated Vercel function for the staff-only provider-status route.
//
// Vercel gives nested files precedence over the catch-all entrypoint. Keeping
// this small route explicit prevents /api/v1/payments/connections from
// depending on catch-all routing, while the router remains the single source
// of truth for authentication and the truthful not_connected response.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../../_lib/db.js";
import { handleRequest, type ApiRequest } from "../../_lib/router.js";
import type { Store } from "../../_lib/store.js";

let storePromise: Promise<Store> | null = null;

async function getSharedStore(): Promise<Store> {
  if (!storePromise) storePromise = getStore();
  try {
    return await storePromise;
  } catch (error) {
    storePromise = null;
    throw error;
  }
}

function requestHeaders(req: VercelRequest): Record<string, string | undefined> {
  const headers: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    headers[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return headers;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Method not allowed." } });
    return;
  }

  try {
    const apiReq: ApiRequest = {
      method: "GET",
      path: "/payments/connections",
      query: {},
      headers: requestHeaders(req),
    };
    const result = await handleRequest(await getSharedStore(), apiReq);
    res.status(result.status).json(result.body);
  } catch {
    // Never turn a database outage into a false "not_connected" result.
    res.status(503).json({
      error: { code: "STORE_UNAVAILABLE", message: "Staging store unavailable." },
    });
  }
}
