// FLEET GUARD (Instinct 12-20): generated letter text may carry next-step / legal-action language only when
// the visitor chose it, and a single-value form field must not take a pasted chat answer.
// Runs in `npm run test:wording` (scripts/*.test.mjs). Repo-wide: scans all of src/ except the reviewed
// letter-library data (src/data, src/lib/imf-chat/law-cards), which is legal copy checked by its own gates.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", ".next", "data", "law-cards", "__tests__"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(p, out);
    } else if (/\.(ts|tsx|mjs|js)$/.test(name)) out.push(p);
  }
  return out;
}
const files = walk(join(root, "src")).map((p) => ({ rel: relative(root, p), lines: readFileSync(p, "utf8").split("\n") }));

test("positive control: the scanner sees the letter composer", () => {
  assert.ok(files.some((f) => f.rel === "src/lib/imf-chat/compose.ts"), "compose.ts must be scanned");
});

test("no hard-coded default next step / threat fallback anywhere in src", () => {
  const bad = [];
  for (const f of files) {
    f.lines.forEach((l, i) => {
      if (/\b(?:defaultNext|defaultThreat|fallbackNext|defaultNextStep)\b/.test(l)) bad.push(`${f.rel}:${i + 1}: ${l.trim()}`);
    });
  }
  assert.deepEqual(bad, [], "a letter must not default to a next step the visitor did not choose");
});

test("'I plan to' is emitted only from a visitor-chosen value", () => {
  const hits = [];
  for (const f of files) {
    f.lines.forEach((l, i) => {
      if (/I plan to/.test(l) && !/^\s*(?:\/\/|\*|\/\*)/.test(l) && !/chosenNext/.test(l)) hits.push(`${f.rel}:${i + 1}: ${l.trim()}`);
    });
  }
  assert.deepEqual(hits, [], "every 'I plan to' sentence must be built from the chosen next step (chosenNext)");
});

test("the single-value field check is wired into the API and the letter composer", () => {
  const read = (rel) => readFileSync(join(root, rel), "utf8");
  assert.match(read("src/lib/imf-chat/case-api.ts"), /isFieldValue\(step, text\)/);
  assert.match(read("src/lib/imf-chat/compose.ts"), /isFieldValue\(/);
  assert.match(read("src/lib/imf-chat/intake.ts"), /export function isFieldValue/);
});
