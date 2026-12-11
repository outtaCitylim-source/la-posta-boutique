import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleRequest, type ApiRequest } from "./router.ts";
import { getStore } from "./db.ts";
import type { Store } from "./store.ts";

let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  // One store per warm lambda instance. In memory mode that means state is
  // per-instance (staging/demo only); in Postgres mode state is shared.
  if (!storePromise) storePromise = getStore();
  return storePromise;
}

function readBody(req: VercelRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined) {
      const body = req.body;
      if (typeof body !== "string" && !Buffer.isBuffer(body)) return resolve(body);
      const raw = body.toString();
      if (!raw) return resolve(undefined);
      try { return resolve(JSON.parse(raw)); } catch { return resolve(raw); }
    }
    if (req.readableEnded) return resolve(undefined);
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

export async function handleVercelRequest(req: VercelRequest, res: VercelResponse, path: string) {
  const query: Record<string, string | string[] | undefined> = {};
  for (const [k, v] of Object.entries(req.query)) {
    if (k === "route" || k === "__lp_nested_path") continue;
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
