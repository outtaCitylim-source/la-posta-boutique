# La Posta — First Expo Build Attempt Log (Dec 3, 2026)

**Nothing was submitted to either app store. No store account was created or used.**

## Done and verified
1. **Staging API contract built:** `docs/api-contract.yaml` — OpenAPI 3.1, 28 paths mapped 1:1 from la-posta-app v11 actions; YAML validated by parser (28 paths). Auth, idempotency (clientRef), payment states, ledger, consent rules included.
2. **Dependencies installed:** `bun install` in `apps/mobile` — 811 packages (npm install failed on an OS permission quirk during bin-linking; bun succeeded).
3. **Expo config validated:** `expo config` resolves (SDK 52, slug la-posta-boutique, plugins router/secure-store/camera).
4. **Missing assets fixed:** `assets/icon.png` + `assets/splash.png` were absent (prebuild ENOENT) — generated clearly-marked placeholder "LP" blush icons (1024×1024). **Replace with Dana's real logo before any store build.**
5. **Native projects generated:** `expo prebuild` succeeded for **Android** (`android/` with gradlew, debug.keystore) and **iOS** (`ios/` with LaPostaBoutique.xcodeproj + Podfile).
6. **tsconfig added** (was missing): extends expo/tsconfig.base, strict — `tsc --noEmit` passes (exit 0, no errors).
7. **Device-test checklist produced:** `docs/device-test-checklist.md` (§§1–8; zero boxes checked — no device test has run).

## Build attempts — exact blockers
- `eas build --profile development --platform android` → **"An Expo user account is required to proceed. Either log in with eas login or set the EXPO_TOKEN environment variable…"** (EAS CLI fetched via npx; no login exists on this machine.)
- `eas build --profile development --platform ios` → same Expo-account blocker; beyond that, iOS also requires Dana's Apple Developer account ($99/yr) for signing.
- Local Android compile: **no Java, no Android SDK** on this Linux VM → Gradle cannot run. Local iOS compile: impossible on Linux (needs macOS/Xcode).

## Exact next commands (once unblocked)
1. Dillon or Dana creates an Expo account (free) → `npx eas login` (or EXPO_TOKEN via Secure Vault — never in chat/files).
2. `npx eas build --profile development --platform android` → installable dev APK for device tests (no Play account needed for internal builds).
3. Dana creates Apple Developer ($99/yr) + Google Play Console ($25) → `npx eas build --profile development --platform ios` → TestFlight/internal testing.
4. Run `docs/device-test-checklist.md` §§1–5 + 7 on Dana's iPhone + one Android. **No `eas submit` until pilot + Stripe gates + Dana's recorded approval.**

## Evidence level
Contract + config + prebuild: verified in sandbox. Compiled dev builds: **not produced** (blocked above). Device tests: **not run**. Store submission: **none, by instruction**.


## Corrected Expo Android retry

A fresh Expo-managed Android retry is being launched after the earlier EAS build used a revision missing the Android splash vector resource. This entry is staging-only and does not authorize store submission.


## Corrected Expo Android EAS retries

The first non-blocking fallback run ended with `EAS_BUILD_UNKNOWN_GRADLE_ERROR` on an older revision that referenced a missing Android splash vector. The current branch has the vector fix and a verified local Gradle APK. Corrected staging-only EAS retries are running under workflow runs 48415827301, 48415956368, and 48415971987. The workflow has been returned to manual-only; no store submission is present.
