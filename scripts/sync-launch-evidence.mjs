import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'docs', 'launch-evidence.json');
const targetDocs = [
  'docs/launch-readiness.md',
  'README.md',
  'docs/ios-development-handoff.md',
  'docs/physical-device-pilot-test-protocol.md',
  'docs/xtool-gpt-handoff.md',
  'docs/release-checklist.md',
  'docs/device-test-checklist.md',
  'apps/mobile/README.md',
  'docs/internal-pilot-readiness.md',
  'docs/release-evidence-index.md',
  'docs/native-build-pack.md',
  'docs/staging-native-build-runbook.md',
];
const startMarker = '<!-- LA_POSTA_CURRENT_EVIDENCE_START -->';
const endMarker = '<!-- LA_POSTA_CURRENT_EVIDENCE_END -->';

const argv = process.argv.slice(2);
const apply = argv.includes('--apply');
const overrides = {};
for (let index = 0; index < argv.length; index += 1) {
  const arg = argv[index];
  if (!arg.startsWith('--') || arg === '--apply' || arg === '--check') continue;
  const key = arg.slice(2).replace(/-([a-z])/g, function (_, letter) { return letter.toUpperCase(); });
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error('Missing value for ' + arg);
  overrides[key] = value;
  index += 1;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}
function validate(value) {
  const required = [
    'snapshotDate', 'branch', 'branchHead', 'runtimeSource',
    'ciRun', 'prCiRun', 'smokeRun', 'testCount',
    'deploymentUrl', 'deploymentId', 'protectedCiRun', 'protectedSmokeRun',
  ];
  for (const key of required) {
    if (value[key] === undefined || value[key] === null || value[key] === '') {
      throw new Error('Evidence manifest is missing ' + key);
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.snapshotDate)) throw new Error('snapshotDate must be YYYY-MM-DD');
  for (const pair of [['branchHead', value.branchHead], ['runtimeSource', value.runtimeSource]]) {
    if (!/^[0-9a-f]{40}$/i.test(pair[1])) throw new Error(pair[0] + ' must be a full 40-character commit SHA');
  }
  for (const key of ['ciRun', 'prCiRun', 'smokeRun', 'protectedCiRun', 'protectedSmokeRun']) {
    if (!/^\d+$/.test(String(value[key]))) throw new Error(key + ' must be a numeric Actions run ID');
  }
  const testCount = Number(value.testCount);
  if (!Number.isInteger(testCount) || testCount < 1) throw new Error('testCount must be a positive integer');
  const url = new URL(value.deploymentUrl);
  if (url.protocol !== 'https:') throw new Error('deploymentUrl must be HTTPS');
  if (!/^dpl_[A-Za-z0-9]+$/.test(value.deploymentId)) throw new Error('deploymentId must be a Vercel deployment ID');
  if (value.branch === 'main') throw new Error('Evidence sync refuses to target main');
  return Object.assign({}, value, { testCount });
}
function runUrl(id) {
  return 'https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/' + id;
}
function commitUrl(sha) {
  return 'https://github.com/outtaCitylim-source/la-posta-boutique/commit/' + sha;
}
function vercelUrl(id) {
  return 'https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/' + id.replace(/^dpl_/, '');
}
function render(value) {
  const pair = value.testCount + '/' + value.testCount;
  const tick = String.fromCharCode(96);
  return [
    startMarker, '',
    '## Generated current evidence snapshot', '',
    '- Snapshot date: ' + value.snapshotDate,
    '- Staging branch: ' + tick + value.branch + tick,
    '- Validated candidate source: [' + value.branchHead.slice(0, 8) + '](' + commitUrl(value.branchHead) + ')',
    '- Runtime source covered by the latest full validation: [' + value.runtimeSource.slice(0, 8) + '](' + commitUrl(value.runtimeSource) + ')',
    '- Latest push CI: [run ' + value.ciRun + '](' + runUrl(value.ciRun) + ')',
    '- Preceding PR CI: [run ' + value.prCiRun + '](' + runUrl(value.prCiRun) + ')',
    '- Latest staging smoke: [run ' + value.smokeRun + '](' + runUrl(value.smokeRun) + ')',
    '- Automated result: **' + pair + ' API tests passed**',
    '- Candidate preview: [' + value.deploymentUrl + '](' + value.deploymentUrl + ') · [' + value.deploymentId + '](' + vercelUrl(value.deploymentId) + ')',
    '- Protected launch-doc authority remains [CI run ' + value.protectedCiRun + '](' + runUrl(value.protectedCiRun) + ') and [staging smoke run ' + value.protectedSmokeRun + '](' + runUrl(value.protectedSmokeRun) + ').',
    '- Scope: staging only; no production writes, real payment data, or store submission.',
    '', endMarker,
  ].join('\n');
}
function replaceBlock(content, block, filePath) {
  const start = content.indexOf(startMarker);
  if (start !== content.lastIndexOf(startMarker) || content.indexOf(endMarker) !== content.lastIndexOf(endMarker) ||
      (start < 0 && content.includes(endMarker))) {
    throw new Error(filePath + ' has duplicate or unmatched evidence markers');
  }
  if (start >= 0) {
    const end = content.indexOf(endMarker, start);
    if (end < 0) throw new Error(filePath + ' has an incomplete evidence block');
    return content.slice(0, start) + block + content.slice(end + endMarker.length);
  }
  const heading = content.match(/^# .+$/m);
  if (!heading || heading.index === undefined) throw new Error(filePath + ' has no Markdown H1');
  const insertAt = heading.index + heading[0].length;
  return content.slice(0, insertAt) + '\n\n' + block + content.slice(insertAt);
}

// branchHead is the validated candidate/source SHA. Documentation-only commits that record the snapshot are intentionally not self-referenced.
const current = validate(readJson(manifestPath));
const merged = validate(Object.assign({}, current, overrides));
const block = render(merged);
const changed = new Map();
for (const relativePath of targetDocs) {
  const absolutePath = path.join(root, relativePath);
  if (!fs.existsSync(absolutePath)) throw new Error('Missing evidence target ' + relativePath);
  const content = fs.readFileSync(absolutePath, 'utf8');
  const expectedContent = replaceBlock(content, block, relativePath);
  if (!apply && expectedContent !== content) {
    throw new Error(relativePath + ' is stale; run with --apply and review the one-commit diff');
  }
  changed.set(relativePath, expectedContent);
}
if (apply) {
  fs.writeFileSync(manifestPath, JSON.stringify(merged, null, 2) + '\n');
  for (const [relativePath, content] of changed) fs.writeFileSync(path.join(root, relativePath), content);
  console.log('LAUNCH_EVIDENCE_APPLIED: ' + targetDocs.length + ' docs + manifest; commit once after review.');
} else {
  console.log('LAUNCH_EVIDENCE_CHECKED: ' + targetDocs.length + ' docs match ' + merged.testCount + '/' + merged.testCount + ', CI ' + merged.ciRun + ', smoke ' + merged.smokeRun);
}
