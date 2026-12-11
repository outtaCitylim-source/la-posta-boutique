import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const expected = 'https://la-posta-boutique-staging-flcxhx46j.vercel.app';
const apiDeployment = 'dpl_EDnU54bEVxsZ2kB6wYHEp7qvrW6e';
const { build: { pilot } } = JSON.parse(await readFile(new URL('../eas.json', import.meta.url)));
const origin = pilot.env.EXPO_PUBLIC_API_BASE_URL;
assert.equal(origin, expected, 'Pilot must use the reviewed API deployment.');
assert.equal(pilot.distribution, 'internal');
assert.equal(pilot.ios.simulator, false);
assert.equal(pilot.android.buildType, 'apk');
assert.ok(!pilot.developmentClient, 'Pilot must run from its bundled code, not Metro.');

async function get(path, status) {
  const response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, status, path);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i, path);
  return response.json();
}

const health = await get('/api/v1/health', 200);
assert.equal(health.service, 'la-posta-staging-api');
assert.equal(health.configuredStoreMode, 'postgres');
assert.equal(health.db?.schemaReady, true);
await get('/api/v1/payments/connections', 401);
console.log(JSON.stringify({ origin, apiDeployment, mobileCommit: process.env.GITHUB_SHA ?? null }));
