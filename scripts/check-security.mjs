// Repository security hygiene (requirements NFR-SEC-01, -03, -05, -06; EO-12).
// Run with: npm run check:security
//
// This checks OUR repository. It is not a scanner for websites and does not test anyone else's systems.
// What it checks:
//   1. No secret keys or private keys in tracked source files.
//   2. The privileged "service role" key is never used.
//   3. .env.local is ignored by Git and .env.example holds placeholders only.
//   4. Every table created in the migrations has Row Level Security switched on.
//   5. Every link that opens a new tab has rel="noopener noreferrer".
//   6. Raw HTML is injected in only one allowed place (the text-size script in the root layout).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
let failed = 0;
const pass = (label) => console.log(`  PASS  ${label}`);
const fail = (label, detail) => {
  failed++;
  console.log(`  FAIL  ${label}\n        ${detail}`);
};

function walk(dir, skip = []) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (skip.includes(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full, skip));
    else out.push(full);
  }
  return out;
}

const skipDirs = ["node_modules", ".next", ".git", ".claude", "coverage"];
const textFile = /\.(ts|tsx|js|mjs|json|md|sql|yml|yaml|css|example|mts)$/;
const files = walk(root, skipDirs).filter((f) => textFile.test(f) || f.endsWith(".env.example"));
const rel = (f) => relative(root, f);
const read = (f) => readFileSync(f, "utf8");

// 1 + 2. Secrets ---------------------------------------------------------------------------
console.log("Secrets");
const secretPatterns = [
  [/-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/, "private key"],
  [/sb_secret_[A-Za-z0-9_-]{10,}/, "Supabase secret key"],
  [
    /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/,
    "JWT-like token (could be an anon or service key)",
  ],
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
  [/ghp_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/sk-[A-Za-z0-9]{32,}/, "API secret key"],
];
// This script and the plan documents may mention the names of keys, so only patterns above are tested.
const hits = [];
for (const f of files) {
  if (f.endsWith("package-lock.json")) continue;
  const text = read(f);
  for (const [re, what] of secretPatterns) if (re.test(text)) hits.push(`${rel(f)}: ${what}`);
}
if (hits.length === 0) pass("no keys or tokens found in source files");
else fail("keys or tokens found", hits.join("\n        "));

const serviceHits = files
  .filter(
    (f) => rel(f).startsWith("src/") || rel(f).startsWith("scripts/") || rel(f) === ".env.example",
  )
  .filter((f) => !rel(f).endsWith("check-security.mjs"))
  .filter((f) => /service_role|SERVICE_ROLE/.test(read(f)))
  // a comment that says "do not use it" is fine; code or config that reads it is not
  .filter((f) =>
    read(f)
      .split("\n")
      .some((l) => /service_role|SERVICE_ROLE/i.test(l) && !/^\s*(\/\/|#|\*|\/\*)/.test(l)),
  );
if (serviceHits.length === 0) pass("the service-role key is not used in code or configuration");
else fail("service-role key referenced", serviceHits.map(rel).join(", "));

// 3. Env files -------------------------------------------------------------------------------
console.log("Environment files");
const gitignore = read(join(root, ".gitignore"));
if (/^\.env\*?$|^\.env\.local$|^\.env\*\.local$|^\.env\*$/m.test(gitignore))
  pass(".env files are ignored by Git");
else fail(".env.local is not ignored", "add `.env*` (except .env.example) to .gitignore");
const example = read(join(root, ".env.example"));
if (
  /NEXT_PUBLIC_SUPABASE_URL=https:\/\/YOUR-PROJECT-ID/.test(example) &&
  /PUBLISHABLE_KEY=your-publishable-key/.test(example)
)
  pass(".env.example contains placeholders only");
else fail(".env.example looks edited", "it must only hold placeholder values");

// 4. RLS on every table ------------------------------------------------------------------------
console.log("Row Level Security (migration files)");
const migDir = join(root, "supabase/migrations");
const sql = readdirSync(migDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => read(join(migDir, f)))
  .join("\n");
const tables = [
  ...sql.matchAll(/create table (?:if not exists )?(?:public\.)?([a-z_]+)\s*\(/gi),
].map((m) => m[1]);
const withRls = new Set(
  [...sql.matchAll(/alter table (?:public\.)?([a-z_]+)\s+enable row level security/gi)].map(
    (m) => m[1],
  ),
);
const without = tables.filter((t) => !withRls.has(t));
if (tables.length > 0 && without.length === 0)
  pass(`all ${tables.length} tables enable Row Level Security`);
else fail("tables without Row Level Security", without.join(", ") || "no tables found");
// (the database test, `npm run test:db`, repeats this on a real database)

// 5. Links that open a new tab ---------------------------------------------------------------
console.log("External links and raw HTML");
const srcFiles = files.filter(
  (f) => rel(f).startsWith("src/") && /\.(tsx|ts)$/.test(f) && !rel(f).includes("/tests/"),
);
const badLinks = [];
for (const f of srcFiles) {
  const text = read(f);
  for (const m of text.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gs)) {
    if (!/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(m[0])) badLinks.push(rel(f));
  }
}
if (badLinks.length === 0) pass('every target="_blank" link has rel="noopener noreferrer"');
else fail("links missing rel", badLinks.join(", "));

// 6. Raw HTML ----------------------------------------------------------------------------------
const raw = srcFiles.filter((f) => /dangerouslySetInnerHTML/.test(read(f))).map(rel);
const allowed = ["src/app/[locale]/layout.tsx"];
if (raw.every((f) => allowed.includes(f)))
  pass("raw HTML is injected only in the root layout (a fixed text-size script, no user content)");
else fail("unexpected dangerouslySetInnerHTML", raw.filter((f) => !allowed.includes(f)).join(", "));

console.log(failed === 0 ? "\nAll security checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
