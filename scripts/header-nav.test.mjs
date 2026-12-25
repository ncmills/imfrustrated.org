import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { resolvedRedirects } from "./next-redirects.mjs";

// Job 72: the top menu shows four links and one button.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "src/components/ClientSections.tsx"), "utf8");

const header = src.slice(src.indexOf("export function Header"), src.indexOf("export function SiteFooter"));
const desktop = header.slice(header.indexOf('<nav className="hidden md:flex'), header.indexOf("</nav>", header.indexOf('<nav className="hidden md:flex')));
const mobileStart = header.indexOf('<nav id="mobile-menu"');
const mobile = header.slice(mobileStart, header.indexOf("</nav>", mobileStart));

// Each <Link href="..."> with its visible label. The label is the text after the last ">"
// before </Link>, which survives arrow functions inside onClick.
function links(block) {
  const out = [];
  const re = /<Link\s+href="([^"]+)"/g;
  let m;
  while ((m = re.exec(block))) {
    const end = block.indexOf("</Link>", m.index);
    const chunk = block.slice(m.index, end);
    out.push({ href: m[1], label: chunk.slice(chunk.lastIndexOf(">") + 1).trim() });
  }
  return out;
}

const WANT = [
  { href: "/letter-chat", label: "Letter chat" },
  { href: "/letters", label: "Letters" },
  { href: "/letters/parking", label: "Parking tickets" },
  { href: "/about", label: "About" },
];

test("desktop header shows exactly the four links, in order", () => {
  assert.deepEqual(links(desktop), WANT);
});

test("mobile menu shows exactly the same four links, in order", () => {
  assert.deepEqual(links(mobile), WANT);
});

test("header has one button labelled 'Write a letter' and no 'Write my letter'", () => {
  assert.ok(!header.includes("Write my letter"), "old header button label still present");
  const count = header.split("Write a letter").length - 1;
  assert.equal(count, 2, "expected the one header button's two responsive spans reading 'Write a letter'");
});

test("the header button still points at the letter chat", () => {
  const i = header.indexOf("Write a letter");
  const before = header.slice(0, i);
  assert.ok(before.lastIndexOf('href="/letter-chat"') > before.lastIndexOf("</Link>"),
    "the 'Write a letter' button must link to /letter-chat");
});

test("/free-tools redirects to /#offerings with status 301 (from the resolved redirect list)", async () => {
  const r = (await resolvedRedirects()).find((x) => x.source === "/free-tools");
  assert.ok(r, "no /free-tools redirect in next.config.ts");
  assert.equal(r.destination, "/#offerings");
  assert.equal(r.status, 301);
});
