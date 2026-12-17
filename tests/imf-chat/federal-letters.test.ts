// IFDO unit 3 (NO-GATING 12-17): federal letters behind IMF_FEDERAL_LETTERS=1. Off by default.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickFederalCard, federalLetter } from "../../src/lib/imf-chat/federal-letters";
import { composeLetter, letterProblems, type ComposeIn } from "../../src/lib/imf-chat/compose";
import { FEDERAL_CARDS } from "../../src/lib/imf-chat/law-cards/federal";

function input(category: string, story: string, federal: boolean): ComposeIn {
  return {
    state: "CA", category, facts: { state: "CA", category }, answers: { story },
    visitorText: story, lawyer: false, today: new Date("2026-12-17T12:00:00Z"), federal,
  };
}

test("picks the federal card that fits the category and the story", () => {
  assert.equal(pickFederalCard("credit", "A debt collector keeps calling me about a debt.")?.card.id, "FED-1692G");
  assert.equal(pickFederalCard("credit", "Equifax shows an account that is not mine.")?.card.id, "FED-1681I");
  assert.equal(pickFederalCard("credit", "There is a billing error on my card statement.")?.card.id, "FED-1666");
  assert.equal(pickFederalCard("refund", "The airline charged me a bag fee and I did not get the flight service.")?.card.id, "FED-260-4");
  assert.equal(pickFederalCard("refund", "A store will not refund my shoes."), null);
  assert.equal(pickFederalCard("deposit", "My landlord kept my deposit."), null);
});

test("every federal letter quotes its card word for word and passes the letter checks", () => {
  for (const card of Object.values(FEDERAL_CARDS)) {
    const pick = { card, demand: "Please fix this." };
    const letter = federalLetter(pick, "Something went wrong with my account.", "Acme", "December 17, 2026");
    assert.ok(letter.includes(`“${card.deadline_quote}.”`), card.id);
    if (card.penalty_quote) assert.ok(letter.includes(`“${card.penalty_quote}.”`), card.id);
    assert.ok(letter.includes(card.cite), card.id);
    assert.deepEqual(letterProblems(letter), [], card.id);
  }
});

test("composeLetter writes the federal letter only when the flag is on", async () => {
  const story = "A debt collector keeps calling me about a debt I do not owe.";
  const on = await composeLetter(input("credit", story, true), null);
  assert.equal(on.kind, "custom");
  assert.ok(on.letter?.includes("15 U.S.C. § 1692g"));
  assert.equal(on.sources[0].url, FEDERAL_CARDS["FED-1692G"].official_url);
  const off = await composeLetter(input("credit", story, false), null);
  assert.equal(off.letter?.includes("1692g") ?? false, false);
});
