import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/* Owner order SITES-ORDER-1224-1607 (IFDO-A lane): Jobs 67, 68, 70, 71.
 * Source-text checks, run with `node --test scripts/home-copy-1224.test.mjs`. */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const HOME = read("src/app/page.tsx");
const ABOUT = read("src/app/about/page.tsx");
const DATA = read("src/data/testimonials.ts");

/* Job 67 — exact words. */
const T_HEADING = "Early notes from people we helped";
const T_CAPTION = "These notes are from early one-on-one help, before the site became self-help only.";
/* Every quote, word for word, as it sits in src/data/testimonials.ts today. */
const QUOTES = [
  ["Riley S. & Isabella H.", "Thank you so much for your quick and effective help with our landlord-tenant dispute! We are no longer ‘frustrated.’"],
  ["Chloe H.", "… They are easy to communicate with and quickly come up with solutions. I would not have been able to navigate my landlord situation without them!"],
  ["Johnluke L.", "I came to the site with a simple but critical family-law issue and needed a solution ASAP. It was there when I needed it, … and helped me reach resolution quicker than I thought possible!"],
  ["Stella B.", "… a colleague recommended I reach out. Their guidance has been invaluable — genuine concern for others’ wellbeing. … I’m confident they’ll do their absolute best to help."],
];
const MOVED = ["Johnluke L.", "Stella B."];

test("Job 67: home testimonials carry the approved heading and caption", () => {
  assert.ok(HOME.includes(T_HEADING), "heading missing");
  assert.ok(HOME.includes(T_CAPTION), "caption missing");
  assert.ok(!HOME.includes("From frustration to resolution"), "old heading still present");
});

test("Job 67: home renders only the landlord quotes; the two non-landlord quotes are not on home", () => {
  assert.ok(HOME.includes("homeTestimonials.map"), "home must map homeTestimonials");
  assert.ok(!HOME.includes("{testimonials.map"), "home still maps the full list");
  const home = DATA.match(/export const homeTestimonials[^\n]*ABOUT_NOTE_NAMES\.includes/);
  assert.ok(home, "homeTestimonials must exclude ABOUT_NOTE_NAMES");
  const names = DATA.match(/const ABOUT_NOTE_NAMES = (\[[^\]]*\])/);
  assert.ok(names, "ABOUT_NOTE_NAMES missing");
  for (const n of MOVED) assert.ok(names[1].includes(`"${n}"`), `${n} not excluded from home`);
});

test("Job 67: the non-landlord quotes render on About, after the origin story", () => {
  assert.ok(ABOUT.includes("aboutNotes.map"), "About must map aboutNotes");
  const origin = ABOUT.indexOf("We built the third option");
  const notes = ABOUT.indexOf("aboutNotes.map");
  const body = ABOUT.indexOf("sections.map");
  assert.ok(origin > 0 && notes > origin, "notes must come after the origin story");
  assert.ok(body > notes, "notes must come before the body sections");
});

test("Job 67: every quote is unchanged word for word in the data file", () => {
  for (const [name, text] of QUOTES) {
    assert.ok(DATA.includes(`{ name: "${name}", text: "${text}" }`), `quote changed or missing: ${name}`);
  }
});

test("Job 67 positive control: the quote pattern matches the real data file", () => {
  const found = [...DATA.matchAll(/\{ name: "([^"]+)", text: "((?:[^"\\]|\\.)*)" \}/g)].map((x) => [x[1], x[2]]);
  assert.deepEqual(found, QUOTES);
});

/* Job 68 — footer: remove the DoppelWriter link only. The footer is fed by NETWORK_SITES. */
const NET = read("src/lib/network-sites.ts");
const FOOTER = read("src/components/NetworkFooter.tsx");

test("Job 68: footer no longer links DoppelWriter; AISSDI and I Don't Have a Will remain", () => {
  const list = NET.slice(NET.indexOf("NETWORK_SITES: NetworkSite[] = ["), NET.indexOf("];", NET.indexOf("NETWORK_SITES: NetworkSite[] = [")));
  assert.ok(!/doppelwriter\.com/.test(list), "DoppelWriter still in the footer list");
  assert.ok(list.includes('domain: "aissdi.com"'), "AISSDI link missing");
  assert.ok(list.includes('domain: "idonthaveawill.com"'), "I Don't Have a Will link missing");
  assert.ok(FOOTER.includes("Also free, from the same desk"), "footer heading words changed");
});

/* Job 70 — home <title>, exact words. */
const H_TITLE = "Write your own dispute letter, step by step | I'm Frustrated.org";

test("Job 70: home page title is exactly the approved title", () => {
  assert.ok(HOME.includes("export const metadata"), "home page has no metadata export");
  assert.ok(HOME.includes(`title: "${H_TITLE}"`), "home title is not the exact approved title");
});

/* Job 71 — one disclaimer under Copy letter on security-deposit-demand only. */
const LETTER = read("src/app/letters/[category]/[slug]/page.tsx");
const NOTICE = "Self-help template for informational use only. I'm Frustrated.org is not a law firm and does not give legal advice. Verify every date and amount before mailing.";
const OLD_A = "This template is for informational use only. It is not legal advice";
const OLD_B = "I&rsquo;m Frustrated dot Org publishes free legal information";

test("Job 71: exactly one disclaimer block under Copy letter on security-deposit-demand, with the exact words", () => {
  const copy = LETTER.indexOf('label="Copy letter"');
  assert.ok(copy > 0, "Copy letter button missing");
  assert.equal(LETTER.split(NOTICE).length - 1, 1, "approved notice must appear exactly once");
  const n = LETTER.indexOf(NOTICE);
  assert.ok(n > copy, "notice must sit under Copy letter");
  assert.ok(LETTER.includes('"security-deposit-demand"'), "notice must be scoped to security-deposit-demand");
  const a = LETTER.indexOf(OLD_A), b = LETTER.indexOf(OLD_B);
  assert.ok(a > n && b > n, "old disclaimers must sit after the notice, in the other branch");
  assert.ok(LETTER.slice(n, a).includes(": ("), "old disclaimers must be the else branch of the single-notice test");
});

test("Job 71 positive control: the two old disclaimers still exist for every other letter", () => {
  assert.ok(LETTER.includes(OLD_A) && LETTER.includes(OLD_B));
});
