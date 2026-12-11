import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const buildPlatform = process.env.EAS_BUILD_PLATFORM ?? "";
if (buildPlatform && buildPlatform !== "android") {
  console.log(`La Posta: skipping Gradle wrapper setup for ${buildPlatform} build`);
  process.exit(0);
}

const projectRoot = process.cwd();
const wrapperJar = join(projectRoot, "android", "gradle", "wrapper", "gradle-wrapper.jar");

if (existsSync(wrapperJar)) {
  console.log("La Posta: Gradle wrapper jar already present");
  process.exit(0);
}

const probe = mkdtempSync(join(tmpdir(), "la-posta-gradle-wrapper-"));
try {
  writeFileSync(join(probe, "settings.gradle"), "rootProject.name='la-posta-wrapper-probe'\\n");
  execFileSync(
    "gradle",
    ["-p", probe, "wrapper", "--gradle-version", "8.10.2", "--distribution-type", "all"],
    { stdio: "inherit" }
  );

  const generatedJar = join(probe, "gradle", "wrapper", "gradle-wrapper.jar");
  if (!existsSync(generatedJar)) {
    throw new Error("Gradle wrapper generation completed without gradle-wrapper.jar");
  }

  mkdirSync(dirname(wrapperJar), { recursive: true });
  copyFileSync(generatedJar, wrapperJar);
  console.log("La Posta: generated android/gradle/wrapper/gradle-wrapper.jar for EAS");
} finally {
  rmSync(probe, { recursive: true, force: true });
}
