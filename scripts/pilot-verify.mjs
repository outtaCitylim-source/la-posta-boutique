#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(new URL('..', import.meta.url).pathname);
const mobile = join(root, 'apps', 'mobile');
const canonicalStagingUrl = 'https://la-posta-boutique-staging.vercel.app';
const args = new Set(process.argv.slice(2));
const readOnlyStaging = args.has('--staging-readonly');
const failures = [];

function pass(label, detail = '') {
  console.log(`PASS  ${label}${detail ? ` — ${detail}` : ''}`);
}

function fail(label, detail) {
  failures.push(`${label}: ${detail}`);
  console.error(`FAIL  ${label} — ${detail}`);
}

function run(label, command, cwd = root, extraEnv = {}) {
  const result = spawnSync(command[0], command.slice(1), {
    cwd,
    env: { ...process.env, ...extraEnv },
    encoding: 'utf8',
    stdio: 'inherit',
  });
  if (result.status === 0) pass(label);
  else fail(label, `exit code ${result.status ?? 'unknown'}`);
  return result.status === 0;
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(path, error instanceof Error ? error.message : String(error));
    return null;
  }
}

console.log('La Posta internal-pilot verification');
console.log(`Mode: ${readOnlyStaging ? 'local checks + read-only staging GET probes' : 'local checks only'}`);
console.log('Writes, migrations, payment actions, and owner-account actions are never run by this command.\n');

const rootPackage = readJson(join(root, 'package.json'));
const mobilePackage = readJson(join(mobile, 'package.json'));
const rootLock = readJson(join(root, 'package-lock.json'));
const mobileLock = readJson(join(mobile, 'package-lock.json'));

if (rootPackage?.overrides?.tar === '8.0.2') pass('Root tar override', '8.0.2');
else fail('Root tar override', 'expected overrides.tar = 8.0.2');
if (mobilePackage?.overrides?.tar === '8.0.2') pass('Mobile tar override', '8.0.2');
else fail('Mobile tar override', 'expected overrides.tar = 8.0.2');
if (rootLock?.packages?.['node_modules/tar']?.version === '8.0.2') pass('Root lockfile tar', '8.0.2');
else fail('Root lockfile tar', 'node_modules/tar is not pinned to 8.0.2');
if (mobileLock?.packages?.['node_modules/tar']?.version === '8.0.2') pass('Mobile lockfile tar', '8.0.2');
else fail('Mobile lockfile tar', 'node_modules/tar is not pinned to 8.0.2');
if (existsSync(join(root, 'package-lock.json'))) pass('Root lockfile');
else fail('Root lockfile', 'package-lock.json is missing');
if (existsSync(join(mobile, 'package-lock.json'))) pass('Mobile lockfile');
else fail('Mobile lockfile', 'package-lock.json is missing');

const workflowDirectory = join(root, '.github', 'workflows');
const workflowFiles = ['android-emulator-smoke.yml', 'android-local-development.yml', 'eas-development.yml'];
for (const name of workflowFiles) {
  const path = join(workflowDirectory, name);
  const source = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (!source) fail(`Workflow ${name}`, 'file is missing');
  else if (/eas\s+submit|--auto-submit|fastlane\s+(deliver|pilot|supply)|vercel[^\n]*(--prod|production)/i.test(source)) fail(`Workflow ${name}`, 'contains a store or production submission command');
  else pass(`Workflow ${name}`, 'no store submission or production deploy command');
}

const appConfig = readJson(join(mobile, 'app.json'));
const easConfig = readJson(join(mobile, 'eas.json'));
if (appConfig) pass('Expo app configuration');
if (easConfig) {
  const profiles = Object.entries(easConfig.build ?? {});
  const bad = profiles.filter(([, profile]) => profile?.env?.EXPO_PUBLIC_API_BASE_URL && profile.env.EXPO_PUBLIC_API_BASE_URL !== canonicalStagingUrl);
  if (bad.length) fail('EAS staging URLs', bad.map(([name, profile]) => `${name}=${profile.env.EXPO_PUBLIC_API_BASE_URL}`).join(', '));
  else pass('EAS staging URLs', canonicalStagingUrl);
}

run('Root typecheck', ['npm', 'run', 'typecheck']);
run('API tests', ['npm', 'test']);
run('Vercel packaging', ['node', 'scripts/vercel-build.mjs']);
run('Health route guard', ['node', 'scripts/verify-health-route.mjs']);
run('Payment route guard', ['node', 'scripts/verify-payment-route.mjs']);
run('Public storefront guard', ['node', 'scripts/verify-public-storefront.mjs']);
run('Staging isolation guard', ['node', 'scripts/verify-staging-isolation.mjs']);
run('Mobile typecheck', ['npm', 'run', 'typecheck'], mobile);
run('Expo config validation', ['npx', 'expo', 'config', '--json'], mobile);

if (readOnlyStaging) {
  const base = process.env.PILOT_STAGING_URL || canonicalStagingUrl;
  if (base !== canonicalStagingUrl) fail('Read-only staging URL', `refusing non-canonical host ${base}`);
  else {
    for (const path of ['/api/v1/health', '/api/v1/catalog']) {
      try {
        const response = await fetch(`${base}${path}`);
        const body = await response.text();
        if (!response.ok) fail(`GET ${path}`, `HTTP ${response.status}`);
        else if (!body.trim().startsWith('{')) fail(`GET ${path}`, 'response was not application JSON');
        else pass(`GET ${path}`, `HTTP ${response.status}`);
      } catch (error) {
        fail(`GET ${path}`, error instanceof Error ? error.message : String(error));
      }
    }
  }
}

console.log('');
if (failures.length) {
  console.error(`RESULT: NOT READY — ${failures.length} check(s) failed`);
  process.exitCode = 1;
} else {
  console.log('RESULT: SOURCE READY — complete staging, device, Dana, and sign-off gates before the internal pilot.');
}
