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

test("/free-tools resolves to /#offerings (the home section that lists the tools) with status 301", () => {
  const r = find("/free-tools");
  assert.ok(r, "no redirect for /free-tools in next.config.ts");
  assert.equal(r.destination, "/#offerings");
  assert.equal(r.status, 301);
});

// SITE4B: a link named "Free tools" must open what it names. /letters shows letters, not tools.
// Label = text after the last ">" before </Link>, as in header-nav.test.mjs.
function linksLabelled(src) {
  const out = [];
  const re = /<Link\s+href="([^"]+)"/g;
  let m;
  while ((m = re.exec(src))) {
    const end = src.indexOf("</Link>", m.index);
    const chunk = src.slice(m.index, end);
    out.push({ href: m[1], label: chunk.slice(chunk.lastIndexOf(">") + 1).trim() });
  }
  return out;
}

test("positive control: the Free tools check flags a link that opens /letters", () => {
  const src = '<Link href="/letters" className="x">Free tools</Link>';
  const hits = linksLabelled(src).filter((l) => l.label === "Free tools" && l.href.split("#")[0] === "/letters");
  assert.equal(hits.length, 1);
});

test("no link named 'Free tools' opens /letters", () => {
  const bad = [];
  for (const f of walk(join(root, "src/app")).filter((x) => x.endsWith(".tsx"))) {
    for (const l of linksLabelled(readFileSync(f, "utf8"))) {
      if (l.label === "Free tools" && l.href.split("#")[0] === "/letters") bad.push(`${f.slice(root.length + 1)} -> ${l.href}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("every link named 'Free tools' opens the home section /#offerings, and that section exists", () => {
  const named = [];
  for (const f of walk(join(root, "src/app")).filter((x) => x.endsWith(".tsx"))) {
    for (const l of linksLabelled(readFileSync(f, "utf8"))) if (l.label === "Free tools") named.push(l.href);
  }
  assert.ok(named.length >= 7, `expected the Free tools links, found ${named.length}`);
  assert.deepEqual([...new Set(named)], ["/#offerings"]);
  const home = readFileSync(join(root, "src/app/page.tsx"), "utf8");
  assert.ok(home.includes('id="offerings"'), "home page has no id=\"offerings\" section");
  assert.ok(!home.includes("More about each tool"), "the More about each tool line is still on the home page");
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
