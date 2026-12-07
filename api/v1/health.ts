// Read-only staging/API health check for native-device preflight.
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ ok: false, message: "Method not allowed" });
    return;
  }

  res.status(200).json({
    ok: true,
    service: "la-posta-staging-api",
    contractVersion: "0.1.0",
    configuredStoreMode: process.env.DATABASE_URL ? "postgres" : "memory",
  });
}

