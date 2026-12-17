// IFDO unit 3: every federal card quote must appear, in order, in the official text snapshot (docs/superpowers/research/federal/raw).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FEDERAL_CARDS } from "../../src/lib/imf-chat/law-cards/federal";

// Run from the repo root (npm run test:imf-chat): the compiled tests live under node_modules/.cache.
const RAW = join(process.cwd(), "docs/superpowers/research/federal/raw");

function clean(s: string): string {
  return s
    .replace(/&#8217;|&rsquo;|’/g, "'").replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|“|”/g, '"')
    .replace(/&nbsp;| /g, " ").replace(/­/g, "")
    .replace(/-\n(?=[a-z])/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

function snapshotFor(id: string): string {
  const files = readdirSync(RAW).filter((f) => f.startsWith(id + "-"));
  assert.ok(files.length > 0, `no snapshot for ${id}`);
  return clean(files.map((f) => readFileSync(join(RAW, f), "utf8").split("\n\n").slice(1).join("\n\n")).join(" "));
}

test("every federal card quote appears word for word in its official snapshot", () => {
  for (const card of Object.values(FEDERAL_CARDS)) {
    const full = snapshotFor(card.id);
    for (const q of [card.deadline_quote, card.penalty_quote]) {
      if (!q) continue;
      assert.ok(full.includes(clean(q)), `${card.id}: quote not in snapshot: ${q.slice(0, 60)}`);
    }
    assert.equal(card.status, "OK");
  }
});

test("each federal card's official URL is the one its snapshot was taken from", () => {
  for (const card of Object.values(FEDERAL_CARDS)) {
    const first = readFileSync(join(RAW, readdirSync(RAW).find((f) => f.startsWith(card.id + "-"))!), "utf8").split("\n")[0];
    assert.equal(first, "URL: " + card.official_url, card.id);
  }
});
