# La Posta — Manus Brief (Dec 6, 2026; updated Dec 7)
Copy-paste this whole brief to Manus. Do not start a public launch, live Stripe, or production writes from it.

## 0. GitHub — LIVE
Repo: **outtaCitylim-source/la-posta-boutique** — https://github.com/outtaCitylim-source/la-posta-boutique — PRIVATE.
Latest commit `3dbfb1c` — "Health db probe: match belt by name (pg returns BIGINT ids as strings)". Pull this repo first; do not start from a fresh scaffold.

## 1. Your role
You are the reviewer / architect, not the implementer. Codex implements and deploys; Strider (Muse) owns the Muse app/staging spaces and the Dana pilot. You review what they build against your Dec 1, 2026 review and keep the must-fix list. When you find a problem, name the file, the line-level issue, and the fix — do not rewrite the whole app yourself.

## 2. What this is
One actual app for Dana Bird's La Posta Boutique, Post, TX. La Posta is client #1 of a reusable POS core (Stripe per client); the core is the long-term direction, but per your Dec 1 review: **build the core, launch La Posta narrow and dependable first**. Do not let anyone build the multi-client layer now.

## 3. Your Dec 1 review — the verdict that still governs
- Build their own POS core (not Square/Clover) as the staple for future client apps; Stripe handles card processing per client.
- Launch La Posta narrow and dependable first; the '80% done' claim was corrected (~60–70% of code transfers; client 2 saves ~30–40%).
- Fees do not justify the core (Stripe/Square both ~$275 per $10,000 — workflow fit is the reason).
- Five layers (kernel / adapters / modules / tenant config / skin); AI intake a switchable module; versioned config with tax rate copied onto each order; no offline card acceptance at launch.
- **Client-2 gate (must all pass before selling to anyone else):** isolation tests, one month of real transactions, tested export/restore, written recovery + exit answers.

## 4. Current state (Dec 7, 2026, verified)
- Tests all green: API `npm test` 23 pass / 0 fail, typecheck clean; server `bun test` 8 pass / 0 fail (use bun — `node --test` fails on `bun:` imports, wrong runner, not a code failure); Expo `tsc` clean, `expo export --platform ios` ok; `expo prebuild --platform android --clean` ok (no token needed).
- Staging Shop (`la-posta-staging` v5) matches the uploaded HTML design section by section; brand fonts bundled locally (Pinyon Script, Great Vibes, Anton, Archivo).
- Catalog: 11 products / 81 units. ONLY priced: Turquoise Belt $98.90. Stripe/Square/Clover: not_connected. Production `la-posta-app` v11 untouched.
- Android: real native project at `apps/mobile/android/` (applicationId `com.laposta.boutique`). The old `la-posta-android.zip` is a WebView wrapper — NOT the real POS, ignore it. See `docs/android-studio.md`.
- Costs: app fee $1,000; Apple $99/yr + Google Play $25 = $124; total $1,124 to start. **Stores in Dillon's name** (changed Dec 6). Bundle `com.laposta.boutique` is a placeholder — confirm before submission.
- **Final-branch staging is verified:** deployment [https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/9ZVwgeoNCrXaEguCujboP8j2s2vk](https://vercel.com/outtacitylim-sources-projects/la-posta-boutique-staging/9ZVwgeoNCrXaEguCujboP8j2s2vk) is READY, canonical health is schema-ready, and [smoke run 97](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/47980771081) passed.
- **Postgres is live in staging:** Neon `la-posta-neon` is linked to the staging project. The in-runtime bootstrap applied the embedded canonical schema and seed; the health probe verified Postgres with 11 products, 81 units, and a 9890-cent belt.
- **Staging FRESH Dec 7** (reset/reseed verified): 11/81, belt back to 9 at $98.90 only priced, 0 sales / 0 holds / 0 signups, 2 test customers, staff unclaimed, cards not_connected, P0 evidence back to not_run.
- **EAS Android development build exists but is outdated:** rebuild from the current `codex/staging-native-final` branch after the canonical staging URL change. iOS still needs Apple signing and a development build. No store submission is authorized.

## 5. Must-fix list — review these, in order
1. Live Postgres adapter (`api/_lib/db.ts`) is written against `db/schema.sql` but has NEVER run against a real database — **now VERIFIED LIVE Dec 7:** Neon `la-posta-neon` exists, the in-runtime bootstrap applied the schema + seed, and `/api/v1/health` on the canonical domain reads `db: {schemaReady: true, products: 11, units: 81, beltPriceCents: 9890}`. Review the bootstrap and the probe; this item is cleared pending your review.
2. **NEW — pg returns BIGINT ids as strings:** `api/_lib/db.ts` casts id columns `as number` without converting, so numeric id comparisons fail at runtime (the health probe first returned `beltPriceCents: null` because `find(p => p.id === 8)` missed the string `"8"`; fixed by matching the belt by name). Audit every id comparison in `db.ts`/`router.ts` and fix the conversion at the adapter boundary (parse or configure `pg` types). This adapter had never run against a real DB before Dec 7 — treat this as live, not theoretical.
3. **DOMAIN CORRECTION — DONE Dec 7:** `https://la-posta-boutique-staging-outtacitylim-sources-projects.vercel.app` does NOT serve `main` — it serves Codex's branch deployment `acfcff7` (`codex/staging-native-final`). The canonical domain is `https://la-posta-boutique-staging.vercel.app` (serves `main`, verified). `EXPO_PUBLIC_API_BASE_URL` in `eas.json` (development + preview) now points at the canonical domain, and a fresh EAS Android dev build was run against it — do NOT switch it back to the old alias.
4. Faire list route assumed `GET /faire-orders` — confirm against `docs/api-contract.yaml` (no path in the contract).
5. Sessions are in-memory even in Postgres mode — flag the fix (or accept as staging-only with a written note).
6. `apps/mobile/app.json` + `eas.json` still say the bundle ID note is a placeholder and the old "requires Apple Developer account owned by Dana" — update to Dillon's name after he confirms the bundle ID.
7. Client-2 gate is NOT open: no isolation tests, no month of real transactions, no tested export/restore, no written recovery/exit answers. Keep it closed.
8. No live Stripe, no public launch, no production writes until Dana's pilot passes + Stripe test matrix passes. PINs: Dana/staff set their own; builders never see/store one. No secrets in code/chat/files.

## 6. Collaboration rules — Codex + Manus + Strider, together
- GitHub `codex/staging-native-final` carries the native/staging work; `main` is the deployment base.
- Codex implements + deploys. Manus reviews + keeps this must-fix list. Strider owns the Muse spaces + Dana pilot.
- Each review ends with: what you checked, must-fix items (file + issue + fix), what is cleared, remaining blockers.

## 7. What to tell Strider (Muse) instead
"I already started the consolidation in La Posta Staging — finish it there, verify the customer shop + register + Books still work, then promote to La Posta App after Dana's pilot passes."


## 0.6 UPDATE Dec 10, 2026 — review this current staging-native state (supersedes older “current state” sections)
- Implementation code head: `be62296f392b06c0440dbf5c03b4f4e1e91f3b11`; current handoff/docs branch head: `a77fb714fa664e96c7db22e56e6f804292dcf8d6` on `codex/staging-native-final`.
- CI [run 48436016612](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016612) is green: 36 API tests pass, including canonical-schema equality, empty-database bootstrap/seed, concurrent bootstrap tolerance, durable Postgres session persistence/revocation, BIGINT ID handling, and the existing route matrix. Expo config/typecheck and native TypeScript validation also pass.
- Staging smoke [run 48436016647](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/48436016647) is green. The runtime packages the generated schema copy and the API health path reports durable-store/schema state truthfully.
- Review focus is now live staging verification and device/pilot evidence, not the old “adapter never run” or “sessions are in-memory” findings: staging already has Postgres/invariants/backup-restore evidence, while physical device evidence and Dana’s operating-data/pilot sign-off remain open.
- Keep the client-2 gate closed. Keep cards disabled until Dana separately authorizes a Stripe test-mode matrix. No production writes or store submission.
