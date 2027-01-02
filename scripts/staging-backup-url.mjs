// Capture stdout privately in the backup workflow. Never log the returned URI.
const value = (process.env.STAGING_DATABASE_URL || "").trim();
const url = URL.parse(value);
if (!/^postgres(?:ql)?:\/\//.test(value) || /[\s'"`]/.test(value) ||
    !url?.hostname || url.pathname.length < 2 || url.hash ||
    /production|prod|live/i.test(value)) {
  console.error("Expected a bare PostgreSQL staging URI. Remove shell commands, quotes and variable assignments.");
  process.exit(1);
}
process.stdout.write(value);
