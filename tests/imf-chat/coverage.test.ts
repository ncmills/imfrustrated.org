// "What this covers" (unit 1, Control 12-17): counts and state lists come from the law cards.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";
import { WAGE_CARDS } from "../../src/lib/imf-chat/law-cards/wages";
import { REFUND_CARDS } from "../../src/lib/imf-chat/law-cards/refunds";
import { coverageRows, stateName } from "../../src/lib/imf-chat/coverage";
import { STATE_NAMES } from "../../src/lib/imf-chat/intake";

const cardsFor: Record<string, Record<string, { status: string }>> = {
  deposit: DEPOSIT_CARDS,
  wages: WAGE_CARDS,
  refund: REFUND_CARDS,
};

test("each row lists exactly the states whose card is status OK", () => {
  for (const row of coverageRows()) {
    const expected = Object.entries(cardsFor[row.key])
      .filter(([, c]) => c.status === "OK")
      .map(([code]) => code)
      .sort();
    assert.deepEqual([...row.codes].sort(), expected, row.key);
    assert.ok(row.codes.length > 0, `${row.key} has states`);
  }
});

test("every covered state has a plain name (no bare code shown to a visitor)", () => {
  for (const row of coverageRows()) {
    for (const code of row.codes) {
      assert.ok(STATE_NAMES[code], `${row.key}: ${code} has no name`);
      assert.notEqual(stateName(code), code, `${row.key}: ${code} shows as its code`);
    }
  }
});

test("refund rows are only the notice-law states", () => {
  const refund = coverageRows().find((r) => r.key === "refund");
  assert.ok(refund);
  for (const code of refund.codes) assert.ok(REFUND_CARDS[code], code);
});
