// Regenerates api/_lib/schema.ts from db/schema.sql — run with:
//   node scripts/gen-schema-ts.mjs
// The embedded copy exists because the Vercel runtime cannot read
// db/schema.sql from disk (the function bundle is only the transpiled
// modules listed in scripts/vercel-build.mjs). The in-runtime bootstrap in
// api/_lib/db.ts applies this SQL when the core tables are missing, so the
// live Neon database can be migrated without any outside credential.
// db/schema.sql stays canonical: never hand-edit the generated file.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sql = readFileSync(join(root, "db", "schema.sql"), "utf8").trimEnd();

if (sql.includes("`") || sql.includes("${")) {
  throw new Error("db/schema.sql contains a backtick or ${ — cannot embed in a template literal.");
}

const out = `// Generated from db/schema.sql by scripts/gen-schema-ts.mjs — do not hand-edit.
// Re-run the generator after any schema change. db/schema.sql stays canonical.
export const CORE_SCHEMA_SQL = \`${sql}\`;
`;
writeFileSync(join(root, "api", "_lib", "schema.ts"), out);
console.log("api/_lib/schema.ts regenerated from db/schema.sql.");
