// Read-only staging diagnostic: describe the staff rows behind the stored
// STAGING_OWNER_ID and the staff table as a whole, WITHOUT printing any ID
// value, name, hash, or connection value. SELECTs only — writes nothing.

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
  const stored = await client.query(
    `SELECT r.name AS role, u.is_active AS active, (u.password_hash IS NOT NULL) AS claimed
       FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.id = $1 AND u.kind = 'staff'`,
    [ownerId],
  );
  if (stored.rowCount === 0) {
    console.log("stored ID: no staff row found");
  } else {
    const row = stored.rows[0];
    console.log(
      `stored ID: role=${row.role} active=${row.active === true} claimed=${row.claimed === true}`,
    );
  }

  const byRole = await client.query(
    `SELECT r.name AS role, COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE u.is_active)::int AS active,
            COUNT(*) FILTER (WHERE u.password_hash IS NOT NULL)::int AS claimed
       FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.kind = 'staff'
      GROUP BY r.name
      ORDER BY r.name`,
  );
  for (const row of byRole.rows) {
    console.log(
      `role ${row.role}: total=${row.total} active=${row.active} claimed=${row.claimed}`,
    );
  }

  const owners = await client.query(
    `SELECT COUNT(*)::int AS n FROM users u JOIN roles r ON r.id = u.role_id
      WHERE u.kind = 'staff' AND r.name = 'owner' AND u.is_active`,
  );
  console.log(`active owner rows: ${owners.rows[0].n}`);
  console.log("diagnostic complete: read-only, nothing changed");
} finally {
  await client.end();
}
