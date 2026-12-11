import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const canonicalStagingUrl = "https://la-posta-boutique-staging.vercel.app";
const workflowDirectory = path.join(root, ".github", "workflows");

const workflowFiles = fs
  .readdirSync(workflowDirectory)
  .filter((name) => name.endsWith(".yml") || name.endsWith(".yaml"))
  .sort()
  .map((name) => path.join(workflowDirectory, name));
const configFiles = [
  path.join(root, "apps", "mobile", "eas.json"),
  path.join(root, "apps", "mobile", "app.json"),
];
const files = [...workflowFiles, ...configFiles];
const failures = [];

const forbiddenCommands = [
  { label: "EAS store submission", pattern: /\beas\s+submit\b/i },
  { label: "automatic EAS submission", pattern: /--auto-submit\b/i },
  { label: "Fastlane store upload", pattern: /\bfastlane\s+(deliver|pilot|upload_to_app_store|supply)\b/i },
  { label: "Gradle publishing", pattern: /(?:\.\/)?gradlew?\b[^\n]*(?:publish|bundleRelease[^\n]*play|play[^\n]*publish)/i },
  { label: "Vercel production deploy", pattern: /\bvercel\b[^\n]*(?:--prod|production)/i },
];

const vercelAppUrlPattern = /https:\/\/[A-Za-z0-9.-]+\.vercel\.app[^\s"'`)]*/g;

for (const file of files) {
  const relative = path.relative(root, file);
  const source = fs.readFileSync(file, "utf8");

  if (file === configFiles[0] || file === configFiles[1]) {
    try {
      const config = JSON.parse(source);
      if (file === configFiles[0]) {
        for (const [profileName, profile] of Object.entries(config.build ?? {})) {
          const apiUrl = profile?.env?.EXPO_PUBLIC_API_BASE_URL;
          if (typeof apiUrl === "string" && apiUrl !== canonicalStagingUrl) {
            failures.push(`${relative}: ${profileName} points EXPO_PUBLIC_API_BASE_URL at ${apiUrl}`);
          }
          if (profile && typeof profile === "object" && ("autoSubmit" in profile || "submit" in profile)) {
            failures.push(`${relative}: ${profileName} contains an automatic submission setting`);
          }
        }
      }
      if (file === configFiles[1] && config.updates?.url) {
        failures.push(`${relative}: update URL is not permitted in the staging build guard`);
      }
    } catch (error) {
      failures.push(`${relative}: invalid JSON (${error.message})`);
    }
  }

  if (file === configFiles[0] || file === configFiles[1]) continue;

  for (const rule of forbiddenCommands) {
    if (rule.pattern.test(source)) failures.push(`${relative}: ${rule.label}`);
  }

  for (const url of source.match(vercelAppUrlPattern) ?? []) {
    const normalized = url.replace(/[.,;:]+$/, "");
    if (normalized !== canonicalStagingUrl) {
      failures.push(`${relative}: non-canonical Vercel URL ${normalized}`);
    }
  }
}

if (failures.length > 0) {
  console.error("STAGING_ISOLATION_FAIL");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  canonicalStagingUrl,
  checkedFiles: files.map((file) => path.relative(root, file)),
  forbiddenMatches: [],
}, null, 2));
