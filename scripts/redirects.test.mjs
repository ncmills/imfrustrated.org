import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { resolvedRedirects, statusOf } from "./next-redirects.mjs";

// Job 43: /parking and /free-tools are 301 (permanent) redirects, proven from the
// redirect list Next resolves, not from the config text. Internal links point at the new addresses.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const redirects = await resolvedRedirects();
const find = (source) => redirects.find((r) => r.source === source);

test("positive control: Next resolves permanent:true to 308 and statusCode:301 to 301", () => {
  assert.equal(statusOf({ source: "/a", destination: "/b", permanent: true }), 308);
  assert.equal(statusOf({ source: "/a", destination: "/b", statusCode: 301 }), 301);
});

test("/parking resolves to /letters/parking with status 301", () => {
  const r = find("/parking");
  assert.ok(r, "no redirect for /parking in next.config.ts");
  assert.equal(r.destination, "/letters/parking");
  assert.equal(r.status, 301);
});

test("/free-tools resolves to /letters with status 301", () => {
  const r = find("/free-tools");
  assert.ok(r, "no redirect for /free-tools in next.config.ts");
  assert.equal(r.destination, "/letters");
  assert.equal(r.status, 301);
});

// Internal links: any href prop or href object key that points at /free-tools or /parking.
// Two files keep their old href on purpose (the order pins them): the footer link, which must
// stay exactly as on main, and the Free tools link on /letters, which must not point at itself.
const PINNED_OLD_HREF = new Set(["src/components/ClientSections.tsx", "src/app/letters/page.tsx"]);
const HREF_OLD = /\bhref\s*[:=]\s*\{?\s*["'`]\/(free-tools|parking)(["'`/?#])/;
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if ([".ts", ".tsx", ".js", ".jsx", ".mdx", ".md"].includes(extname(name))) out.push(p);
  }
  return out;
}

test("positive control: the href matcher catches old links", () => {
  assert.ok(HREF_OLD.test('<Link href="/free-tools" className="x">'));
  assert.ok(HREF_OLD.test('{ href: "/free-tools", label: "Free tools" }'));
  assert.ok(!HREF_OLD.test('<Link href="/letters">'));
});

test("no internal link points at /free-tools or /parking, except the pinned footer and /letters links", () => {
  const hits = walk(join(root, "src"))
    .map((f) => f.slice(root.length + 1))
    .filter((f) => !PINNED_OLD_HREF.has(f))
    .filter((f) => HREF_OLD.test(readFileSync(join(root, f), "utf8")));
  assert.deepEqual(hits, [], `old internal links remain in: ${hits.join(", ")}`);
});
