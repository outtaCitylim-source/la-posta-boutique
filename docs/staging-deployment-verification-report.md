# Staging deployment verification report — inventory receiving

**Project:** La Posta Boutique inventory receiving
**Branch:** `integration/pr5-main`
**Commits under test:** `30158bc` — *feat: make inventory receiving first-class and retry-safe*; `995ca02` — *fix: expose inventory receiving route on vercel*
**Environment:** staging only
**Report date:** 20 December 2026
**Prepared for:** Dillon Richards (owner), Dana's team, project lead

---

## 1. Summary

The engineering work is finished and pushed. Inventory receiving is no longer bolted onto the generic adjustment path: `receiving` and `recount` are first-class movement kinds, the schema carries a nullable `idempotency_key`, and `POST /inventory/receive` is retry-safe against the same `clientRef`. The API contract, the store layer, the route, the tests and the mobile receiving workflow all landed in one commit.

The canonical staging deployment is reachable: read-only `GET /api/v1/health` and `GET /api/v1/catalog` probes returned application JSON, reported the Postgres store ready, and showed the expected 11 products, 81 units and $98.90 belt price. The nested receiving route is now also covered by a dedicated Vercel entrypoint: an unauthenticated `POST /api/v1/inventory/receive` returned application JSON `401 UNAUTHENTICATED`, not platform plaintext `404 NOT_FOUND`. What has not happened yet is the write-gate work that turns route coverage into a proven receiving workflow: the receiving migration objects have not been independently verified, no authenticated receiving request has been sent, and no one has held the phone in their hand and received a case of product.

That distinction drives the entire recommendation in this report.

| Area | State |
| --- | --- |
| Source code and migration script | Complete, pushed at `30158bc`; route coverage fix pushed at `995ca02` |
| Automated test suite | 48 tests across 11 suites, 48 passing, 0 failing, 0 cancelled, 0 skipped |
| Static checks | `npm run typecheck` passes; `node --check scripts/migrate-inventory-receiving.mjs` passes |
| Repository readiness script | `npm run pilot:verify` returns `SOURCE READY` after root and mobile `npm ci` |
| Staging read-only probes | **Pass** — health and catalog returned application JSON |
| Staging database migration objects | **Not independently verified** |
| Staging deployment | **READY** — canonical staging host responds |
| Deployed receiving route coverage | **Pass** — no-credential POST returned JSON `401 UNAUTHENTICATED` |
| Authenticated receiving write | **Not executed** |
| Duplicate-replay evidence | **Not captured** |
| Physical Android and iPhone testing | **Not executed** |
| Owner and project-lead sign-off | **Not obtained** |

**Recommendation: `CONDITIONAL-GO FOR INTERNAL PILOT`.** Every condition below must be satisfied, with evidence, before a single pilot transaction is run. No production writes, no live payment activation, no App Store or Google Play submission, and no public launch are authorized by this report.

### Current deployment status

The prior EAS development-build failure was isolated to the pre-install hook: the hook attempted Android Gradle-wrapper setup during an iOS build and EAS reported `UNKNOWN_ERROR` in the Pre-install hook phase. The hook is now guarded by `EAS_BUILD_PLATFORM` and skips Android setup for iOS. Local verification passes after installing the mobile lockfile dependencies: mobile TypeScript, Expo config validation, root tests, root typecheck, Vercel packaging and all staging-isolation guards pass. A new staging-only EAS run is still required to convert that source fix into hosted build evidence. The Vercel route-coverage blocker is resolved by `995ca02` and verified on deployment `dpl_CoxtXtBjVfiZ2kCvkgkD9UXEQtVS`.

---

## 2. What was built

### 2.1 Schema changes

Four statements, executed as one transaction:

```sql
ALTER TABLE inventory_movements
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

ALTER TABLE inventory_movements
  DROP CONSTRAINT IF EXISTS inventory_movements_kind_check;

ALTER TABLE inventory_movements
  ADD CONSTRAINT inventory_movements_kind_check
  CHECK (kind IN (
    'opening', 'sale', 'return', 'receiving', 'adjustment',
    'damage', 'correction', 'recount', 'hold', 'hold_release'
  ));

CREATE UNIQUE INDEX IF NOT EXISTS inventory_movements_business_idempotency_key_idx
  ON inventory_movements (business_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;
```

Three things matter here. The change is additive, so existing movement rows survive untouched. The `kind` check is widened rather than replaced with a permissive free-text column, so `receiving` and `recount` are constrained values. The partial unique index is what makes retry safety a database guarantee rather than an application convention: two movements with the same `business_id` and `idempotency_key` cannot both exist, while rows with a null key are exempt.

### 2.2 The receiving endpoint

`POST /inventory/receive`

| Field | Type | Rules |
| --- | --- | --- |
| `productId` | integer | required |
| `qty` | integer | required, minimum 1 |
| `reason` | string | optional, nullable, max 300, defaults to "Stock received" |
| `clientRef` | string | optional, nullable, max 80 — the idempotency key |

Success response (`200`):

```json
{
  "movement": {
    "id": 1234,
    "productId": 42,
    "kind": "receiving",
    "qtyDelta": 12,
    "reason": "Stock received",
    "clientRef": "recv-test-001",
    "createdAt": "2026-12-19T18:00:00.000Z"
  },
  "balanceAfter": 93,
  "duplicate": false
}
```

On an identical replay the same movement id comes back with `duplicate: true`, the stock balance is unchanged, and no second ledger row or audit event is written. `/inventory/adjust` was narrowed to `[damage, correction, recount]` so the two write paths no longer overlap.

### 2.3 Test coverage

The suite exercises validation boundaries (`qty` of 0, negative quantities, missing `productId`, over-length `reason` and `clientRef`), the idempotent replay path, duplicate suppression at the store layer, and balance consistency between the movement ledger and the stock table. 48 tests, 11 suites, all green.

That is strong source evidence. It is not deployed evidence, and the two should never be presented to Dana's team as interchangeable.

---

## 3. The verification chain

Six gates, in order. Each one produces the evidence the next one depends on. A failed or missing gate stops the sequence — it does not get logged as a caveat and skipped.

### Gate 1 — Preflight

Nine things must be true before anyone touches staging:

1. Staging URL confirmed, and the project binding checked so you know which environment you are looking at.
2. Approved staff credentials only.
3. Synthetic or approved test records only.
4. An approved product (SKU) with a known starting balance, recorded before the test.
5. A write freeze on unrelated inventory, sales, holds and fulfillment activity.
6. A named backup owner.
7. A named migration executor and a named reviewer.
8. A pre-created, timestamped evidence folder.
9. Everyone present knows they have authority to stop.

If any answer is "I think so," stop and confirm it.

### Gate 2 — Backup and disposable restore

A backup only counts as evidence once a restore has been proven readable.

```bash
pg_dump --format=custom "$STAGING_DATABASE_URL" > /secure/evidence/la-posta-staging-before-inventory-receiving.dump
sha256sum /secure/evidence/la-posta-staging-before-inventory-receiving.dump
```

Restore it into a disposable database, never over canonical staging:

```bash
pg_restore \
  --clean \
  --if-exists \
  --no-owner \
  --dbname="$DISPOSABLE_DATABASE_URL" \
  /secure/evidence/la-posta-staging-before-inventory-receiving.dump
```

Then verify the restored data actually looks like the shop:

```bash
DATABASE_URL="$DISPOSABLE_DATABASE_URL" \
  node scripts/verify-staging-db.mjs \
  | tee /secure/evidence/la-posta-disposable-restore-verify.json
```

The expected result includes the approved business, 11 visible products, 81 inventory units, one priced variant, the expected priced retail value, all required tables, and a final `STAGING_INVARIANTS_PASSED` marker. Record the dump checksum, the operator name, the timestamp and the disposable database name.

Do not proceed on an unverified restore.

### Gate 3 — Migration

The wrapper is `scripts/migrate-inventory-receiving.mjs`. It opens one client, issues `BEGIN`, applies all four statements, commits, and then verifies that `idempotency_key` exists in `public.inventory_movements`. On any pre-commit failure it issues an explicit `ROLLBACK` and exits nonzero. A missing `DATABASE_URL` exits immediately with an error rather than guessing.

```bash
DATABASE_URL="$STAGING_DATABASE_URL" node scripts/migrate-inventory-receiving.mjs \
  | tee /secure/evidence/migration-output.log
```

Expected success output:

```
Inventory receiving migration applied and verified.
Existing movement rows were preserved; new receiving/recount rows are first-class and retry-safe.
```

Then confirm the three schema objects independently, read-only:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'inventory_movements'
  AND column_name = 'idempotency_key';

SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conname = 'inventory_movements_kind_check';

SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'inventory_movements'
  AND indexname = 'inventory_movements_business_idempotency_key_idx';
```

The constraint definition must list all ten kinds including `receiving` and `recount`. The index definition must show the partial predicate `WHERE (idempotency_key IS NOT NULL)` and the `UNIQUE` keyword. If either is missing, stop — do not hand-apply statements and do not continue to deployment.

### Gate 4 — Deployment

Deploy `integration/pr5-main` at `995ca02` to staging only. Five criteria must hold:

1. Correct branch and commit — verified: the deployment record names `995ca02ab6046a01d9ee28a6aa2b8d667bee3e75`.
2. Build and typecheck clean, with the 48-test suite passing in the pipeline.
3. Environment binding confirmed as staging for the API, the database and the mobile configuration. A mobile build pointing at production is a stop condition, not a warning.
4. Guarded data: approved SKU, cash or check tenders only.
5. Rollback path ready — recovery runbook open, owner reachable.

Capture the deployment URL, the build identifier, the environment binding and the operator timestamp.

### Gate 5 — Receiving route, receiving probe and duplicate replay

The route-coverage precheck is complete. On deployment `dpl_CoxtXtBjVfiZ2kCvkgkD9UXEQtVS`, a no-credential `POST /api/v1/inventory/receive` returned HTTP `401` with `{"error":{"code":"UNAUTHENTICATED",...}}`. This proves the request reaches application authentication rather than Vercel's platform-level `NOT_FOUND`. It does not prove a receiving write.

This is the core test that remains. Use one approved product, quantity 1, and a recorded `clientRef`.

First call:

```bash
curl -sS -X POST "$STAGING_API_BASE/inventory/receive" \
  -H "Authorization: Bearer $STAGING_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": 42, "qty": 1, "reason": "Staging verification", "clientRef": "recv-test-001"}' \
  | tee /secure/evidence/receive-first.json
```

Expected: HTTP 200, `kind: "receiving"`, `duplicate: false`, and `balanceAfter` equal to the starting balance plus 1.

Identical replay — same `productId`, same `qty`, same `reason`, same `clientRef`:

```bash
curl -sS -X POST "$STAGING_API_BASE/inventory/receive" \
  -H "Authorization: Bearer $STAGING_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": 42, "qty": 1, "reason": "Staging verification", "clientRef": "recv-test-001"}' \
  | tee /secure/evidence/receive-replay.json
```

Expected: HTTP 200, the **same** `movement.id`, `duplicate: true`, and `balanceAfter` unchanged.

Then prove the database agrees, read-only:

```sql
SELECT id, product_id, kind, qty_delta, client_ref, created_at
FROM inventory_movements
WHERE client_ref = 'recv-test-001';

SELECT count(*) FROM inventory_movements WHERE client_ref = 'recv-test-001';
```

### Gate 6 — Concurrency, devices and sign-off

Only after the sequential replay passes, and only if the team can restore staging, run the concurrent probe: two identical requests issued simultaneously with the same `clientRef`.

```js
const [a, b] = await Promise.all([receive(payload), receive(payload)]);
```

Expected outcome: one response with `duplicate: false`, one with `duplicate: true`, one movement row, one stock increase. A database-level unique violation surfacing as a 500 on one of the two calls is a defect worth investigating, not an acceptable result.

Then the physical-device pass: install the staging build on a real Android device and a real iPhone, run the dedicated receiving workflow on each, and confirm the balance change appears. Record device model, OS version, build identifier, SKU, `clientRef` and the tester's initials on a sign-off sheet.

Finally, owner or project-lead sign-off against the completed evidence packet.

---

## 4. Evidence table

| Field | First call | Identical replay | Pass condition |
| --- | --- | --- | --- |
| HTTP status / `duplicate` | 200 / `false` | 200 / `true` | Replay is explicitly marked duplicate |
| `movement.id` | id A | id A | Same movement id both times |
| `balanceAfter` | before + qty | unchanged | No second stock increase |
| Ledger rows for `clientRef` | 1 | 1 | Exactly one movement row |
| Audit events | 1 | 1 | Exactly one audit event |

Attach to the evidence packet: both response bodies, request headers, timestamps, the movement lookup, the stock balance query, the ledger count and the audit query.

---

## 5. Stop conditions

Stop immediately, freeze writes and escalate if any of the following occurs:

- The route returns plaintext `NOT_FOUND` — route or deployment coverage problem.
- Any request returns HTTP 500.
- A second movement is created for the same `clientRef`.
- The two calls return different movement ids.
- The stock balance increases twice.
- The ledger does not equal the stock table.
- The movement `kind` is `adjustment` instead of `receiving`.
- The `clientRef` is missing from the stored row.
- The migration's index or constraint is missing after a reported success.
- The deployment is bound to production.
- The mobile build points at a non-staging API.

A JSON `401` means authentication or staff state, and a JSON `400` means request validation. Both are fixable, but neither is a pass, and neither justifies retrying with a fresh `clientRef`.

---

## 6. Recovery summary

The full procedure lives in `docs/staging-migration-recovery-runbook.md`; the visual flow is in `docs/diagrams/inventory-receiving-migration-flow.mmd` (rendered alongside it as a PNG). The short version:

| Situation | First action | Restore database? |
| --- | --- | --- |
| Build fails before deployment | Roll back the deployment or redeploy last known-good | No |
| Route returns plaintext `NOT_FOUND` | Fix routing and deployment coverage | No |
| API returns JSON `401` | Fix test authentication or staff state | No |
| Migration SQL fails before commit | Explicit rollback, fix cause, rehearse, retry | Usually no |
| Migration succeeds but application fails | Roll back the application deployment | Usually no |
| Duplicate movement or wrong balance | Freeze writes, investigate the ledger | Only after an approved recovery decision |
| Corrupted or unrecoverable staging data | Restore the approved backup | Yes, staging only |

Two rules carry most of the weight. Never roll back the database merely because an application build failed — the migration is additive and the previous application can still read existing movement rows. And never add a compensating adjustment to make a displayed number look right; that destroys the evidence needed to find the actual cause.

If a receiving request may have committed but the outcome is unknown, do not retry with a new `clientRef`. Replay the same request with the same `clientRef` once the endpoint is healthy. That is precisely what the idempotency key exists for.

---

## 7. What remains

Ordered by dependency, not by effort:

1. Schedule the guarded staging window and confirm all nine preflight items.
2. Capture the backup, checksum it, restore into a disposable database, run the invariant verification.
3. Run the migration and capture the three schema-verification queries.
4. Deploy `995ca02` to staging and confirm the environment binding — deployment `dpl_CoxtXtBjVfiZ2kCvkgkD9UXEQtVS` is `READY` and staging-bound.
5. Execute the authenticated receiving probe and the duplicate replay; capture the evidence table.
6. Reconcile the ledger against the stock balance.
7. Run the concurrent probe if the team can restore staging.
8. Complete physical Android and iPhone testing with a signed evidence sheet.
9. Obtain owner and project-lead sign-off.
10. Only then open the internal pilot to approved staff, approved products, staging only, cash and check tenders, synthetic or approved test records.

Nothing on that list requires new code. All of it requires someone with staging access and a couple of uninterrupted hours.

---

## 8. Recommendation

`CONDITIONAL-GO FOR INTERNAL PILOT`

The code is ready and the tests support it. The release is not yet verified where it matters, which is in the deployed environment against a migrated database, driven by a real phone in a real hand.

Every condition in section 7 must be satisfied with attached evidence before the first pilot transaction. Until then, this build does not touch production, does not process live payments, is not submitted to either app store, and is not publicly launched.

Once the gates pass, the internal pilot can proceed under the existing constraints: approved staff only, approved products only, staging environment only, cash and check tenders only, synthetic or approved test records.

---

## Appendix A — Verified source evidence

| Check | Command | Result |
| --- | --- | --- |
| Test suite | `npm test` | 48 tests, 11 suites, 48 pass, 0 fail, 0 cancelled, 0 skipped |
| Type checking | `npm run typecheck` | pass |
| Migration syntax | `node --check scripts/migrate-inventory-receiving.mjs` | pass |
| Repository readiness | `npm run pilot:verify` | `SOURCE READY` |
| Expo config validation | `(cd apps/mobile && npx expo config --type public)` | pass |
| Receiving route coverage | `POST /api/v1/inventory/receive` without credentials | HTTP 401 JSON `UNAUTHENTICATED` |
| Staging deployment | Vercel deployment `dpl_CoxtXtBjVfiZ2kCvkgkD9UXEQtVS` | READY; commit `995ca02`; staging target |

## Appendix A.1 — Live canonical staging verification (Dec. 23, 2026)

Executed against `https://la-posta-boutique-staging.vercel.app` (live deployment `dpl_DCeX34EU74d7585U83TSdVKgMjT9`, commit `ae6dfd0`, tree-identical to `main @ dc709c4`) and the isolated staging Neon Postgres database. No production database, payment provider, or owner PIN was touched.

| Gate | Run / Probe | Result | Key verified facts |
| --- | --- | --- | --- |
| Staging backup & disposable restore | GitHub Actions `staging-backup-restore.yml` run `51278593021` | **PASS** | Source and ephemeral PostgreSQL 17 restore both reported `STAGING_INVARIANTS_PASSED` (1 business, 11 visible products, 81 units, 1 priced variant at `$98.90`, `$890.10` retail value, 7 required tables). |
| Staging schema & inventory migration | GitHub Actions `staging-db-verify.yml` run `51279387118` (`main @ dc709c4`) | **PASS** | Applied `db/migrations/001_inventory_receiving.sql`, `db/schema.sql`, and `db/migrations/20261215_inventory_sync.sql`; seed safely skipped (`STAGING_SEED_SKIPPED`); `STAGING_INVARIANTS_PASSED` with `inventoryReferenceColumnCount: 2` and `inventoryReferenceIndexCount: 2`. |
| Staging API smoke | GitHub Actions `staging-smoke.yml` run `51279390748` (`main @ dc709c4`) | **PASS** | Health reported `configuredStoreMode: postgres`, `storeStatus: ready`, `schemaReady: true`, `durableStoreReady: true`, `missingTableCount: 0`; public `catalog`, `business`, `settings`, and `looks` passed; protected admin routes returned `401`. |
| Live canonical route matrix | Direct probes against `https://la-posta-boutique-staging.vercel.app` | **19/19 PASS (0 Vercel 404s)** | Storefront `/` (`200`), `/health`, `/catalog`, `/business`, `/settings`, `/looks` (`200`); `/auth/staff/login`, `/auth/staff/claim` (`400 BAD_FIELD`); `/auth/staff/logout`, `/products`, `/inventory/receive`, `/inventory/adjust`, `/inventory/movements`, `/sales`, `/orders`, `/closeout/today`, `/payments/connections`, `/launch-readiness`, `/dashboard` (`401 UNAUTHENTICATED`). |
| Guarded authenticated write & photo workflows | GitHub Actions `staging-photo-evidence.yml` run `51279527591` | **BLOCKED AT GUARD (zero writes)** | Stopped safely at `Guard staging-only write scope` because `STAGING_OWNER_ID` and `STAGING_OWNER_PIN` repository secrets are currently empty. Also run `scripts/verify-staging-receiving.mjs` privately or after populating those secrets to close Gate 5/6 authenticated receiving evidence. |

## Appendix B — Related documents

- `docs/api-contract.yaml` — OpenAPI contract including the formal `/inventory/receive` 200 response schema.
- `docs/staging-migration-recovery-runbook.md` — rollback and disaster-recovery procedure.
- `docs/la-posta-operations-sop.md` — operations SOP, sections 11.2 and 11.3 cover receiving.
- `docs/diagrams/inventory-receiving-migration-flow.mmd` — idempotency and migration flow diagram.
- `scripts/migrate-inventory-receiving.mjs` — hardened migration wrapper with explicit `ROLLBACK`.
- `scripts/verify-staging-receiving.mjs` — guarded staging receiving, sequential/concurrent replay, payment-status truth, ledger reconciliation, and exact stock restoration verifier.
