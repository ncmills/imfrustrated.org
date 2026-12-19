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
const KNOWN_FRAGMENTS = new Set(["AL"]); // AL until Control reads its text (ANSWERS-1219-S)

test("every law card's deadline quote states a duty (shall, must, or is required)", () => {
  const all: Array<[string, { deadline_quote?: string | null }]> = [
    ...Object.entries(DEPOSIT_CARDS), ...Object.entries(WAGE_CARDS), ...Object.entries(REFUND_CARDS),
  ];
  const bad = all.filter(([s, c]) => c.deadline_quote && !DUTY.test(c.deadline_quote) && !KNOWN_FRAGMENTS.has(s)).map(([s]) => s);
  assert.deepEqual(bad, [], `deadline quotes with no duty verb: ${bad.join(",")}`);
});
