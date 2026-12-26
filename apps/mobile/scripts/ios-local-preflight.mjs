import fs from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";

const STAGING_API = "https://la-posta-boutique-staging.vercel.app";
const configOnly = process.argv.includes("--config-only");

const fail = (message) => {
  console.error(`IOS_PREFLIGHT_FAILED: ${message}`);
  process.exit(1);
};

const apiBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL || (configOnly ? STAGING_API : "");
const environment =
  process.env.EXPO_PUBLIC_ENVIRONMENT || (configOnly ? "staging" : "");

if (apiBaseUrl !== STAGING_API) {
  fail(`EXPO_PUBLIC_API_BASE_URL must be ${STAGING_API}; refusing a non-staging build.`);
}
if (environment !== "staging") {
  fail("EXPO_PUBLIC_ENVIRONMENT must be staging; refusing an unlabeled build.");
}

const packageJson = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
if (packageJson.name !== "la-posta-mobile") {
  fail("the mobile package name does not match la-posta-mobile.");
}

if (configOnly) {
  console.log("IOS_PREFLIGHT_CONFIG_PASSED: canonical staging target and package identity verified.");
  process.exit(0);
}

if (process.platform !== "darwin") {
  fail("local iOS development builds require macOS with Xcode.");
}

const commands = [
  ["xcode-select", ["-p"]],
  ["xcodebuild", ["-version"]],
  ["pod", ["--version"]],
];

for (const [command, args] of commands) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.error || result.status !== 0) {
    const detail = result.error?.message || result.stderr?.trim() || `exit ${result.status}`;
    fail(`${command} is not ready: ${detail}`);
  }
  const output = (result.stdout || "").trim().split("\n")[0] || "available";
  console.log(`IOS_PREFLIGHT_${command.toUpperCase().replace(/-/g, "_")}: ${output}`);
}

console.log("IOS_PREFLIGHT_PASSED: macOS, Xcode, CocoaPods, package identity, and staging target are ready.");
console.log("Next: npx expo prebuild --platform ios, npx pod-install ios, then npx expo run:ios --device.");
console.log("Store submission is intentionally not part of this command.");
