// Vercel serverless entrypoint — catch-all for /api/v1/*.
// Thin adapter: parses the request, picks the store (Postgres when
// DATABASE_URL is set, otherwise the seed-backed memory store), and hands
// off to the framework-free router in api/_lib/router.ts.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleRequest } from "../_lib/router.js";
import type { ApiRequest } from "../_lib/router.ts";
import { getStore } from "../_lib/db.js";
import type { Store } from "../_lib/store.ts";

let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  // One store per warm lambda instance. In memory mode that means state is
  // per-instance (staging/demo only); in Postgres mode state is shared.
  if (!storePromise) storePromise = getStore();
  // Do not retain a rejected warm-lambda promise (same pattern as
  // api/v1/health.ts): one transient store-bootstrap failure — e.g. a cold
  // Neon compute — must not make every later request on this instance fail
  // with HTTP 500 while other instances work. The next request retries.
  storePromise.catch(() => {
    storePromise = null;
  });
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
  const route = req.query.route;
  const fromQuery = Array.isArray(route) ? route : route ? [route] : [];
  // Nested paths arrive via the vercel.json splat rewrite, which does not
  // populate req.query.route; recover segments from the request URL then.
  const urlPath = (req.url ?? "").split("?")[0];
  const fromUrl = urlPath.startsWith("/api/v1/")
    ? urlPath.slice("/api/v1/".length).split("/").filter(Boolean).map(decodeURIComponent)
    : [];
  const segments = fromQuery.length > 0 && fromQuery[0] !== "[...]" ? fromQuery : fromUrl;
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
  const apiReq: ApiRequest = {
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
}
