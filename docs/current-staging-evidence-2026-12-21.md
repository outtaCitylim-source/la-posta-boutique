# La Posta current staging evidence

This dated pointer prevents old snapshots from being mistaken for current status. The live authority is [docs/launch-readiness.md](launch-readiness.md).

- Current branch head: [16b449da](https://github.com/outtaCitylim-source/la-posta-boutique/commit/16b449da3b570fb6d28f1c09d527e5ea93b06bce).
- Current source CI: [run 50852369166](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369166) — **52/52 API tests passed**.
- Current staging smoke: [run 50852369153](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369153) — Postgres/schema/durable-store ready, 11 products, 81 units.
- Current Android release APK: [artifact 17459418731](https://github.com/outtaCitylim-source/la-posta-boutique/actions/artifacts/17459418731), SHA-256 \`d47349f2426cb4b49a37dabcd506b6c6e39f02919144d655065d5c68f7be9d2e\`.
- Android hosted emulator: [job 156957278585](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50852369243/job/156957278585) is **pending**. No current hosted UI pass or evidence artifact is claimed.
- Prior hosted Android diagnostic [run 50832827400](https://github.com/outtaCitylim-source/la-posta-boutique/actions/runs/50832827400) is historical failure evidence.
- Decision: **NO-GO** for public launch and Dana pilot until physical devices, guarded staging writes/photos, Dana approval, payment approval, and release approval pass.
- Production, live cards, Apple App Store submission, and Google Play submission remain untouched.
