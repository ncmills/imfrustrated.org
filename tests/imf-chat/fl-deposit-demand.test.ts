// Job 6 (owner ruling 2026-12-24): the Florida deposit demand is one sentence; every other state keeps the general demand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { composeLetter, type ComposeIn } from "../../src/lib/imf-chat/compose";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";

const FL = (amount: string) => `Please return my ${amount}.`;
const GENERAL = (amount: string) => `Please return ${amount}, or send me a written, itemized list of any deductions together with the rest of the deposit.`;
const AFTER = "You can send it to the forwarding address I gave you (5 Oak St, Mesa). If I don't receive it, I plan to file a claim in small claims court.";

function input(state: string, amount: number | null): ComposeIn {
  const answers = { story: "I moved out on March 3 and they kept my deposit.", forwarding: "5 Oak St, Mesa" };
  return {
    state, category: "deposit",
    facts: { counterparty: "Desert Sun Rentals", ...(amount != null ? { amount_usd: amount } : {}) },
    answers, visitorText: Object.values(answers).join("\n"), lawyer: false, today: new Date(Date.UTC(2026, 11, 24, 17)),
  };
}
const demandOf = async (state: string, amount: number | null) => {
  const r = await composeLetter(input(state, amount), null);
  assert.equal(r.kind, "custom", state);
  return r.letter!.split("\n\n").find((p) => p.startsWith("Please return"));
};

test("Florida deposit demand reads exactly as approved", async () => {
  assert.equal(await demandOf("FL", 1200), `${FL("$1,200 security deposit")} ${AFTER}`);
});

test("Florida with no amount keeps the full-deposit wording", async () => {
  assert.equal(await demandOf("FL", null), `${FL("full security deposit")} ${AFTER}`);
});

test("Florida demand never contains itemized, forfeit or within 30 days", async () => {
  for (const amount of [1200, null]) {
    const d = (await demandOf("FL", amount)) ?? "";
    for (const word of ["itemized", "forfeit", "within 30 days"]) assert.ok(!d.includes(word), `${word} in: ${d}`);
  }
});

test("every other state with a deposit card keeps the general demand", async () => {
  const others = Object.keys(DEPOSIT_CARDS).filter((s) => s !== "FL" && DEPOSIT_CARDS[s].status === "OK");
  assert.ok(others.length > 20);
  for (const s of others) {
    assert.equal(await demandOf(s, 1200), `${GENERAL("my $1,200 security deposit")} ${AFTER}`, s);
    assert.equal(await demandOf(s, null), `${GENERAL("my full security deposit")} ${AFTER}`, s);
  }
});
