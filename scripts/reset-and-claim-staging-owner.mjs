// One-time staging repair, role-based: find the unique ACTIVE owner staff
// row, return it to the unclaimed state, then claim it through the API's
// own claim endpoint using the PIN already stored in the STAGING_OWNER_PIN
// secret, and verify a login. Staging only. The PIN is never printed. The
// single deliberate print of the owner row's ID at the end exists so the
// STAGING_OWNER_ID secret can be corrected to match it.

import pg from "pg";

const url = process.env.DATABASE_URL;
const baseUrl = process.env.STAGING_API_BASE_URL;
const ownerPin = process.env.STAGING_OWNER_PIN;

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
if (baseUrl !== "https://la-posta-boutique-staging.vercel.app") {
  fail("Refusing: STAGING_API_BASE_URL must be the canonical staging URL.");
}
if (!ownerPin) fail("Refusing: STAGING_OWNER_PIN is required and is never printed.");

async function call(path, body) {
  const response = await fetch(new URL(path, baseUrl), {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let parsed = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {};
    }
  }
  return { status: response.status, body: parsed };
}

function serverCode(body) {
  if (body && typeof body === "object") {
    const error = body.error;
    if (error && typeof error === "object" && error.code) return String(error.code);
    if (body.code) return String(body.code);
  }
  return "no-code";
}

const client = new pg.Client({ connectionString: url });
await client.connect();
let ownerId;
try {
  const owners = await client.query(
    `SELECT u.id AS id FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.kind = 'staff' AND r.name = 'owner' AND u.is_active`,
  );
  if (owners.rowCount !== 1) {
    fail(`guard: expected exactly one active owner row, found ${owners.rowCount}; nothing changed.`);
  }
  ownerId = Number(owners.rows[0].id);
  if (!Number.isInteger(ownerId) || ownerId < 1) {
    fail("guard: owner row ID is not a positive integer; nothing changed.");
  }
  console.log("guard: exactly one active owner row found");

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
} finally {
  await client.end();
}

const claim = await call("/api/v1/auth/staff/claim", { staffId: ownerId, pin: ownerPin });
if (claim.status >= 200 && claim.status < 300) {
  console.log(`claim: succeeded (HTTP ${claim.status})`);
} else {
  fail(`claim: failed (HTTP ${claim.status}, code ${serverCode(claim.body)})`);
}

const login = await call("/api/v1/auth/staff/login", {
  staffId: ownerId,
  pin: ownerPin,
  deviceLabel: "La Posta staging owner reset and claim check",
  platform: "github-actions",
  appVersion: "staging-setup",
});
if (!(login.status >= 200 && login.status < 300)) {
  fail(`login check: failed (HTTP ${login.status}, code ${serverCode(login.body)})`);
}
const staff = (login.body && (login.body.staff || login.body.user)) || {};
const role = typeof staff.role === "string" ? staff.role : "unknown";
console.log(`login check: succeeded (HTTP ${login.status}); staff role: ${role}`);
if (role !== "owner") fail(`login check: expected the owner place, got role "${role}"`);
console.log("reset and claim verified: the stored PIN now logs in as the staging owner.");
console.log(`owner staff ID for the STAGING_OWNER_ID secret: ${ownerId}`);
