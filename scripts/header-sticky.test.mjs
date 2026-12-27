// Header and anchor-jump checks. Reads the source as text; no browser, no mocks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssText = readFileSync(join(root, "src/app/globals.css"), "utf8");
const componentText = readFileSync(join(root, "src/components/ClientSections.tsx"), "utf8");

// Only the Header function, from its start up to TrackedCtaLink.
const start = componentText.indexOf("export function Header");
const end = componentText.indexOf("export function TrackedCtaLink");
assert.ok(start >= 0 && end > start, "Header block not found in ClientSections.tsx");
const headerText = componentText.slice(start, end);

test("headings clear the sticky header on anchor jumps", () => {
  const rules = [...cssText.matchAll(/h1, h2, h3, h4, h5, h6\s*\{([^}]*)\}/g)];
  assert.ok(rules.length > 0, "no rule with selector exactly 'h1, h2, h3, h4, h5, h6'");
  const ok = rules.some((m) => /scroll-margin-top:\s*5\.5rem/.test(m[1]));
  assert.ok(ok, "the heading rule must set scroll-margin-top: 5.5rem");
});

test("header background is the page colour in both states", () => {
  // bg-bg sits in the base class string, before the scrolled ternary.
  assert.match(
    headerText,
    /className=\{`fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-bg \$\{/,
    "bg-bg must be in the base header class, outside the ternary"
  );
  assert.doesNotMatch(headerText, /bg-transparent/, "header must not use bg-transparent");
});

test("mobile menu button is 44px square at every width", () => {
  assert.match(headerText, /w-11 h-11/, "menu button must be w-11 h-11");
  assert.doesNotMatch(headerText, /\bw-9\b/, "w-9 must be removed");
  assert.doesNotMatch(headerText, /\bw-10\b/, "w-10 (and min-[375px]:w-10) must be removed");
  assert.doesNotMatch(headerText, /\bh-9\b/, "h-9 must be removed");
  assert.doesNotMatch(headerText, /\bh-10\b/, "h-10 must be removed");
});

test("header Write a letter button has a 44px minimum height", () => {
  const classes = [...headerText.matchAll(/className="([^"]*)"/g)].map((m) => m[1]);
  const writeBtn = classes.find((c) => c.includes("mag inline-flex") && c.includes("rounded-full"));
  assert.ok(writeBtn, "Write a letter button class not found in Header");
  assert.match(writeBtn, /(^|\s)min-h-\[44px\](\s|$)/, "Write a letter button must have min-h-[44px]");
});
