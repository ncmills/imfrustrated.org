// Guards added 2026-12-08 (review-fixes plan item 13). Two root-cause checks so the same defects
// cannot be published again: (1) banned words on public pages, (2) case citations in the letter library.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function walk(dir, exts, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.has(extname(name))) out.push(p);
  }
  return out;
}

// 1. Public page sources: no payment language, no filler. The letter library and blog are letter /
// article text (they legitimately discuss subscriptions, checkout pages, etc.), so they are scanned
// only for filler, in test 2 below.
export const BANNED = [
  /\bsubscribe\b/i, /\bsubscription\b/i, /\bbilling\b/i, /\bupgrade\b/i, /\bpremium\b/i,
  /\bPro plan\b/i, /\bcheckout\b/i, /\blorem\b/i, /LAND HERE/, /\bTODO\b/,
  // "placeholder" the word, not the HTML attribute (placeholder="...", placeholder:)
  /\bplaceholder\b(?!\s*[=:])/i,
];
// Dispute-topic and negated uses that are not payment terms. Add to this list only with a reason.
const ALLOWED = [/billing[- ]errors?/gi, /billing disputes?/gi, /\/ billing\b/gi, /no premium tier/gi];
export function findBanned(text) {
  const hits = [];
  text.split("\n").forEach((raw, i) => {
    let line = raw;
    for (const a of ALLOWED) line = line.replace(a, "");
    for (const re of BANNED) if (re.test(line)) hits.push(`${i + 1}: ${re}`);
  });
  return hits;
}

test("positive control: the banned-word scan finds each word", () => {
  for (const w of ["Subscribe now", "billing portal", "Upgrade", "premium", "Pro plan", "checkout", "lorem ipsum", "LAND HERE", "TODO fix", "a placeholder here"]) {
    assert.ok(findBanned(w).length > 0, w);
  }
  assert.equal(findBanned('<input placeholder="Your name" />').length, 0);
});

test("public pages and components contain no payment language, lorem, TODO or placeholder text", () => {
  const files = [...walk(join(root, "src/app"), new Set([".ts", ".tsx"])), ...walk(join(root, "src/components"), new Set([".ts", ".tsx"])), join(root, "src/data/testimonials.ts")];
  const bad = [];
  for (const f of files) {
    const h = findBanned(readFileSync(f, "utf8"));
    if (h.length) bad.push(`${f.replace(root + "/", "")} ${h.join("; ")}`);
  }
  assert.deepEqual(bad, []);
});

// 2. Letter library: statutes only, no case citations (Nick, 2026-12-08).
export const CASE_CITE = [
  /\b[A-Z][\w.'&-]*(?: [A-Z][\w.'&-]*)* v\. [A-Z]/, // "Smith v. Jones"
  /\b\d+ (?:Cal\.(?: ?(?:App\.|Rptr\.))? ?(?:[2-5](?:d|th))?|Mass\.|N\.Y\.[23]d|Ill\.(?: App\.)?(?: ?2d)?|Wn\.[2]d|F\.[23]d|F\. ?Supp\.|S\. ?Ct\.|U\.S\.|So\. ?[23]d|S\.W\.[23]d|A\.[23]d|N\.E\.[23]d|P\.[23]d) \d+/, // reporter cites
  /\bMisc\. 3d\b/, /\b\d{4} IL(?: App)? \(?\d/,
];
export function findCaseCites(text) {
  const hits = [];
  text.split("\n").forEach((line, i) => {
    for (const re of CASE_CITE) { const m = line.match(re); if (m) hits.push(`${i + 1}: ${m[0]}`); }
  });
  return hits;
}

test("positive control: the case-citation scan finds case and reporter cites", () => {
  assert.ok(findCaseCites("under Cochran v. Schwan's Home Service").length);
  assert.ok(findCaseCites("Brinker, 53 Cal. 4th 1004 (2012)").length);
  assert.ok(findCaseCites("Javins, 428 F.2d 1071").length);
  assert.equal(findCaseCites("Cal. Lab. Code § 2802 and 14 CFR § 254.4").length, 0);
});

test("letter library contains no case citations and no filler", () => {
  const files = walk(join(root, "src/data/letters"), new Set([".ts"])).filter((f) => !f.endsWith("types.ts") && !f.endsWith("index.ts"));
  const bad = [];
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    const hits = [...findCaseCites(text), ...findBanned(text).filter((h) => /lorem|LAND HERE|TODO/.test(h))];
    if (hits.length) bad.push(`${f.replace(root + "/", "")} ${hits.join("; ")}`);
  }
  assert.deepEqual(bad, []);
});
