// IF-03: the deposit FAQ must agree with 765 ILCS 710/1 (ilga.gov, read 2026-12-28).
// No statement sent -> full deposit within 45 days. The second 30 days is only for receipts after an estimate.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/data/letters/landlord.ts", import.meta.url), "utf8");

test("Illinois FAQ sentence gives 45 days, not '30 more to refund the balance'", () => {
  assert.doesNotMatch(src, /30 more to refund the balance/);
  assert.match(src, /Illinois is 30 days to send the itemized statement, and 45 days to refund the full deposit if none is sent\./);
});
