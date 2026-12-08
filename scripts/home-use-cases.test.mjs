// RF1208: the homepage "Use it when" list must link only to letters that exist, and the
// "What IFDO is not for" section must stay on the page and stay linked from /faq.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (p) => readFileSync(join(root, p), "utf8");

export function situations(src) {
  const block = src.match(/const SITUATIONS[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!block) return [];
  return [...block[1].matchAll(/cat: "([\w-]+)", slug: "([\w-]+)"/g)].map((m) => ({ cat: m[1], slug: m[2] }));
}
export function missing(list, readCat) {
  return list.filter((s) => !new RegExp(`slug: "${s.slug}"`).test(readCat(s.cat))).map((s) => `${s.cat}/${s.slug}`);
}

test("every 'Use it when' link points at a letter that exists in src/data/letters", () => {
  const list = situations(read("src/app/page.tsx"));
  assert.ok(list.length >= 6, `only ${list.length} situations parsed`);
  assert.deepEqual(missing(list, (c) => read(`src/data/letters/${c}.ts`)), []);
});

test("positive control: a made-up slug is reported missing", () => {
  const fake = [{ cat: "landlord", slug: "no-such-letter-xyz" }];
  assert.deepEqual(missing(fake, (c) => read(`src/data/letters/${c}.ts`)), ["landlord/no-such-letter-xyz"]);
});

test("home page has the 'not for' section with the required items", () => {
  const src = read("src/app/page.tsx");
  assert.match(src, /<section id="not-for"/);
  for (const w of ["911", "Criminal charges", "Immigration", "Custody or divorce", "court deadlines", "Injury claims", "not a law firm", "legal advice"]) {
    assert.ok(src.includes(w), `home page lost: ${w}`);
  }
  assert.match(src, /href="\/parking"|href="\/letters\/parking"/);
});

test("FAQ links to /#not-for", () => {
  assert.match(read("src/app/faq/page.tsx"), /href: "\/#not-for"/);
});
