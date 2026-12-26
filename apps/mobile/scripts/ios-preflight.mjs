import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const canonicalApi = "https://la-posta-boutique-staging.vercel.app";
const failures = [];
const notes = [];

function run(command, args) {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    const message = error instanceof Error ? error.message.split("\n")[0] : "command failed";
    failures.push(`${command} ${args.join(" ")}: ${message}`);
    return "";
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : "could not read JSON"}`);
    return {};
  }
}

if (process.platform !== "darwin") {
  failures.push("This preflight must run on macOS; it does not run the native iOS toolchain on Linux or Windows.");
}

if (!existsSync("package.json") || !existsSync("package-lock.json")) {
  failures.push("Run this command from apps/mobile after npm ci.");
}

const nodeVersion = process.version;
const nodeMajor = Number(nodeVersion.slice(1).split(".")[0]);
if (!Number.isInteger(nodeMajor) || nodeMajor < 22) {
  failures.push(`Node.js 22 or newer is required; found ${nodeVersion || "unknown"}.`);
}

const xcodeSelect = run("xcode-select", ["-p"]);
const xcodeVersion = run("xcodebuild", ["-version"]);
const podVersion = run("pod", ["--version"]);

if (xcodeSelect && !xcodeSelect.endsWith("/Contents/Developer")) {
  failures.push(`xcode-select points to ${xcodeSelect}; select /Applications/Xcode.app/Contents/Developer before building.`);
}

const apiUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? "").trim();
const environment = (process.env.EXPO_PUBLIC_ENVIRONMENT ?? "").trim();
if (apiUrl !== canonicalApi) {
  failures.push(`EXPO_PUBLIC_API_BASE_URL must be exactly ${canonicalApi}.`);
}
if (environment !== "staging") {
  failures.push("EXPO_PUBLIC_ENVIRONMENT must be exactly staging.");
}

const appConfig = readJson("app.json");
const expo = appConfig.expo ?? appConfig;
if (expo.name !== "La Posta Boutique") {
  failures.push("app.json must identify the app as La Posta Boutique.");
}
if (expo.ios?.bundleIdentifier !== "com.laposta.boutique") {
  failures.push("app.json must keep the staging bundle identifier com.laposta.boutique.");
}
if (expo.ios?.supportsTablet !== true) {
  failures.push("app.json must keep iPad support enabled.");
}

const workspacePath = join("ios", "LaPostaBoutique.xcworkspace");
const workspaceExists = existsSync(workspacePath);
if (process.argv.includes("--require-workspace") && !workspaceExists) {
  failures.push(`${workspacePath} is missing; run npx expo prebuild --platform ios --no-install and pod install first.`);
} else if (!workspaceExists) {
  notes.push(`${workspacePath} is not generated yet; that is expected before prebuild.`);
}

if (failures.length > 0) {
  console.error(JSON.stringify({
    ok: false,
    failures,
    notes,
    nodeVersion,
    xcodeSelect: xcodeSelect || null,
    xcodeVersion: xcodeVersion || null,
    podVersion: podVersion || null,
    workspace: workspaceExists,
  }, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  platform: process.platform,
  environment,
  apiBaseUrl: apiUrl,
  nodeVersion,
  xcodeSelect,
  xcodeVersion,
  podVersion,
  workspace: workspaceExists,
  notes,
}, null, 2));
