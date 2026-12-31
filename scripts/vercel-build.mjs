// Vercel-only packaging step.
// Vercel's Node function runtime executes emitted JavaScript. The repository
// stays TypeScript-first for local tests; this script emits the internal
// runtime graph before Vercel collects the TypeScript route entrypoints.
// Route sources remain intact so Vercel can typecheck them.
import fs from "node:fs";
import path from "node:path";
import * as ts from "typescript";

const root = process.cwd();
fs.copyFileSync(path.join(root, "apps/mobile/assets/western.jpg"), path.join(root, "public/western.jpg"));

// Ship the same licensed font files as Expo, without third-party browser requests.
const fontDir = path.join(root, "public/fonts");
fs.mkdirSync(fontDir, { recursive: true });
for (const [family, packageName, weight] of [
  ["Anton", "anton", "400Regular"],
  ["Archivo", "archivo", "400Regular"],
  ["Archivo", "archivo", "700Bold"],
  ["GreatVibes", "great-vibes", "400Regular"],
  ["PinyonScript", "pinyon-script", "400Regular"],
]) {
  const source = path.join(root, "node_modules/@expo-google-fonts", packageName);
  const output = family + (weight === "700Bold" ? "Bold" : "");
  fs.copyFileSync(path.join(source, weight, family + "_" + weight + ".ttf"), path.join(fontDir, output + ".ttf"));
  fs.copyFileSync(path.join(source, "LICENSE_FONT"), path.join(fontDir, family + "-LICENSE.txt"));
}

// Older staging attempts generated JavaScript route duplicates. Remove only
// those ephemeral route artifacts so Vercel selects the typechecked TypeScript
// entrypoints; never remove the tracked .ts sources.
for (const staleRoute of ["api/v1/[...route].js", "api/v1/health.js"]) {
  fs.rmSync(path.join(root, staleRoute), { force: true });
}
const files = [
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

console.log(`Vercel API packaging complete: ${files.length} internal modules prepared.`);
