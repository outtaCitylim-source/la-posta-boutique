import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const hook = join(scriptsDir, "eas-build-pre-install.mjs");

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "la-posta-hook-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = join(root, "bin");
  const temp = join(root, "temp");
  const project = join(root, "project");
  for (const dir of [bin, temp, project]) mkdirSync(dir);
  return { root, bin, temp, project, jar: join(project, "android/gradle/wrapper/gradle-wrapper.jar") };
}

function runHook(f, platform) {
  return spawnSync(process.execPath, [hook], {
    cwd: f.project,
    env: { ...process.env, PATH: f.bin, TMPDIR: f.temp, EAS_BUILD_PLATFORM: platform },
    encoding: "utf8",
  });
}

test("iOS skips Android wrapper setup without Gradle", (t) => {
  const f = fixture(t);
  const result = runHook(f, "ios");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /skipping Gradle wrapper setup for ios/);
  assert.equal(existsSync(f.jar), false);
  assert.deepEqual(readdirSync(f.temp), []);
});

test("Android preserves an existing wrapper without Gradle", (t) => {
  const f = fixture(t);
  mkdirSync(dirname(f.jar), { recursive: true });
  writeFileSync(f.jar, "existing wrapper");
  const result = runHook(f, "android");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(f.jar, "utf8"), "existing wrapper");
  assert.deepEqual(readdirSync(f.temp), []);
});

test("Android generates a missing wrapper and cleans the probe", (t) => {
  const f = fixture(t);
  writeFileSync(join(f.bin, "gradle"), `#!${process.execPath}
const fs = require("node:fs");
const path = require("node:path");
const args = process.argv.slice(2);
const probe = args[1];
fs.writeFileSync(${JSON.stringify(join(f.root, "gradle-call.json"))}, JSON.stringify({
  args,
  settings: fs.readFileSync(path.join(probe, "settings.gradle"), "utf8")
}));
const wrapperDir = path.join(probe, "gradle", "wrapper");
fs.mkdirSync(wrapperDir, { recursive: true });
fs.writeFileSync(path.join(wrapperDir, "gradle-wrapper.jar"), "generated wrapper");
`, { mode: 0o755 });
  const result = runHook(f, "android");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(f.jar, "utf8"), "generated wrapper");
  const call = JSON.parse(readFileSync(join(f.root, "gradle-call.json"), "utf8"));
  assert.equal(call.args[0], "-p");
  assert.deepEqual(call.args.slice(2), ["wrapper", "--gradle-version", "8.10.2", "--distribution-type", "all"]);
  assert.equal(call.settings, "rootProject.name='la-posta-wrapper-probe'\n");
  assert.deepEqual(readdirSync(f.temp), []);
});

test("Android reports wrapper generation failure and cleans the probe", (t) => {
  const f = fixture(t);
  const result = runHook(f, "android");
  assert.notEqual(result.status, 0);
  assert.equal(existsSync(f.jar), false);
  assert.deepEqual(readdirSync(f.temp), []);
});
