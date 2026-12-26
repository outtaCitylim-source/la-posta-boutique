#!/usr/bin/env node
// Verify the local Mac prerequisites for a La Posta staging iOS build.
// This checks tools and staging-only config; it never signs, submits, or
// contacts Apple on the user's behalf.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const expectedApi = "https://la-posta-boutique-staging.vercel.app";
const failures = [];
const warnings = [];

function command(name, args = []) {
  const result = spawnSync(name, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (result.error) return { ok: false, output: "", error: result.error.message };
  const output = String(result.stdout || result.stderr || "").trim();
  return { ok: result.status === 0, output, error: result.status === 0 ? "" : output };
}

function readEnvFile(file) {
  if (!existsSync(file)) return {};
  const values = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    values[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return values;
}

function pass(label, detail) {
  console.log(`PASS  ${label}: ${detail}`);
}

function fail(label, detail) {
  failures.push(`${label}: ${detail}`);
  console.error(`FAIL  ${label}: ${detail}`);
}

function warn(label, detail) {
  warnings.push(`${label}: ${detail}`);
  console.warn(`WARN  ${label}: ${detail}`);
}

console.log("La Posta iOS Mac preflight — staging only");
console.log(`Platform: ${process.platform} ${process.arch}`);

if (process.platform !== "darwin") {
  fail("macOS", "Run this command on the Mac that will build and sign the iOS app.");
}

const node = command(process.execPath, ["--version"]);
const nodeMatch = node.output.match(/^v(\d+)/);
if (!node.ok || !nodeMatch) {
  fail("Node.js", node.error || "Could not read the Node.js version.");
} else if (Number(nodeMatch[1]) !== 22) {
  fail("Node.js", `Found ${node.output}; install/use Node.js 22.x for this build path.`);
} else {
  pass("Node.js", node.output);
}

const git = command("git", ["--version"]);
git.ok ? pass("Git", git.output) : fail("Git", git.error || "git is not available.");

const xcode = command("xcodebuild", ["-version"]);
xcode.ok ? pass("Xcode", xcode.output.split(/\r?\n/)[0]) : fail("Xcode", xcode.error || "Open Xcode once and complete first-run setup.");

const selected = command("xcode-select", ["-p"]);
if (!selected.ok) {
  fail("Xcode selection", selected.error || "xcode-select is unavailable.");
} else if (selected.output.includes("/CommandLineTools")) {
  fail("Xcode selection", `${selected.output} points to Command Line Tools; select /Applications/Xcode.app/Contents/Developer.`);
} else {
  pass("Xcode selection", selected.output);
}

const pods = command("pod", ["--version"]);
pods.ok ? pass("CocoaPods", pods.output) : fail("CocoaPods", pods.error || "Install CocoaPods before running pod install.");

const simctl = command("xcrun", ["--find", "simctl"]);
simctl.ok ? pass("Simulator tooling", simctl.output) : fail("Simulator tooling", simctl.error || "Install an iOS Simulator runtime in Xcode Settings > Platforms.");

if (simctl.ok) {
  const devices = command("xcrun", ["simctl", "list", "devices", "available"]);
  if (devices.ok && /iPhone|iPad/.test(devices.output)) {
    pass("Available simulator", "At least one iPhone/iPad simulator is installed.");
  } else {
    warn("Available simulator", "No available iPhone/iPad simulator was detected; install a runtime in Xcode Settings > Platforms.");
  }
}

const envPath = join(process.cwd(), ".env.local");
const fileEnv = readEnvFile(envPath);
const env = { ...fileEnv, ...process.env };
if (fileEnv.EXPO_PUBLIC_API_BASE_URL !== expectedApi) {
  fail("Staging API", `${envPath} must set EXPO_PUBLIC_API_BASE_URL=${expectedApi}.`);
} else {
  pass("Staging API", expectedApi);
}
if (fileEnv.EXPO_PUBLIC_ENVIRONMENT !== "staging") {
  fail("Environment", `${envPath} must set EXPO_PUBLIC_ENVIRONMENT=staging.`);
} else {
  pass("Environment", "staging");
}

const forbidden = Object.keys(fileEnv).filter((key) => /TOKEN|SECRET|PASSWORD|PIN|DATABASE_URL|PRIVATE_KEY/i.test(key));
if (forbidden.length) {
  fail("Local secret hygiene", `Remove secret-like keys from .env.local: ${forbidden.join(", ")}.`);
} else {
  pass("Local secret hygiene", "No token, PIN, password, database URL, or private-key variable found in .env.local.");
}

if (existsSync(join(process.cwd(), "package-lock.json"))) {
  pass("Dependency lockfile", "apps/mobile/package-lock.json is present.");
} else {
  fail("Dependency lockfile", "Run npm ci from apps/mobile with the committed lockfile.");
}

const workspace = join(process.cwd(), "ios", "LaPostaBoutique.xcworkspace");
if (existsSync(workspace)) {
  pass("iOS workspace", "LaPostaBoutique.xcworkspace exists; open this workspace, not the xcodeproj.");
} else {
  warn("iOS workspace", "Not generated yet; run npx expo prebuild --platform ios --no-install, then cd ios && pod install.");
}

if (warnings.length) console.log(`Warnings: ${warnings.length}`);
if (failures.length) {
  console.error(`Preflight failed with ${failures.length} issue(s).`);
  process.exitCode = 1;
} else {
  console.log("Preflight passed. Next: npx expo prebuild --platform ios --no-install, cd ios, pod install, then open LaPostaBoutique.xcworkspace.");
}
