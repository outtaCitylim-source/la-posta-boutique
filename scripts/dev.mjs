// Local dev server for the La Posta API (no Vercel needed).
// Serves /api/v1/* on http://localhost:3000 using the same router the
// serverless function uses. Memory store unless DATABASE_URL is set.
//   npm run dev
import { createServer } from "node:http";
import { handleRequest } from "../api/_lib/router.ts";
import { getStore } from "../api/_lib/db.ts";

const PORT = Number(process.env.PORT ?? 3000);
const store = await getStore();
console.log(`La Posta API dev server — mode: ${store.mode}`);
console.log(`Listening on http://localhost:${PORT}/api/v1/health`);

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
    if (!url.pathname.startsWith("/api/v1")) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Use /api/v1/..." } }));
      return;
    }
    const query = {};
    for (const [k, v] of url.searchParams.entries()) query[k] = v;
    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) headers[k] = Array.isArray(v) ? v.join(", ") : v;
    let body;
    if (["POST", "PUT", "PATCH", "DELETE"].includes((req.method ?? "GET").toUpperCase())) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = Buffer.concat(chunks).toString("utf8");
      body = raw ? JSON.parse(raw) : undefined;
    }
    const result = await handleRequest(store, {
      method: req.method ?? "GET",
      path: url.pathname.slice("/api/v1".length) || "/",
      query,
      headers,
      body,
    });
    res.writeHead(result.status, { "content-type": "application/json" });
    res.end(JSON.stringify(result.body));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: { code: "INTERNAL", message: e instanceof Error ? e.message : "error" } }));
  }
}).listen(PORT);
