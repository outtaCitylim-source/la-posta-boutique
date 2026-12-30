// One-time staging setup: claim the seeded staging owner staff place with
// the PIN already stored in the STAGING_OWNER_PIN Actions secret, then prove
// the stored pair logs in. Staging only. The PIN and owner ID are read from
// the environment and are NEVER printed.

const baseUrl = process.env.STAGING_API_BASE_URL;
const ownerId = Number(process.env.STAGING_OWNER_ID);
const ownerPin = process.env.STAGING_OWNER_PIN;

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (baseUrl !== "https://la-posta-boutique-staging.vercel.app") {
  fail("Refusing: STAGING_API_BASE_URL must be the canonical staging URL.");
}
if (!Number.isInteger(ownerId) || ownerId < 1) {
  fail("Refusing: STAGING_OWNER_ID must be a positive integer.");
}
if (!ownerPin) {
  fail("Refusing: STAGING_OWNER_PIN is required and is never printed.");
}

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

const claim = await call("/api/v1/auth/staff/claim", { staffId: ownerId, pin: ownerPin });
if (claim.status >= 200 && claim.status < 300) {
  console.log(`claim: succeeded (HTTP ${claim.status})`);
} else if (claim.status === 409) {
  console.log("claim: place already claimed (HTTP 409); proceeding to login check");
} else {
  fail(`claim: failed (HTTP ${claim.status}, code ${serverCode(claim.body)})`);
}

const login = await call("/api/v1/auth/staff/login", {
  staffId: ownerId,
  pin: ownerPin,
  deviceLabel: "La Posta staging owner claim check",
  platform: "github-actions",
  appVersion: "staging-setup",
});
if (!(login.status >= 200 && login.status < 300)) {
  fail(`login check: failed (HTTP ${login.status}, code ${serverCode(login.body)})`);
}

const staff = (login.body && (login.body.staff || login.body.user)) || {};
const role = typeof staff.role === "string" ? staff.role : "unknown";
console.log(`login check: succeeded (HTTP ${login.status}); staff role: ${role}`);
if (role !== "owner") {
  fail(`login check: expected the owner place, got role "${role}"`);
}
console.log("staging owner claim verified: the stored owner pair now logs in.");
