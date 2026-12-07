// Vercel serverless entrypoint — catch-all for /api/v1/*.
// Thin adapter: parses the request, picks the store (Postgres when
// DATABASE_URL is set, otherwise the seed-backed memory store), and hands
// off to the framework-free router in api/_lib/router.ts.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { Store } from "../_lib/store.ts";

let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  if (!storePromise) {
    storePromise = import("../_lib/db.js").then(({ getStore }) => getStore());
  }
  return storePromise;
}

function readBody(req: VercelRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined && req.body !== null && typeof req.body === "object") {
      resolve(req.body);
      return;
    }
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve(undefined);
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
    req.on("error", reject);
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const { handleRequest } = await import("../_lib/router.js");
    const route = req.query.route;
    const segments = Array.isArray(route) ? route : route ? [route] : [];
    const path = "/" + segments.join("/");
    const query: Record<string, string | string[] | undefined> = {};
    for (const [k, v] of Object.entries(req.query)) {
      if (k === "route") continue;
      query[k] = v as string | string[] | undefined;
    }
    const headers: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(req.headers)) {
      headers[k] = Array.isArray(v) ? v.join(", ") : v;
    }
    const apiReq = {
      method: req.method ?? "GET",
      path,
      query,
      headers,
      body: ["POST", "PUT", "PATCH", "DELETE"].includes((req.method ?? "GET").toUpperCase())
        ? await readBody(req)
        : undefined,
    };
    const store = await getSharedStore();
    const result = await handleRequest(store, apiReq);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("La Posta API invocation failed", error);
    const message = error instanceof Error ? error.message : "API initialization failed";
    res.status(500).json({
      message: "API initialization failed",
      code: process.env.VERCEL_ENV === "production" ? "API_INIT_FAILED" : message,
    });
  }
}
