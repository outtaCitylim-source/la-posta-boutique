#!/usr/bin/env node
// Synchronize the 8 satellite launch docs from docs/launch-readiness.md in one pass.
// Usage:
//   node scripts/sync-launch-docs.mjs          # write updates in place
//   node scripts/sync-launch-docs.mjs --check  # exit 1 if any satellite doc drifts
import fs from "node:fs";
import path from "node:path";

const checkOnly = process.argv.includes("--check");
const rootDirArgIndex = process.argv.indexOf("--root");
const rootDir = rootDirArgIndex >= 0 ? path.resolve(process.argv[rootDirArgIndex + 1]) : process.cwd();

const authorityPath = path.join(rootDir, "docs/launch-readiness.md");
const authority = fs.readFileSync(authorityPath, "utf8");

const countMatch = authority.match(/\*\*(\d+) API tests passed, 0 failed\*\*/);
if (!countMatch) throw new Error("launch-readiness.md has no authoritative API test count");
const testCount = Number(countMatch[1]);
const currentPair = `${testCount}/${testCount}`;

function parseLink(label) {
  const match = authority.match(new RegExp("\\[" + label + " (\\d+)\\]\\(([^)]+)\\)"));
  if (!match) throw new Error(`launch-readiness.md has no current ${label} link`);
  return { id: match[1], url: match[2] };
}

const ci = parseLink("CI run");
const smoke = parseLink("Staging smoke run");

const migrationMatch = authority.match(/staging database verification run (\d+)/);
const backupMatch = authority.match(/backup\/restore evidence is \[run (\d+)\][^\n]*artifact (\d+)/);
if (!migrationMatch) throw new Error("launch-readiness.md is missing current migration evidence");
if (!backupMatch) throw new Error("launch-readiness.md is missing current backup/restore evidence");

const migrationId = migrationMatch[1];
const backupId = backupMatch[1];
const backupArtifactId = backupMatch[2];

const runUrlBase = "https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/";
const artifactUrlBase = "https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/";

const satelliteDocs = [
  "README.md",
  "docs/release-checklist.md",
  "docs/device-test-checklist.md",
  "apps/mobile/README.md",
  "docs/internal-pilot-readiness.md",
  "docs/release-evidence-index.md",
  "docs/native-build-pack.md",
  "docs/staging-native-build-runbook.md",
];

function syncContent(relPath, input) {
  let out = input;

  // Update markdown links for CI and staging smoke runs.
  out = out.replace(
    /(\[(?:[^\]]*\s)?CI run )(\d+)(\]\()([^)]+)(\))/g,
    (_, pre, _oldId, mid, _oldUrl, post) => `${pre}${ci.id}${mid}${ci.url}${post}`
  );
  out = out.replace(
    /(\[(?:[^\]]*\s)?[Ss]taging smoke run )(\d+)(\]\()([^)]+)(\))/g,
    (_, pre, _oldId, mid, _oldUrl, post) => `${pre}${smoke.id}${mid}${smoke.url}${post}`
  );

  // Update plain-text current evidence references (e.g., release-evidence-index.md summary).
  out = out.replace(
    /(current CI )(\d+)(, staging smoke )(\d+)/g,
    (_, a, _oldCi, b, _oldSmoke) => `${a}${ci.id}${b}${smoke.id}`
  );

  // Update test-count pairs (e.g. "52/52 API tests" or "authoritative count is 52/52").
  out = out.replace(/(\b)\d+\/\d+( API tests\b)/g, `$1${currentPair}$2`);
  out = out.replace(/(authoritative count is )\d+\/\d+(\b)/g, `$1${currentPair}$2`);

  // Update migration and backup/restore evidence lines in docs that carry them.
  const lines = out.split("\n").map((line) => {
    if (/(?:\|\s*Inventory migration\s*\||^-\s*Migration:)/i.test(line)) {
      return line.replace(
        /(\[[Rr]un )(\d+)(\]\()https:\/\/github\.com\/outtaCitylim-source\/la-posta-boutique\/actions\/runs\/\d+(\))/g,
        `$1${migrationId}$3${runUrlBase}${migrationId}$4`
      );
    }
    if (/(?:\|\s*Backup(?:\/| and )restore\s*\||^-\s*Backup\/restore:)/i.test(line)) {
      return line
        .replace(
          /(\[[Rr]un )(\d+)(\]\()https:\/\/github\.com\/outtaCitylim-source\/la-posta-boutique\/actions\/runs\/\d+(\))/g,
          `$1${backupId}$3${runUrlBase}${backupId}$4`
        )
        .replace(
          /(\[artifact )(\d+)(\]\()https:\/\/github\.com\/outtaCitylim-source\/la-posta-boutique\/actions\/artifacts\/\d+(\))/g,
          `$1${backupArtifactId}$3${artifactUrlBase}${backupArtifactId}$4`
        );
    }
    return line;
  });
  out = lines.join("\n");

  // Validate post-conditions match verify-launch-docs.mjs requirements.
  if (!out.includes(ci.url)) {
    throw new Error(`${relPath}: no CI link matched to sync (${ci.id})`);
  }
  if (!out.includes(smoke.url)) {
    throw new Error(`${relPath}: no staging smoke link matched to sync (${smoke.id})`);
  }
  if (!out.includes(currentPair)) {
    throw new Error(`${relPath}: no test count matched to sync (${currentPair})`);
  }

  return out;
}

// Compute all updates before writing so failures never leave partial changes.
const pending = [];
for (const relPath of satelliteDocs) {
  const absPath = path.join(rootDir, relPath);
  const original = fs.readFileSync(absPath, "utf8");
  const updated = syncContent(relPath, original);
  if (updated !== original) {
    pending.push({ relPath, absPath, updated });
  }
}

if (checkOnly) {
  if (pending.length) {
    console.error("LAUNCH_DOCS_OUT_OF_SYNC:");
    for (const item of pending) console.error(`- ${item.relPath}`);
    process.exit(1);
  }
  console.log(`LAUNCH_DOCS_IN_SYNC: ${satelliteDocs.length} satellite docs match ${currentPair}, ci=${ci.id}, smoke=${smoke.id}, migration=${migrationId}, backup=${backupId}, artifact=${backupArtifactId}`);
  process.exit(0);
}

for (const item of pending) {
  fs.writeFileSync(item.absPath, item.updated, "utf8");
}

console.log(
  `LAUNCH_DOCS_SYNCED: updated=${pending.length}/${satelliteDocs.length}, authoritative=${currentPair}, ci=${ci.id}, smoke=${smoke.id}, migration=${migrationId}, backup=${backupId}, artifact=${backupArtifactId}`
);
