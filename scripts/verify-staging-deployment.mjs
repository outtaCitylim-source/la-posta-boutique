const CANONICAL_BASE_URL = "https://la-posta-boutique-staging.vercel.app";
const baseUrl = process.env.STAGING_API_BASE_URL;
const expectedCommit = process.env.STAGING_EXPECTED_COMMIT?.trim().toLowerCase();

function fail(message) {
  throw new Error(message);
}

if (baseUrl !== CANONICAL_BASE_URL) {
  fail("Refusing deployment verification: STAGING_API_BASE_URL must equal https://la-posta-boutique-staging.vercel.app.");
}
if (!/^[0-9a-f]{40}$/.test(expectedCommit || "")) {
  fail("STAGING_EXPECTED_COMMIT must be a 40-character Git commit SHA.");
}

const response = await fetch(new URL("/api/v1/health", baseUrl), {
  signal: AbortSignal.timeout(15000),
  headers: { accept: "application/json" },
});
const raw = await response.text();

let body;
try {
  body = raw ? JSON.parse(raw) : {};
} catch {
  body = {};
}

const deployment = body.deployment || {};
const db = body.db || {};
const actualCommit = typeof deployment.commitSha === "string"
  ? deployment.commitSha.trim().toLowerCase()
  : null;

const checks = {
  http200: response.status === 200,
  ok: body.ok === true,
  service: body.service === "la-posta-staging-api",
  postgres: body.configuredStoreMode === "postgres",
  schemaReady: body.schemaReady === true && db.schemaReady === true,
  durableStoreReady: body.durableStoreReady === true,
  deployedCommitMatches: actualCommit === expectedCommit,
};

const failed = Object.entries(checks)
  .filter(([, passed]) => !passed)
  .map(([name]) => name);

const evidence = {
  environment: "staging",
  baseUrl: CANONICAL_BASE_URL,
  checkedAt: new Date().toISOString(),
  expectedCommit,
  actualCommit,
  actualRef: typeof deployment.commitRef === "string" ? deployment.commitRef : null,
  vercelEnvironment: typeof deployment.environment === "string" ? deployment.environment : null,
  configuredStoreMode: body.configuredStoreMode ?? null,
  schemaReady: body.schemaReady === true && db.schemaReady === true,
  durableStoreReady: body.durableStoreReady === true,
  checks,
  passed: failed.length === 0,
  secretsPrinted: false,
  writesAttempted: false,
  productionTargeted: false,
};

if (failed.length) {
  console.error("Staging deployment identity verification failed:", failed.join(", "));
  console.log(JSON.stringify(evidence, null, 2));
  process.exit(1);
}

console.log(JSON.stringify(evidence, null, 2));
