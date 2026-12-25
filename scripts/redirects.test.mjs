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
// 2026-12-25: no pinned exceptions. /free-tools is a 301 now, so the footer and /letters
// links would land on /letters by a redirect, and /letters linked to itself.
const PINNED_OLD_HREF = new Set();

// One step only: a redirect's destination must not itself be a redirect source.
export function chainedRedirects(list) {
  const sources = new Set(list.map((r) => r.source));
  return list.filter((r) => sources.has(r.destination)).map((r) => `${r.source} -> ${r.destination}`);
}

test("positive control: the chain check catches a two-step redirect", () => {
  assert.deepEqual(
    chainedRedirects([
      { source: "/a", destination: "/b" },
      { source: "/b", destination: "/c" },
    ]),
    ["/a -> /b"],
  );
});

test("every redirect ends after one step (no destination is itself redirected)", () => {
  assert.deepEqual(chainedRedirects(redirects), []);
});

test("/state-resources goes straight to /letters, not through /free-tools", () => {
  const r = find("/state-resources");
  assert.ok(r, "no redirect for /state-resources in next.config.ts");
  assert.equal(r.destination, "/letters");
});

test("sitemap lists no redirect source (it lists /letters, not /free-tools)", async () => {
  const sitemap = readFileSync(join(root, "src/app/sitemap.ts"), "utf8");
  const listed = [...sitemap.matchAll(/\$\{baseUrl\}(\/[a-z0-9\-\/]*)/g)].map((m) => m[1]);
  const sources = new Set(redirects.map((r) => r.source));
  assert.deepEqual(listed.filter((p) => sources.has(p)), []);
});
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
