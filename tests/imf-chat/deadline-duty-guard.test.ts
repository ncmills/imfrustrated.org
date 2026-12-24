// ANSWERS-1219-N: a deadline quote must carry a verb of duty (shall, must, is required), or it is a fragment that
// names no duty. Runs over every law card (deposit, wages, refunds).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";
import { WAGE_CARDS } from "../../src/lib/imf-chat/law-cards/wages";
import { REFUND_CARDS } from "../../src/lib/imf-chat/law-cards/refunds";

const DUTY = /\b(shall|must|is required|due and payable)\b/i;

// Cards already on main whose deadline quote is a fragment with no duty verb (found 12-19 by this guard). They are
// listed, not fixed here: each needs the official statute re-read (Control). A NEW card, or one of these changed to
// another fragment, fails the test.
const KNOWN_FRAGMENTS = new Set<string>(); // AL left this list with its full 35-9A-201(b), (c) quote

test("every law card's deadline quote states a duty (shall, must, or is required)", () => {
  const all: Array<[string, { deadline_quote?: string | null }]> = [
    ...Object.entries(DEPOSIT_CARDS), ...Object.entries(WAGE_CARDS), ...Object.entries(REFUND_CARDS),
  ];
  const bad = all.filter(([s, c]) => c.deadline_quote && !DUTY.test(c.deadline_quote) && !KNOWN_FRAGMENTS.has(s)).map(([s]) => s);
  assert.deepEqual(bad, [], `deadline quotes with no duty verb: ${bad.join(",")}`);
});

test("Alabama: the deadline quote is 35-9A-201 (b) and (c), from their first words to their last", () => {
  const q = DEPOSIT_CARDS.AL.deadline_quote ?? "";
  assert.ok(q.startsWith("(b) Upon termination of the tenancy, money held by the landlord as security"), q.slice(0, 80));
  assert.ok(q.endsWith("shall provide the tenant an itemized list of amounts withheld."), q.slice(-80));
});
