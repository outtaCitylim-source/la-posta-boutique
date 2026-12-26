-- P0-S1: require a one-time, expiring invite code before a staff place can set its PIN.
-- This migration is additive and safe to run more than once.
-- It does not generate, print, or accept an invite code.

BEGIN;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS claim_code_hash CHAR(64),
  ADD COLUMN IF NOT EXISTS claim_code_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS claim_code_used_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS users_staff_claim_code_lookup_idx
  ON users (business_id, id, claim_code_hash)
  WHERE kind = 'staff' AND password_hash IS NULL AND claim_code_used_at IS NULL;

COMMIT;

-- Provisioning is a separate private action. The application must SHA-256 hash
-- the owner-supplied code and send the digest as a parameter ($1); the code is
-- never included in SQL text, logs, Git, or chat.
--
-- Exact parameterized provisioning query:
--
-- UPDATE users
--    SET claim_code_hash = $1,
--        claim_code_expires_at = $2,
--        claim_code_used_at = NULL
--  WHERE business_id = $3
--    AND id = $4
--    AND kind = 'staff'
--    AND is_active = TRUE
--    AND password_hash IS NULL;
--
-- Exact atomic consume query used by the API:
--
-- UPDATE users
--    SET claim_code_hash = NULL,
--        claim_code_used_at = now()
--  WHERE business_id = $1
--    AND id = $2
--    AND kind = 'staff'
--    AND password_hash IS NULL
--    AND claim_code_hash = $3
--    AND claim_code_expires_at > now()
--    AND claim_code_used_at IS NULL
--  RETURNING id;
