import type { VercelRequest, VercelResponse } from "@vercel/node";
import { invoke } from "../../_lib/vercel-router.js";

function groupSegments(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value : value ? [value] : [];
  return raw.flatMap((part) => String(part).split("/")).filter(Boolean).map((part) => decodeURIComponent(part));
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const segments = groupSegments(req.query.group);
  const family = segments.shift();
  if (!family || segments.some((part) => part === "." || part === ".." || part.includes("\\"))) {
    res.status(404).json({ error: { code: "BAD_ROUTE", message: "Route not found." } });
    return;
  }

  const path = family === "launch"
    ? segments[0] === "answers"
      ? `/launch-answers${segments.length > 1 ? `/${segments.slice(1).join("/")}` : ""}`
      : segments[0] === "readiness"
        ? `/launch-readiness${segments.length > 1 ? `/${segments.slice(1).join("/")}` : ""}`
        : `/launch${segments.length ? `/${segments.join("/")}` : ""}`
    : `/${family}${segments.length ? `/${segments.join("/")}` : ""}`;

  await invoke(req, res, path);
}
