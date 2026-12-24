# Dependency security note — PR #5 integration

## Tar mitigation

The root API/Vercel toolchain and the Expo mobile toolchain both receive the same narrow npm override:

```json
"overrides": {
  "tar": "8.0.2"
}
```

`tar@8.0.2` is the first release outside the audit advisories reported for this integration (`<=8.0.1`). It is transitive: root `@vercel/node → @vercel/nft → @mapbox/node-pre-gyp → tar`, and mobile `expo → @expo/cli → tar`/`cacache → tar`. It is not exposed as an application runtime API. The override is committed in both package manifests and both lockfiles, so CI uses `npm ci` rather than resolving a different transitive version.

## Verification

- Root `npm ci --ignore-scripts --no-audit --no-fund`: passed.
- Mobile `npm ci --ignore-scripts --no-audit --no-fund`: passed.
- Root `npm ls tar --all`: resolved `tar@8.0.2 overridden`.
- Mobile `npm ls tar --all`: resolved Expo CLI and cacache tar paths to `tar@8.0.2`.
- Root typecheck, 37 API tests, and `scripts/vercel-build.mjs`: passed.
- Mobile TypeScript, Expo config, and web/Android/iOS JavaScript bundle exports: passed.
- Post-override audit: root 0 critical / 4 high / 7 moderate; mobile 0 critical / 3 high / 41 moderate. `tar` is no longer an audit finding in either tree.

The remaining findings are unrelated transitive Expo/React Native/Metro build-chain advisories. Do not run `npm audit fix --force`: the audit proposes major Expo/React Native modernization that requires a separate compatibility project. Native Android release compilation was not possible in this sandbox because `ANDROID_HOME`/`ANDROID_SDK_ROOT`, `adb`, the Gradle wrapper JAR, and an executable Gradle wrapper are absent.
