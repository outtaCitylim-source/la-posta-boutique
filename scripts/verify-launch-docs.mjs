import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");

const authorityPath = "docs/launch-readiness.md";
const authority = read(authorityPath);
const evidence = JSON.parse(read("docs/launch-evidence.json"));
if (!Number.isInteger(Number(evidence.testCount)) || Number(evidence.testCount) < 1) {
  throw new Error("docs/launch-evidence.json has no valid test count");
}
const testCount = Number(evidence.testCount);
const currentPair = `${testCount}/${testCount}`;
const runUrl = (id) => `https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/${id}`;
const ci = { id: String(evidence.ciRun), url: runUrl(evidence.ciRun) };
const smoke = { id: String(evidence.smokeRun), url: runUrl(evidence.smokeRun) };
if (!authority.includes(currentPair)) throw new Error("launch-readiness.md has no authoritative API test count");

for (const path of [
  "docs/release-checklist.md",
  "docs/device-test-checklist.md",
  "apps/mobile/README.md",
  "docs/internal-pilot-readiness.md",
  "docs/release-evidence-index.md",
  "docs/native-build-pack.md",
  "docs/staging-native-build-runbook.md",
]) {
  const content = read(path);
  if (!content.includes(ci.url)) throw new Error(`${path} is missing current CI link ${ci.id}`);
  if (!content.includes(smoke.url)) throw new Error(`${path} is missing current staging smoke link ${smoke.id}`);
  if (!content.includes(currentPair)) throw new Error(`${path} is missing current test count ${currentPair}`);
}

const activeCountDocs = [
  "api/README.md",
  "docs/internal-pilot-launch-packet.md",
  "docs/internal-pilot-remaining-requirements.md",
];
for (const path of activeCountDocs) {
  if (!read(path).includes(currentPair)) {
    throw new Error(`${path} is missing current test count ${currentPair}`);
  }
}

for (const stale of [
  "49476637851",
  "49476637876",
  "48710867855",
  "16485726227",
]) {
  for (const path of [
    "README.md",
    "docs/release-checklist.md",
    "docs/device-test-checklist.md",
    "apps/mobile/README.md",
  ]) {
    if (read(path).includes(stale)) throw new Error(`${path} contains stale current-status reference ${stale}`);
  }
}

const alignedWorkflowPaths = [
  ".github/workflows/android-emulator-smoke.yml",
  ".github/workflows/android-local-development.yml",
  ".github/workflows/eas-android-nonblocking.yml",
  ".github/workflows/eas-android-retry.yml",
  ".github/workflows/eas-development.yml",
  ".github/workflows/eas-ios-device.yml",
  ".github/workflows/staging-backup-restore.yml",
  ".github/workflows/staging-db-verify.yml",
  ".github/workflows/staging-photo-evidence.yml",
  ".github/workflows/staging-smoke.yml",
  ".github/workflows/staging-write-evidence.yml",
  ".github/workflows/web-visual-evidence.yml",
];
for (const path of alignedWorkflowPaths) {
  const content = read(path);
  for (const staleBranch of [
    "codex/staging-native-final",
    "codex/staging-native-build-prep",
    "codex/staging-native-rebased",
  ]) {
    if (content.includes(staleBranch)) {
      throw new Error(`${path} still points at retired ${staleBranch}`);
    }
  }
}

const serializedStagingWorkflows = [
  ".github/workflows/staging-backup-restore.yml",
  ".github/workflows/staging-db-verify.yml",
  ".github/workflows/staging-photo-evidence.yml",
  ".github/workflows/staging-receiving-evidence.yml",
  ".github/workflows/staging-write-evidence.yml",
];
for (const path of serializedStagingWorkflows) {
  const content = read(path);
  if (!content.includes("group: la-posta-staging-database-operations")) {
    throw new Error(`${path} is missing the shared staging database operations lock`);
  }
  if (!content.includes("cancel-in-progress: false")) {
    throw new Error(`${path} must not cancel an active staging operation`);
  }
}

const currentStatusStaleMarkers = [
  "d6f24ab8",
  "51930549359",
  "51930544493",
  "LIVE CHECK PENDING",
  "candidate is not deployed to Vercel",
];
for (const stale of currentStatusStaleMarkers) {
  if (authority.includes(stale)) {
    throw new Error(`launch-readiness.md contains stale current-status marker ${stale}`);
  }
}
const currentStatusDocs = [
  "README.md",
  "apps/mobile/README.md",
  "docs/launch-readiness.md",
  "docs/release-evidence-index.md",
  "docs/device-test-checklist.md",
  "docs/internal-pilot-readiness.md",
  "docs/native-build-pack.md",
  "docs/release-checklist.md",
  "docs/staging-native-build-runbook.md",
];
const retiredCurrentMarkers = [
  "d6f24ab8",
  "85c0086a",
  "11790c96",
  "51930549359",
  "51930544493",
  "51930767676",
  "51930764154",
  "LIVE CHECK PENDING",
  "candidate is not deployed to Vercel",
];
for (const path of currentStatusDocs) {
  const content = read(path);
  for (const marker of retiredCurrentMarkers) {
    if (content.includes(marker)) {
      throw new Error(path + " contains retired current-status marker " + marker);
    }
  }
}

const migrationMatch = authority.match(/staging database verification run (\d+)/);
const backupMatch = authority.match(/(?:backup\/restore evidence is|Historical backup\/restore proof is retained at) \[run (\d+)\][^\n]*artifact (\d+)/);
if (!migrationMatch) throw new Error("launch-readiness.md is missing current migration evidence");
if (!backupMatch) throw new Error("launch-readiness.md is missing backup/restore evidence or historical proof");

console.log(`LAUNCH_DOCS_PASSED: authoritative=${testCount}/${testCount}, ci=${ci.id}, smoke=${smoke.id}, migration=${migrationMatch[1]}, backupEvidence=${backupMatch[1]}, artifact=${backupMatch[2]}`);
