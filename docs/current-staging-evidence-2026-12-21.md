# La Posta current staging evidence

This dated pointer prevents old snapshots from being mistaken for current status. The live authority is [docs/launch-readiness.md](launch-readiness.md).

- Current branch head: [aadc691c](https://github.com/outtaCitylim-source/la-posta-boutique/commit/aadc691c99fd5bdb33cfd4a9b68d4ad7b47f171d).
- Current source CI: [run 50845488471](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488471) — **52/52 API tests passed**.
- Current staging smoke: [run 50845488497](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488497) — Postgres/schema/durable-store ready, 11 products, 81 units.
- Current Android release APK: [artifact 17455604906](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17455604906), SHA-256 \`a43c167666b3df361252c87f4d9abd793c9c39557ffbc52ce6ec7d7ff66fefa2\`.
- Android hosted emulator: [job 156932960503](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50845488495/job/156932960503) is **pending**. No current hosted UI pass or evidence artifact is claimed.
- Prior hosted Android diagnostic [run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400) is historical failure evidence.
- Decision: **NO-GO** for public launch and Dana pilot until physical devices, guarded staging writes/photos, Dana approval, payment approval, and release approval pass.
- Production, live cards, Apple App Store submission, and Google Play submission remain untouched.
