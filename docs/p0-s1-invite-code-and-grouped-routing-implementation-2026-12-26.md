# P0-S1 invite-code fix and Hobby grouped routing

## Decision

The staff-claim vulnerability is fixed in source and local tests. First-time claim now requires a one-time, expiring invite code tied to the staff user, followed by a new 4–8 digit PIN. A wrong, expired, missing, wrong-staff, or replayed code cannot claim a place.

The fix has not been applied to staging or production from this sandbox. The accidentally exposed staging PIN remains a staging incident until an authorized operator resets that staff row and provisions a replacement code through a private channel.

The conservative release recommendation remains **NO-GO**. Live route coverage, owner permission evidence, payment status, physical iPhone and Android evidence, backup/restore evidence, and owner approval are still incomplete.

## Exact schema migration

File: `db/migrations/2026-12-26-staff-claim-code.sql`

```sql
BEGIN;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS claim_code_hash CHAR(64),
  ADD COLUMN IF NOT EXISTS claim_code_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS claim_code_used_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS users_staff_claim_code_lookup_idx
  ON users (business_id, id, claim_code_hash)
  WHERE kind = 'staff' AND password_hash IS NULL AND claim_code_used_at IS NULL;

COMMIT;
```

The canonical `db/schema.sql` contains the same three nullable columns for new databases. The migration is additive and idempotent. It does not generate or print a code.

## Exact private provisioning query

The owner-supplied code must be hashed with SHA-256 in the trusted provisioning command. The code itself must not appear in SQL text, shell history, logs, Git, or chat. The application then sends the digest and expiry as parameters:

```sql
UPDATE users
   SET claim_code_hash = $1,
       claim_code_expires_at = $2,
       claim_code_used_at = NULL
 WHERE business_id = $3
   AND id = $4
   AND kind = 'staff'
   AND is_active = TRUE
   AND password_hash IS NULL;
```

`$1` is the 64-character lowercase SHA-256 digest. `$2` must be a future `TIMESTAMPTZ`, such as 24 hours after issuance. The provisioning operation must verify that exactly one row changed. No code was generated or received during this work.

## Exact atomic consume query

The Postgres adapter uses this single conditional update. A successful result contains exactly one returned row. A replay, expired code, wrong staff code, already-claimed place, or missing code returns zero rows.

```sql
UPDATE users
   SET claim_code_hash = NULL,
       claim_code_used_at = now()
 WHERE business_id = $1
   AND id = $2
   AND kind = 'staff'
   AND password_hash IS NULL
   AND claim_code_hash = $3
   AND claim_code_expires_at > now()
   AND claim_code_used_at IS NULL
 RETURNING id;
```

The API hashes the submitted code before binding `$3`. It never logs the code or returns code metadata. The claim route checks the staff place and active state, consumes the code, sets the PIN hash, creates the session, and writes the existing audit event.

## Incident reset query

Run this only against the isolated staging database after private authorization. Do not run it against production. It clears the exposed PIN and consumed-code state:

```sql
UPDATE users
   SET password_hash = NULL,
       claim_code_hash = NULL,
       claim_code_expires_at = NULL,
       claim_code_used_at = NULL
 WHERE business_id = 1
   AND id = 1
   AND kind = 'staff';

DELETE FROM audit_events
 WHERE action = 'staff.claim'
   AND detail->>'staffId' = '1';
```

Afterward, a private onboarding process must provision a new digest and future expiry. Dana enters the replacement code and her chosen PIN directly in the app. The exposed `0000` PIN must never be reused.

## Code changes

The shared `StaffPlace` and `Store` contracts now include claim-code metadata internally and `consumeStaffClaimCode`. `MemoryStore` uses a SHA-256 digest, expiry check, and constant-time comparison. `PostgresStore` uses the atomic SQL update above. The mobile client now sends `inviteCode` only on the claim request, and the claim screen has a secure, non-persisted invite-code field.

The API contract requires `staffId`, `pin`, and `inviteCode`. The invite code format is 16–128 characters from `A–Z`, `a–z`, `0–9`, `_`, or `-`. Invalid and expired codes return the generic `401 INVALID_INVITE` response. The response does not distinguish wrong, expired, wrong-staff, or replayed codes.

## Hobby grouped routing

The repository now uses one wildcard group function:

```text
api/v1/group/[...group].ts
```

The function reconstructs the original path from the dynamic `group` array, rejects traversal segments, maps the two launch aliases, and calls the shared `invoke` adapter. It preserves the original method, headers, body, and query object. No business logic is duplicated.

`vercel.json` rewrites the nested families to that handler:

```json
{ "source": "/api/v1/products/:path*", "destination": "/api/v1/group/products/:path*" }
```

The same pattern is present for inventory, sales, orders, closeout, customers, tasks, holds, expenses, faire, staff, launch, `launch-answers`, and `launch-readiness`. Auth and payment routes remain dedicated and are not matched by these rewrites.

The current tree contains 12 direct TypeScript entrypoints: the existing 11 plus the wildcard grouped handler. This is within the stated Hobby limit. The rewrite count is 14, far below the route limit. A fresh preview must still prove that `GET /api/v1/products/1` and `GET /api/v1/closeout/today` return application JSON rather than Vercel plaintext `NOT_FOUND`.

## Verification completed

- `npm test`: 29 passing, 0 failing.
- `npm run typecheck`: passing.
- `node scripts/vercel-build.mjs`: passing.
- `vercel.json`: valid JSON.
- Direct Vercel TypeScript functions: 12.
- Claim regression coverage: missing code, wrong code, expired code, wrong-staff code, successful claim, and replay behavior.

These are source and local-test evidence. They are not deployed staging evidence.

## Remaining release gates

1. Apply the additive migration to staging through the approved private database path.
2. Reset the affected staging staff row and rotate the exposed PIN.
3. Provision a new private code for Dana without sending it through chat.
4. Deploy a fresh preview and probe claim, login, nested products, closeout, and protected payments.
5. Re-run the permissions, cash/check, receipt, void/refund, closeout, signup/consent, and duplicate-tap tests in staging.
6. Complete disposable backup/restore evidence.
7. Complete physical iPhone and Android evidence, including secure storage and unaided two-tap owner workflow.
8. Obtain Dana’s written pilot approval. Public launch remains blocked until all required gates pass.
