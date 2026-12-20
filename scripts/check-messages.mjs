// Checks that messages/en.json, kn.json and hi.json have exactly the same keys,
// and that {placeholders} match (requirement NFR-I18N-01). Run: npm run check:messages
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "messages");
const languages = ["en", "kn", "hi"];

function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, String(value)]],
  );
}

const files = Object.fromEntries(
  languages.map((l) => [
    l,
    new Map(flatten(JSON.parse(readFileSync(join(dir, `${l}.json`), "utf8")))),
  ]),
);
const placeholders = (text) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(",");

let problems = 0;
const reference = files.en;
for (const lang of languages.slice(1)) {
  for (const key of reference.keys()) {
    if (!files[lang].has(key)) {
      console.error(`[${lang}] missing key: ${key}`);
      problems++;
    } else if (!files[lang].get(key).trim()) {
      console.error(`[${lang}] empty text: ${key}`);
      problems++;
    } else if (placeholders(files[lang].get(key)) !== placeholders(reference.get(key))) {
      console.error(`[${lang}] placeholders differ from English: ${key}`);
      problems++;
    }
  }
  for (const key of files[lang].keys()) {
    if (!reference.has(key)) {
      console.error(`[${lang}] extra key not in English: ${key}`);
      problems++;
    }
  }
}

if (problems) {
  console.error(`\n${problems} problem(s) found.`);
  process.exit(1);
}
console.log(`OK: ${reference.size} keys, identical in ${languages.join(", ")}.`);
