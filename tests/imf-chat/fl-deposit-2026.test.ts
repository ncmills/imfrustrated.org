// FLFIX: the Florida deposit card quotes Fla. Stat. s. 83.49(3)(a) as amended by ch. 2025-16 (2026 official page).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";

const FL_DEADLINE =
  "Upon the vacating of the premises for termination of the rental agreement, if the landlord does not intend to impose a claim on the security deposit, the landlord must return the security deposit, together with interest if otherwise required, within 15 days after the termination of the rental agreement. If the landlord intends to impose a claim on the deposit, the landlord must, within 30 days after the termination of the rental agreement, provide the tenant written notice by certified mail to the tenant\u2019s last known mailing address or by e-mail in accordance with s. 83.505 of his or her intention to impose a claim on the deposit and the reason for imposing the claim.";
const FL_PENALTY =
  "If the landlord fails to give the required written notice within the 30-day period, he or she forfeits the right to impose a claim upon the security deposit and may not seek a setoff against the deposit but may file an action for damages after returning the security deposit to the tenant.";

// Newest statute year the test is told about, per state. Add a state here when a card pins a versioned statute URL.
const NEWEST_STATUTE_YEAR: Record<string, number> = { FL: 2026 };

test("FL deposit card quotes the 2026 text of 83.49(3)(a) exactly", () => {
  const fl = DEPOSIT_CARDS.FL;
  assert.equal(fl.deadline_quote, FL_DEADLINE);
  assert.equal(fl.penalty_quote, FL_PENALTY);
  assert.equal(fl.deadline_days, 15);
});

test("FL deposit card links the 2026 official page", () => {
  const fl = DEPOSIT_CARDS.FL;
  assert.equal(fl.official_url, "https://www.flsenate.gov/Laws/Statutes/2026/0083.49");
  assert.equal(fl.penalty_url, "https://www.flsenate.gov/Laws/Statutes/2026/0083.49");
});

test("no card pins a statute year older than the newest year this test knows for its state", () => {
  for (const [st, newest] of Object.entries(NEWEST_STATUTE_YEAR)) {
    const card = DEPOSIT_CARDS[st];
    for (const url of [card.official_url, card.penalty_url]) {
      const m = /\/Statutes\/(\d{4})\//.exec(url ?? "");
      if (!m) continue;
      assert.ok(Number(m[1]) >= newest, `${st}: card pins ${m[1]}, newest known is ${newest}: ${url}`);
    }
  }
});
