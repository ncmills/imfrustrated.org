// Job 69: NYC's deadline is exactly 30 days ("within 30 days after the ticket was issued",
// nyc.gov/site/finance/vehicles/dispute-a-ticket.page, read 2026-12-31), so the heading must not say "about".
// Renders the real city page (src/app/letters/parking/[city]/page.tsx) for NYC and for Chicago, which has no
// exact flag, and checks the words a visitor reads. Only Next.js and the site chrome are stubbed.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadInNode } from "./helpers/ts-bundle.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PAGE = path.join(here, "..", "src", "app", "letters", "parking", "[city]", "page.tsx");
const ENTRY = "entry:nyc-parking-heading";

const stubs = {
  "next/link": `var React = require("react");
module.exports = { __esModule: true, default: function Link(p) { return React.createElement("a", { href: p.href, className: p.className }, p.children); } };`,
  "next/navigation": `module.exports = { notFound: function () { throw new Error("notFound"); } };`,
  "@/components/TwoChoiceBox": `module.exports = { TwoChoiceBox: function () { return null; } };`,
  "@/components/ClientSections": `var pass = function (p) { return p && p.children ? p.children : null; };
module.exports = { Header: pass, Reveal: pass, Interactions: pass, SiteFooter: pass };`,
  "@/lib/imf-chat/flags": `module.exports = { chatPublic: function () { return false; } };`,
  "@/lib/og": `module.exports = { buildOpenGraph: function () { return {}; } };`,
  [ENTRY]: `var page = require(${JSON.stringify(PAGE)});
var srv = require("react-dom/server");
module.exports = { page: page, renderToStaticMarkup: srv.renderToStaticMarkup };`,
};

const { page, renderToStaticMarkup } = loadInNode({ entry: ENTRY, stubs });

// The words on the page, as a visitor reads them (tags and scripts removed, entities decoded).
async function visibleText(city) {
  const element = await page.default({ params: Promise.resolve({ city }) });
  return renderToStaticMarkup(element)
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

test("the NYC page gives the 30-day deadline without 'about'", async () => {
  const text = await visibleText("nyc");
  assert.ok(text.includes("You have 30 days from the date on the ticket."), "NYC heading text is missing");
  assert.ok(!text.includes("about 30 days"), "NYC still says 'about 30 days'");
});

test("another city whose deadline is not exact still says 'about'", async () => {
  const text = await visibleText("chicago");
  assert.ok(text.includes("You have about 7 days from the date on the ticket."), "Chicago heading text is missing");
});
