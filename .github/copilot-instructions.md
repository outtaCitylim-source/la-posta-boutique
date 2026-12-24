# La Posta repository instructions

## Scope and safety

- Treat `codex/staging-native-rebased` as the canonical working branch for this repository. The original `codex/staging-native-final` branch remains untouched as a historical baseline.
- Work is staging-only. Never write to production, use real customer data, use real payment credentials, expose secrets, or submit to Apple App Store Connect or Google Play.
- Use synthetic staging accounts and test data. Cards/payment integrations remain disabled unless an explicitly approved test workflow says otherwise.
- Never place tokens, PINs, passwords, database URLs, private keys, certificates, UDIDs, or payment data in source, chat, screenshots, logs, or artifacts.
- Do not invent URLs, account IDs, test results, device evidence, or approval. If evidence does not exist, say OPEN or NOT AVAILABLE.
- Dana approval is required for business data, pilot operating rules, real photos, production settings, payment activation, and release approval. Do not infer it from code changes.

## Source of truth

- Read `docs/launch-readiness.md` first. It is the authority for the current launch decision and automated test count.
- Read `docs/visual-parity-spec.md` before changing UI. The public HTML storefront and its tokens are the canonical visual reference; the Muse share page is an inspiration/reference, not proof of pixel-perfect parity.
- Read `docs/device-test-checklist.md`, `docs/physical-device-handoff-2026-12-20.md`, and `docs/release-checklist.md` before changing build or release work.
- Keep README files, launch docs, evidence indexes, and checklists consistent with the actual latest run/artifact. Mark superseded artifacts as historical instead of calling them current.

## Product and UI

- La Posta is an Apple-first boutique business system: make iPhone and especially iPad layouts polished for register/catalog work, while keeping Android feature-complete and usable.
- Preserve the storefront visual language: hot pink, blush, warm off-white, deep ink, rounded cards, pill actions, italic wordmark, readable contrast, and generous touch targets.
- Reuse the canonical HTML structure and real brand/content assets when available. Do not use fake product claims or stock imagery as if it were Dana's content.
- Keep staging labels and the staging API host visible in development builds so a tester cannot mistake staging for production.
- Preserve accessibility: readable contrast, large touch targets, keyboard/focus support on web, VoiceOver/TalkBack-friendly labels, and sensible iPad/Android responsive behavior.

## Development and verification

- Run mobile validation from the repository, never from `/Users/user` or another directory without the project package:
  `cd apps/mobile && npm ci && npm run validate`.
- Use the repository workflows for native packaging. The current Android path is the quota-independent local Gradle workflow; do not retry Android EAS while the Expo Free-plan quota is exhausted.
- For physical iPhone/iPad evidence use EAS `platform ios` with profile `development`, not `development-simulator`. Never submit a build to a store.
- For every code change, run the smallest relevant tests plus the full documented source gate when practical. Report exact commands, pass/fail counts, commit SHA, workflow URL, artifact URL, and remaining gates.
- A typecheck, simulator build, hosted emulator compile, or design preview is not physical-device evidence. Use the physical-device record template for every real device/browser surface.
- If schema, migration, seed, inventory, or persistence changes, rerun staging migration and backup/restore evidence before calling the pilot ready.
- Do not run guarded staging write/photo workflows without explicit confirmation and synthetic credentials; never write production.

## Change discipline

- Prefer small, reviewable commits. Do not rewrite history or delete user work.
- Investigate the existing implementation before adding a parallel subsystem. Preserve API contracts, permission guards, audit logging, idempotency, offline cash/check behavior, receipts, closeout, and inventory synchronization.
- When something fails, capture the first meaningful error, fix the root cause, rerun the failed check, and update the relevant documentation. Do not hide a failure by changing the test or claiming success.
