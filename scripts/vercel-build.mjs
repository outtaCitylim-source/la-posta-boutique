// Vercel-only packaging step.
// Vercel's Node function runtime executes emitted JavaScript. The repository
// stays TypeScript-first for local tests; this script emits a small, explicit
// runtime graph into api/ before Vercel collects the functions.
import fs from "node:fs";
import path from "node:path";
import * as ts from "typescript";

const root = process.cwd();
const files = [
  { source: "api/v1/[...route].ts", output: "api/v1/[...route].ts" },
  { source: "api/v1/health.ts", output: "api/v1/health.ts" },
  { source: "api/lp-nested.ts", output: "api/lp-nested.ts" },
  { source: "api/_lib/vercel-adapter.ts", output: "api/_lib/vercel-adapter.js" },
  { source: "api/_lib/router.ts", output: "api/_lib/router.js" },
  { source: "api/_lib/db.ts", output: "api/_lib/db.js" },
  { source: "api/_lib/store.ts", output: "api/_lib/store.js" },
  { source: "api/_lib/seed.ts", output: "api/_lib/seed.js" },
  { source: "api/_lib/schema.ts", output: "api/_lib/schema.js" },
  { source: "server/src/money.ts", output: "server/src/money.js" },
  { source: "server/src/ledger.ts", output: "server/src/ledger.js" },
];

for (const { source: sourceRelative, output: outputRelative } of files) {
  const sourcePath = path.join(root, sourceRelative);
  const outputPath = path.join(root, outputRelative);
  const source = fs.readFileSync(sourcePath, "utf8");
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      esModuleInterop: true,
      sourceMap: false,
    },
    fileName: sourceRelative,
  });
  const output = result.outputText
    .replaceAll('.ts"', '.js"')
    .replaceAll(".ts'", ".js'");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, output);
}

console.log(`Vercel API packaging complete: ${files.length} modules prepared.`);

