import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const canonicalStagingUrl = "https://la-posta-boutique-staging.vercel.app";
const canonicalStagingBranch = "codex/expo-sdk54-api36-staging-v2";
const failures = [];

function readJson(relativePath) {
  const absolutePath = path.join(root, relativePath);
  try {
    return JSON.parse(fs.readFileSync(absolutePath, "utf8"));
  } catch (error) {
    failures.push(relativePath + ": " + (error instanceof Error ? error.message : "could not read JSON"));
    return {};
  }
}

function requireThat(condition, message) {
  if (!condition) failures.push(message);
}

const eas = readJson("apps/mobile/eas.json");
const appConfig = readJson("apps/mobile/app.json");
// Re-evaluate the module for each build configuration without making requests.
const { default: resolveExpoConfig } = await import("../apps/mobile/app.config.js");
const originalEnv = process.env;
try {
  for (const [environment, override, expected] of [
    ["staging", "", canonicalStagingUrl],
    ["staging", canonicalStagingUrl, canonicalStagingUrl],
    ["staging", "https://example.invalid", canonicalStagingUrl],
    ["production", "", ""],
  ]) {
    process.env = { ...originalEnv, EXPO_PUBLIC_ENVIRONMENT: environment, EXPO_PUBLIC_API_BASE_URL: override };
    const { extra } = resolveExpoConfig({ config: {} });
    requireThat(extra.apiBaseUrl === expected, environment + " Expo API selection failed");
    const moduleUrl = new URL("../apps/mobile/src/runtimeConfig.ts", import.meta.url);
    moduleUrl.searchParams.set("case", environment + override);
    const runtime = await import(moduleUrl.href);
    requireThat(runtime.API_BASE_URL === expected, environment + " runtime API selection failed");
  }
} finally {
  process.env = originalEnv;
}

const dynamicConfigPath = path.join(root, "apps/mobile/app.config.js");
let dynamicConfig = "";
try {
  dynamicConfig = fs.readFileSync(dynamicConfigPath, "utf8");
} catch (error) {
  failures.push("apps/mobile/app.config.js: " + (error instanceof Error ? error.message : "could not read dynamic config"));
}
const expo = appConfig.expo ?? appConfig;
const development = eas.build?.development ?? {};
const simulator = eas.build?.["development-simulator"] ?? {};
const preview = eas.build?.preview ?? {};
const production = eas.build?.production ?? {};
const workflowPath = path.join(root, ".github/workflows/eas-development.yml");
let workflow = "";
try {
  workflow = fs.readFileSync(workflowPath, "utf8");
} catch (error) {
  failures.push(".github/workflows/eas-development.yml: " + (error instanceof Error ? error.message : "could not read workflow"));
}

const iosWorkflowPath = path.join(root, ".github/workflows/eas-ios-device.yml");
let iosWorkflow = "";
try {
  iosWorkflow = fs.readFileSync(iosWorkflowPath, "utf8");
} catch (error) {
  failures.push(".github/workflows/eas-ios-device.yml: " + (error instanceof Error ? error.message : "could not read iOS workflow"));
}

function requireStagingEnv(profileName, profile) {
  requireThat(
    profile.env?.EXPO_PUBLIC_API_BASE_URL === canonicalStagingUrl,
    profileName + " must pin EXPO_PUBLIC_API_BASE_URL to the canonical staging host",
  );
}

requireThat(eas.cli?.appVersionSource === "remote", "eas.json must declare cli.appVersionSource=remote");
requireStagingEnv("development", development);
requireStagingEnv("preview", preview);
requireThat(preview.env?.EXPO_PUBLIC_ENVIRONMENT === "staging", "preview must explicitly select staging");
requireThat(preview.distribution === "internal" && preview.developmentClient === false,
  "preview must be an internal standalone build");
requireThat(preview.ios?.simulator === false && preview.ios?.buildConfiguration === "Release",
  "preview must build for physical iOS devices in Release mode");
requireThat(preview.android?.buildType === "apk", "preview must produce an installable APK");
requireStagingEnv("development-simulator", simulator);

requireThat(development.developmentClient === true, "development profile must build a development client");
requireThat(development.distribution === "internal", "development profile must use internal distribution");
requireThat(development.ios?.simulator !== true, "development profile must remain a physical-device iOS profile");
requireThat(simulator.developmentClient === true, "development-simulator must build a development client");
requireThat(simulator.distribution === "internal", "development-simulator must use internal distribution");
requireThat(simulator.ios?.simulator === true, "development-simulator must explicitly target the iOS Simulator");
requireThat(production.env?.EXPO_PUBLIC_API_BASE_URL == null, "production profile must not inherit the staging API URL");

requireThat(dynamicConfig.includes("apiBaseUrl"), "app.config.js must embed the resolved API base URL");
requireThat(expo.name === "La Posta Boutique", "app.json name must remain La Posta Boutique");
requireThat(expo.ios?.bundleIdentifier === "com.laposta.boutique", "iOS bundle identifier changed unexpectedly");
requireThat(expo.android?.package === "com.laposta.boutique", "Android package changed unexpectedly");
requireThat(expo.ios?.supportsTablet === true, "iOS supportsTablet must remain enabled for iPad");
const plugins = Array.isArray(expo.plugins) ? expo.plugins : [];
const hasPlugin = (name) =>
  plugins.some((plugin) => plugin === name || (Array.isArray(plugin) && plugin[0] === name));
requireThat(hasPlugin("expo-camera"), "expo-camera must remain configured");
requireThat(hasPlugin("expo-secure-store"), "expo-secure-store must remain configured");

requireThat(/default:\s*ios/.test(workflow), "EAS workflow default platform must remain ios");
requireThat(/default:\s*development/.test(workflow), "EAS workflow default profile must remain development");
requireThat(workflow.includes("EXPO_PUBLIC_ENVIRONMENT: staging"), "EAS workflow must set EXPO_PUBLIC_ENVIRONMENT=staging");
requireThat(workflow.includes(`EXPO_PUBLIC_API_BASE_URL: https://la-posta-boutique-staging.vercel.app`), "EAS workflow must pin the canonical staging API URL");
requireThat(!workflow.includes("secrets.EXPO_PUBLIC_API_BASE_URL"), "EAS workflow must not require a redundant staging URL secret");
requireThat(workflow.includes(`ref: codex/expo-sdk54-api36-staging-v2`), "EAS workflow must check out the canonical SDK 54 staging branch");
requireThat(workflow.includes("EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}"), "EAS workflow must use the EXPO_TOKEN secret");
requireThat(workflow.includes("EXPO_PUBLIC_API_BASE_URL must be the verified staging domain"), "EAS workflow must enforce the canonical staging host");
requireThat(workflow.includes('if [ "$profile" = "development-simulator" ] && [ "$platform" != "ios" ]'), "EAS workflow must reject development-simulator for non-iOS platforms");
requireThat(workflow.includes("actions/checkout@v5"), "EAS workflow must use checkout v5");
requireThat(workflow.includes("actions/setup-node@v5"), "EAS workflow must use setup-node v5");
requireThat(!workflow.includes("eas submit"), "EAS development workflow must not submit to an app store");
requireThat(iosWorkflow.includes("workflow_dispatch:"), "iOS device workflow must remain manually dispatchable");
requireThat(iosWorkflow.includes("EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}"), "iOS device workflow must use the EXPO_TOKEN secret");
requireThat(
  iosWorkflow.split("\n").some(line => line.trim() === `EXPO_PUBLIC_API_BASE_URL: ${canonicalStagingUrl}`),
  "iOS device workflow must pin the canonical staging API URL",
);
requireThat(!iosWorkflow.includes("secrets.EXPO_PUBLIC_API_BASE_URL"), "iOS device workflow must not require a redundant staging URL secret");
requireThat(iosWorkflow.includes("EXPO_PUBLIC_ENVIRONMENT: staging"), "iOS device workflow must set EXPO_PUBLIC_ENVIRONMENT=staging");
requireThat(iosWorkflow.includes(`ref: ${canonicalStagingBranch}`), "iOS device workflow must check out the canonical SDK 54 staging branch");
requireThat(iosWorkflow.includes(`echo "- Branch: ${canonicalStagingBranch}"`), "iOS device workflow summary must report the canonical SDK 54 staging branch");
requireThat(/--platform\s+ios/.test(iosWorkflow), "iOS device workflow must request the iOS platform");
requireThat(/--profile\s+development/.test(iosWorkflow), "iOS device workflow must request the physical-device development profile");
requireThat(iosWorkflow.includes("--no-wait"), "iOS device workflow must submit asynchronously and poll the exact build ID");
requireThat(iosWorkflow.includes("build:view"), "iOS device workflow must poll the exact EAS build");
requireThat(iosWorkflow.includes("build:download"), "iOS device workflow must download the finished internal artifact");
requireThat(iosWorkflow.includes("actions/upload-artifact@v5"), "iOS device workflow must upload sanitized staging evidence");
requireThat(!iosWorkflow.includes("eas submit"), "iOS device workflow must not submit to an app store");


if (failures.length > 0) {
  console.error(JSON.stringify({ ok: false, failures }, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  canonicalStagingUrl,
  physicalIosProfile: "development",
  simulatorIosProfile: "development-simulator",
  bundleIdentifier: expo.ios.bundleIdentifier,
  androidPackage: expo.android.package,
  appVersionSource: eas.cli.appVersionSource,
  storeSubmission: false,
}, null, 2));
