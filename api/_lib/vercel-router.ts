import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleRequest, type ApiRequest } from "./router.js";
import { getStore } from "./db.js";
import type { Store } from "./store.ts";

let storePromise: Promise<Store> | null = null;

function getSharedStore(): Promise<Store> {
  if (!storePromise) storePromise = getStore();
  return storePromise;
}

function readBody(req: VercelRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined && req.body !== null && typeof req.body === "object") {
      resolve(req.body);
      return;
    }
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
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

export async function invoke(req: VercelRequest, res: VercelResponse, path: string): Promise<void> {
  const query: Record<string, string | string[] | undefined> = {};
  for (const [key, value] of Object.entries(req.query)) query[key] = value as string | string[] | undefined;
  const headers: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    headers[key] = Array.isArray(value) ? value.join(", ") : value;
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
  const result = await handleRequest(await getSharedStore(), apiReq);
  res.status(result.status).json(result.body);
}

export function staticRoute(path: string) {
  return (req: VercelRequest, res: VercelResponse) => invoke(req, res, path);
}

export function idRoute(prefix: string, suffix = "") {
  return (req: VercelRequest, res: VercelResponse) => {
    const id = req.query.id;
    const value = Array.isArray(id) ? id[0] : id;
    if (!value) {
      res.status(400).json({ error: { code: "BAD_ROUTE", message: "Missing route id." } });
      return Promise.resolve();
    }
    return invoke(req, res, `${prefix}/${value}${suffix}`);
  };
}
