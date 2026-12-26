import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const health = readFileSync(resolve("api/v1/health.ts"), "utf8");
const db = readFileSync(resolve("api/_lib/db.ts"), "utf8");

const checks = [
  [health.includes('from "../_lib/db.js";'), "health imports the compiled db module form"],
  [health.includes('from "../_lib/store.js";'), "health imports the compiled store type module form"],
  [health.includes("storePromise = null;"), "health clears a rejected warm-lambda store promise"],
  [!health.includes('from "../_lib/db.ts";'), "health has no Vercel runtime import ending in .ts"],
  [!health.includes('import("pg")'), "health does not open a second pg module/pool"],
  [health.includes("VERCEL_GIT_COMMIT_SHA"), "health exposes Vercel deployment identity"],
  [health.includes("commitRef: process.env.VERCEL_GIT_COMMIT_REF"), "health exposes the deployed commit ref"],
  [db.includes('pool.on?.("error"'), "the Postgres pool has an idle-client error listener"],
];

const failed = checks.filter(([, ok]) => !ok).map(([, label]) => label);
if (failed.length) {
  console.error("Health-route guard failed:");
  for (const label of failed) console.error(`- ${label}`);
  process.exit(1);
}

console.log("Health-route guard passed:");
for (const [, label] of checks) console.log(`- ${label}`);
