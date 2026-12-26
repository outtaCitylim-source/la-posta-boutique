import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const canonicalStagingUrl = "https://la-posta-boutique-staging.vercel.app";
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
const runtimeConfigPath = path.join(root, "apps/mobile/src/runtimeConfig.ts");
let runtimeConfig = "";
try {
  runtimeConfig = fs.readFileSync(runtimeConfigPath, "utf8");
} catch (error) {
  failures.push("apps/mobile/src/runtimeConfig.ts: " + (error instanceof Error ? error.message : "could not read runtime config"));
}
requireThat(
  runtimeConfig.includes(canonicalStagingUrl),
  "runtimeConfig.ts must contain the canonical staging API URL",
);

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

const androidRunbookPath = path.join(root, "docs/android-eas-development-runbook.md");
let androidRunbook = "";
try {
  androidRunbook = fs.readFileSync(androidRunbookPath, "utf8");
} catch (error) {
  failures.push("docs/android-eas-development-runbook.md: " + (error instanceof Error ? error.message : "could not read Android runbook"));
}

const iosRunbookPath = path.join(root, "docs/ios-eas-device-runbook.md");
let iosRunbook = "";
try {
  iosRunbook = fs.readFileSync(iosRunbookPath, "utf8");
} catch (error) {
  failures.push("docs/ios-eas-device-runbook.md: " + (error instanceof Error ? error.message : "could not read iOS runbook"));
}
const mobilePackage = readJson("apps/mobile/package.json");
const iosMacPreflightPath = path.join(root, "apps/mobile/scripts/verify-ios-mac.mjs");
let iosMacPreflight = "";
try {
  iosMacPreflight = fs.readFileSync(iosMacPreflightPath, "utf8");
} catch (error) {
  failures.push("apps/mobile/scripts/verify-ios-mac.mjs: " + (error instanceof Error ? error.message : "could not read iOS Mac preflight"));
}

const androidDeviceWorkflowPath = path.join(root, ".github/workflows/eas-android-development.yml");
let androidDeviceWorkflow = "";
try {
  androidDeviceWorkflow = fs.readFileSync(androidDeviceWorkflowPath, "utf8");
} catch (error) {
  failures.push(".github/workflows/eas-android-development.yml: " + (error instanceof Error ? error.message : "could not read Android device workflow"));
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
requireThat(workflow.includes("EXPO_PUBLIC_API_BASE_URL must be the verified staging domain"), "EAS workflow must enforce the canonical staging host");
requireThat(workflow.includes('if [ "$profile" = "development-simulator" ] && [ "$platform" != "ios" ]'), "EAS workflow must reject development-simulator for non-iOS platforms");
requireThat(workflow.includes("actions/checkout@v5"), "EAS workflow must use checkout v5");
requireThat(workflow.includes("actions/setup-node@v5"), "EAS workflow must use setup-node v5");
requireThat(!workflow.includes("eas submit"), "EAS development workflow must not submit to an app store");
requireThat(iosWorkflow.includes("workflow_dispatch:"), "iOS device workflow must remain manually dispatchable");
requireThat(iosWorkflow.includes("EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}"), "iOS device workflow must use the EXPO_TOKEN secret");
requireThat(iosWorkflow.includes("EXPO_PUBLIC_API_BASE_URL: ${{ secrets.EXPO_PUBLIC_API_BASE_URL }}"), "iOS device workflow must use the staging API secret");
requireThat(iosWorkflow.includes("EXPO_PUBLIC_ENVIRONMENT: staging"), "iOS device workflow must set EXPO_PUBLIC_ENVIRONMENT=staging");
requireThat(iosWorkflow.includes("GITHUB_REF_NAME"), "iOS device workflow must record the selected branch");
requireThat(iosWorkflow.includes("ref: ${{ github.ref_name }}"), "iOS device workflow must build the selected staging branch");
requireThat(iosWorkflow.includes("schemaReady"), "iOS device workflow must verify staging schema readiness");
requireThat(iosWorkflow.includes("durableStoreReady"), "iOS device workflow must verify durable staging storage");
requireThat(/--platform\s+ios/.test(iosWorkflow), "iOS device workflow must request the iOS platform");
requireThat(/--profile\s+development/.test(iosWorkflow), "iOS device workflow must request the physical-device development profile");
requireThat(iosWorkflow.includes("--no-wait"), "iOS device workflow must submit asynchronously and poll the exact build ID");
requireThat(iosWorkflow.includes("build:view"), "iOS device workflow must poll the exact EAS build");
requireThat(iosWorkflow.includes("build:download"), "iOS device workflow must download the finished internal artifact");
requireThat(iosWorkflow.includes("actions/upload-artifact@v5"), "iOS device workflow must upload sanitized staging evidence");
requireThat(!iosWorkflow.includes("eas submit"), "iOS device workflow must not submit to an app store");

requireThat(
  mobilePackage.scripts?.["verify:ios:mac"] === "node scripts/verify-ios-mac.mjs",
  "apps/mobile/package.json must expose the Mac iOS preflight command",
);
requireThat(iosMacPreflight.includes("process.platform !== \"darwin\""), "Mac iOS preflight must refuse non-macOS hosts");
requireThat(iosMacPreflight.includes("Node.js 22.x"), "Mac iOS preflight must enforce Node.js 22.x");
requireThat(iosMacPreflight.includes("CocoaPods"), "Mac iOS preflight must check CocoaPods");
requireThat(iosMacPreflight.includes("EXPO_PUBLIC_ENVIRONMENT"), "Mac iOS preflight must check the staging environment");
requireThat(iosMacPreflight.includes("LaPostaBoutique.xcworkspace"), "Mac iOS preflight must identify the generated Xcode workspace");
requireThat(iosRunbook.includes("npm run verify:ios:mac"), "iOS runbook must use the Mac iOS preflight command");

requireThat(androidDeviceWorkflow.includes("workflow_dispatch:"), "Android device workflow must remain manually dispatchable");
requireThat(androidDeviceWorkflow.includes("EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}"), "Android device workflow must use the EXPO_TOKEN secret");
requireThat(androidDeviceWorkflow.includes("EXPO_PUBLIC_API_BASE_URL: ${{ secrets.EXPO_PUBLIC_API_BASE_URL }}"), "Android device workflow must use the staging API secret");
requireThat(androidDeviceWorkflow.includes("EXPO_PUBLIC_ENVIRONMENT: staging"), "Android device workflow must set EXPO_PUBLIC_ENVIRONMENT=staging");
requireThat(androidDeviceWorkflow.includes("ref: ${{ github.ref_name }}"), "Android device workflow must build the selected staging branch");
requireThat(androidDeviceWorkflow.includes("schemaReady"), "Android device workflow must verify staging schema readiness");
requireThat(androidDeviceWorkflow.includes("durableStoreReady"), "Android device workflow must verify durable staging storage");
requireThat(/--platform\s+android/.test(androidDeviceWorkflow), "Android device workflow must request the Android platform");
requireThat(/--profile\s+development/.test(androidDeviceWorkflow), "Android device workflow must request the development profile");
requireThat(androidDeviceWorkflow.includes("build:view"), "Android device workflow must poll the exact EAS build");
requireThat(androidDeviceWorkflow.includes("actions/upload-artifact@v5"), "Android device workflow must upload sanitized staging evidence");
requireThat(!androidDeviceWorkflow.includes("eas submit"), "Android device workflow must not submit to an app store");


const workflowRegistrationWarning = "workflow file exists on the repository's default branch";
requireThat(androidRunbook.includes(workflowRegistrationWarning), "Android runbook must explain default-branch workflow registration");
requireThat(iosRunbook.includes(workflowRegistrationWarning), "iOS runbook must explain default-branch workflow registration");
requireThat(androidRunbook.includes("draft PR #27"), "Android runbook must identify the current draft PR state");
requireThat(iosRunbook.includes("draft PR #27"), "iOS runbook must identify the current draft PR state");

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
