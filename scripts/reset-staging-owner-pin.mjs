// One-time staging repair: return the seeded staging owner staff place to
// the unclaimed state (password_hash NULL) so the PIN already stored in the
// STAGING_OWNER_PIN secret can claim it through the API's own claim
// endpoint. Staging only. Prints only statuses and counts — never IDs,
// names, hashes, or connection values.

import pg from "pg";

const url = process.env.DATABASE_URL;
const ownerId = Number(process.env.STAGING_OWNER_ID);

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!url) fail("Refusing: DATABASE_URL is required.");
let host = "";
try {
  host = new URL(url).hostname;
} catch {
  fail("Refusing: DATABASE_URL is not a parseable URL.");
}
if (!host.includes("neon.tech")) fail("Refusing: database host is not a Neon host.");
if (!Number.isInteger(ownerId) || ownerId < 1) {
  fail("Refusing: STAGING_OWNER_ID must be a positive integer.");
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const target = await client.query(
    `SELECT u.is_active AS active, r.name AS role, (u.password_hash IS NOT NULL) AS claimed
       FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.id = $1 AND u.kind = 'staff'`,
    [ownerId],
  );
  if (target.rowCount !== 1) {
    fail(`guard: expected exactly one staff row for the stored owner ID, found ${target.rowCount}; nothing changed.`);
  }
  const row = target.rows[0];
  if (row.role !== "owner" || row.active !== true) {
    fail("guard: the stored ID is not the active owner place; nothing changed.");
  }
  console.log("guard: stored ID is the active owner place");
  if (row.claimed !== true) {
    console.log("reset: place is already unclaimed; nothing to do");
  } else {
    const updated = await client.query(
      "UPDATE users SET password_hash = NULL WHERE id = $1 AND kind = 'staff'",
      [ownerId],
    );
    console.log(`reset: rows updated: ${updated.rowCount}`);
    if (updated.rowCount !== 1) fail("reset: unexpected row count; see above.");
    const check = await client.query(
      "SELECT (password_hash IS NULL) AS cleared FROM users WHERE id = $1 AND kind = 'staff'",
      [ownerId],
    );
    const cleared = check.rows[0] && check.rows[0].cleared === true;
    console.log(`verify: password cleared: ${cleared}`);
    if (!cleared) fail("verify: password_hash is not NULL after update.");
  }
  console.log("staging owner reset complete: the place is unclaimed and ready to claim.");
} finally {
  await client.end();
}
