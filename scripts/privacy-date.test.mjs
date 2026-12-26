// Privacy last-updated guard: the privacy page's "Last updated" date must not be earlier than the
// day the new letter-chat terms start (NEW_TERMS_FROM in src/lib/imf-chat/terms.ts), counted in
// America/New_York, the zone termsDate() uses for the same day.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pageSrc = readFileSync(join(process.cwd(), "src/app/privacy/page.tsx"), "utf8");
const termsSrc = readFileSync(join(process.cwd(), "src/lib/imf-chat/terms.ts"), "utf8");

const lastUpdatedMatch = pageSrc.match(/const LAST_UPDATED = "([^"]+)";/);
const newTermsMatch = termsSrc.match(/export const NEW_TERMS_FROM: string \| null = "([^"]+)";/);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// "December 26, 2026" -> { y: 2026, m: 12, d: 26 }, or null when it is not that shape.
const parseLongDate = (text) => {
  const hit = /^([A-Za-z]+) (\d{1,2}), (\d{4})$/.exec(text.trim());
  if (!hit) return null;
  const m = MONTHS.indexOf(hit[1]) + 1;
  if (m === 0) return null;
  return { y: Number(hit[3]), m, d: Number(hit[2]) };
};

// The New York calendar day of an ISO instant.
const newYorkDay = (iso) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "numeric", day: "numeric", timeZone: "America/New_York",
  }).formatToParts(new Date(iso));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { y: get("year"), m: get("month"), d: get("day") };
};

const dayNumber = ({ y, m, d }) => Date.UTC(y, m - 1, d);

test("the privacy page has a parseable Last updated date", () => {
  assert.ok(lastUpdatedMatch, "LAST_UPDATED constant found in src/app/privacy/page.tsx");
  assert.ok(parseLongDate(lastUpdatedMatch[1]), `"${lastUpdatedMatch[1]}" reads as a Month D, YYYY date`);
});

test("NEW_TERMS_FROM is a set ISO instant", () => {
  assert.ok(newTermsMatch, "NEW_TERMS_FROM string found in src/lib/imf-chat/terms.ts");
  assert.ok(!Number.isNaN(Date.parse(newTermsMatch[1])), "NEW_TERMS_FROM parses as a date");
});

test("the privacy Last updated date is not earlier than the new terms start day", () => {
  const updated = parseLongDate(lastUpdatedMatch[1]);
  const start = newYorkDay(newTermsMatch[1]);
  assert.ok(
    dayNumber(updated) >= dayNumber(start),
    `privacy Last updated (${lastUpdatedMatch[1]}) must be on or after the new terms start day (${MONTHS[start.m - 1]} ${start.d}, ${start.y})`,
  );
});
