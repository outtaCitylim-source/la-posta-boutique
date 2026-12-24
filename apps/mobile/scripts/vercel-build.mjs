// Vercel web build for the Expo mobile project.
// The secondary Vercel project is rooted at apps/mobile and calls this file.
// It exports the same staging-configured app for browser review; it does not
// submit a native build or touch production data.
import { spawnSync } from "node:child_process";

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(command, ["expo", "export", "--platform", "web"], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  throw result.error;
}
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log("La Posta Expo web export complete.");
