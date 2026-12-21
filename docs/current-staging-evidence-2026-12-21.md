# La Posta current staging evidence

This dated pointer prevents old snapshots from being mistaken for current status. The live authority is [docs/launch-readiness.md](launch-readiness.md).

- Current branch head: [5af07bd9](https://github.com/outtaCitylim-source/la-posta-boutique/commit/5af07bd9efc0d535202c7ff46dfd7aaf1c62413d).
- Current source CI: [run 50837900335](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900335) — **52/52 API tests passed**.
- Current staging smoke: [run 50837900338](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900338) — Postgres/schema/durable-store ready, 11 products, 81 units.
- Current Android release APK: [artifact 17452729378](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17452729378), SHA-256 \`aa2703dbed8d31180378721a2c746c41e0f99a1451a612bdb76c391d850a857c\`.
- Android hosted emulator: [job 156906335900](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50837900349/job/156906335900) is **pending**. No current hosted UI pass or evidence artifact is claimed.
- Prior hosted Android diagnostic [run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400) is historical failure evidence.
- Decision: **NO-GO** for public launch and Dana pilot until physical devices, guarded staging writes/photos, Dana approval, payment approval, and release approval pass.
- Production, live cards, Apple App Store submission, and Google Play submission remain untouched.
