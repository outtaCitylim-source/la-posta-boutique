// Vercel-only packaging step.
// Vercel's Node function runtime executes emitted JavaScript. The repository
// stays TypeScript-first for local tests; this script emits a small, explicit
// runtime graph into api/ before Vercel collects the functions.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const files = [
  ["api/v1/[...route].ts", "api/v1/[...route].js"],
  ["api/v1/health.ts", "api/v1/health.js"],
  ["api/_lib/router.ts", "api/_lib/router.js"],
  ["api/_lib/db.ts", "api/_lib/db.js"],
  ["api/_lib/store.ts", "api/_lib/store.js"],
  ["api/_lib/seed.ts", "api/_lib/seed.js"],
  ["server/src/money.ts", "server/src/money.js"],
  ["server/src/ledger.ts", "server/src/ledger.js"],
];

for (const [sourceRelative, outputRelative] of files) {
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
    .replaceAll(".ts\"", ".js\"")
    .replaceAll(".ts'", ".js'");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, output);
}

// Prevent Vercel from treating the TypeScript sources as duplicate routes.
// This only changes the ephemeral build workspace, never the Git checkout.
for (const sourceRelative of ["api/v1/[...route].ts", "api/v1/health.ts"]) {
  fs.rmSync(path.join(root, sourceRelative), { force: true });
}

console.log(`Vercel API packaging complete: ${files.length} emitted modules.`);
