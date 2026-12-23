import { test } from "node:test";
import assert from "node:assert/strict";
import { composeLetter, factsProblems, letterProblems, strayFacts, templateFor, type ComposeIn } from "../../src/lib/imf-chat/compose";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";

const CARD = {
  state: "ZZ", status: "OK" as const, cite: "Test Code § 1", official_url: "https://example.gov/1",
  deadline_days: 14, deadline_quote: "The landlord shall return the deposit within 14 days.",
  penalty_cite: "Test Code § 2", penalty_url: "https://example.gov/2", penalty_quote: "A landlord who fails pays double.",
  verified_at: "2026-12-14",
};

function input(over: Partial<ComposeIn> = {}): ComposeIn {
  const answers = { story: "I moved out of 12 Palm Rd on March 3 and they kept my $1,200 deposit.", asked: "Emailed on March 20", forwarding: "5 Oak St, Mesa" };
  return {
    state: "ZZ", category: "deposit",
    facts: { counterparty: "Desert Sun Rentals", amount_usd: 1200, address: "12 Palm Rd" },
    answers, visitorText: Object.values(answers).join("\n"), lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)),
    ...over,
  };
}

test("no card for the state -> closest library template, brackets kept for the visitor", async () => {
  const r = await composeLetter(input({ state: "QQ" }), null);
  assert.equal(r.kind, "template");
  assert.match(r.letter!, /\[/);
  assert.match(r.sources[0].url, /^https:\/\/imfrustrated\.org\/letters\/landlord\/security-deposit-demand$/);
});

test("insurance / other -> no letter, the fixed line", () => {
  assert.equal(templateFor("insurance").kind, "none");
  assert.equal(templateFor("other").letter, null);
});

test("card present, no model -> custom letter with the quote pasted word for word and only signature brackets", async () => {
  DEPOSIT_CARDS.ZZ = CARD;
  try {
    const r = await composeLetter(input(), null);
    assert.equal(r.kind, "custom");
    assert.equal(r.facts_by, "plain");
    assert.ok(r.letter!.includes(`"${CARD.deadline_quote}"`));
    assert.ok(r.letter!.includes(`"${CARD.penalty_quote}"`));
    assert.deepEqual(letterProblems(r.letter!), []);
    assert.match(r.letter!, /\$1,200 security deposit/);
    assert.doesNotMatch(r.letter!, /December 28, 2026/);  // D4: no date the visitor did not give, so no date sentence
    assert.deepEqual(r.sources.map((s) => s.url), [CARD.official_url, CARD.penalty_url]);
  } finally {
    delete DEPOSIT_CARDS.ZZ;
  }
});

test("model output with an invented number or a law cite is rejected twice -> plain facts, still a letter", async () => {
  DEPOSIT_CARDS.ZZ = CARD;
  let calls = 0;
  try {
    const r = await composeLetter(input(), async () => { calls++; return "I paid you $1,500 on April 9 and under Civil Code section 5 you owe me more than enough words here to pass length."; });
    assert.equal(calls, 2);
    assert.equal(r.facts_by, "plain");
    assert.equal(r.kind, "custom");
  } finally {
    delete DEPOSIT_CARDS.ZZ;
  }
});

test("clean model output is used", async () => {
  DEPOSIT_CARDS.ZZ = CARD;
  const good = "I rented 12 Palm Rd from you and moved out on March 3. You still have my $1,200 deposit. I emailed you on March 20 asking for it back and gave you my forwarding address, 5 Oak St, Mesa, but I have not received the deposit or any list of deductions.";
  try {
    const r = await composeLetter(input(), async () => good);
    assert.equal(r.facts_by, "model");
    assert.ok(r.letter!.includes(good));
  } finally {
    delete DEPOSIT_CARDS.ZZ;
  }
});

test("checks: strays, brackets, law words", () => {
  assert.deepEqual(strayFacts("I paid $1,200 on March 3", "deposit 1200, moved march 3"), []);
  assert.deepEqual(strayFacts("I paid $900 in April", "deposit 1200 march 3"), ["900", "april"]);
  assert.ok(factsProblems("Under Cal. Civ. Code § 1950.5 you must pay [amount] now please thanks ok sure fine yes go", "x").includes("bracket"));
  assert.ok(letterProblems("Dear [Landlord Name]:").length === 1);
  assert.deepEqual(letterProblems("Sincerely,\n[Your name]\n[Your phone or email]"), []);
});

test("wages: a state with a card gets a custom final-pay letter; no card (FL) -> final paycheck template", async () => {
  const answers = { story: "They fired me on November 20 and never paid my last week, $340.", tried: "Emailed twice", ended: "yes" };
  const base = { category: "wages", facts: { counterparty: "Mulberry Cleaners", amount_usd: 340 }, answers, visitorText: Object.values(answers).join("\n"), lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)) };
  const r = await composeLetter({ ...base, state: "WA" }, null);
  assert.equal(r.kind, "custom");
  assert.match(r.letter!, /Re: My unpaid final wages/);
  assert.match(r.letter!, /RCW 49\.48\.010/);
  assert.match(r.letter!, /Please pay me the \$340 you owe me\./);  // D4: no visitor date
  assert.doesNotMatch(r.letter!, /I plan to/, "RF1220: no default next step when the visitor chose none");
  assert.deepEqual(letterProblems(r.letter!), []);
  const t = await composeLetter({ ...base, state: "FL" }, null);
  assert.equal(t.kind, "template");
  assert.match(t.sources[0].url, /final-paycheck-demand$/);
});

test("wages: visitor says the job has NOT ended -> library template, not the final-pay letter", async () => {
  const answers = { story: "They fired my coworker; my boss has not paid me two weeks of overtime, $500.", ended: "no" };
  const r = await composeLetter({ category: "wages", state: "WA", facts: { counterparty: "Acme", amount_usd: 500 }, answers, visitorText: answers.story, lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)) }, null);
  assert.equal(r.kind, "template");
});

test("letter date is the visitor's local date: 9 pm Pacific on Dec 14 is still Dec 14", async () => {
  const answers = { story: "They fired me on November 20 and never paid my last week, $340.", ended: "yes" };
  const r = await composeLetter({ category: "wages", state: "WA", facts: { counterparty: "Acme", amount_usd: 340 }, answers, visitorText: answers.story, lawyer: false, today: new Date(Date.UTC(2026, 11, 15, 5)) }, null);
  assert.match(r.letter!, /^December 14, 2026\n/);
  assert.doesNotMatch(r.letter!, /by December 28, 2026/);  // D4: no visitor date, no date sentence
  assert.match(r.letter!, /Please pay me the \$340 you owe me\./);
});

test("refund: notice-law state (MA) gets a 93A demand with a 30-day response date; other states get the library letter", async () => {
  const answers = { story: "I paid $250 on November 2 for a class that was cancelled, and they refuse to refund me.", unfair: "Yes" };
  const base = { category: "refund", facts: { counterparty: "Acme Studio", amount_usd: 250 }, answers, visitorText: answers.story, lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)) };
  const r = await composeLetter({ ...base, state: "MA" }, null);
  assert.equal(r.kind, "custom");
  assert.match(r.letter!, /This letter is the written demand that M\.G\.L\. c\. 93A, § 9 requires before I can sue\./);
  assert.match(r.letter!, /Please refund me \$250\./);  // D4: no visitor date
  const dated = await composeLetter({ ...base, state: "MA", facts: { ...base.facts, deadline: "2027-01-13" } } as never, null);
  assert.match(dated.letter!, /Please refund me \$250 by January 13, 2027\./);  // a date the visitor gave is used
  assert.deepEqual(letterProblems(r.letter!), []);
  const t = await composeLetter({ ...base, state: "NY" }, null);
  assert.equal(t.kind, "template");
});

test("refund: visitor does not say unfair -> library letter, never the unfair-practice sentence", async () => {
  const answers = { story: "I paid $250 on November 2 for a class that was cancelled.", unfair: "not sure" };
  const r = await composeLetter({ category: "refund", state: "MA", facts: { counterparty: "Acme", amount_usd: 250 }, answers, visitorText: answers.story, lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)) }, null);
  assert.equal(r.kind, "template");
});

test("intake asks the yes/no only where a state-law letter exists", async () => {
  const { planNext } = await import("../../src/lib/imf-chat/intake");
  const answered = { story: "They fired me and kept my last check of $340 on November 20, 2026.", counterparty: "Acme", amount: "340", dates: "November 20, 2026", want: "pay me in full", tried: "emailed them twice" };
  const facts = { state: "WA", category: "wages", counterparty: "Acme", amount_usd: 340, key_dates: [{ what: "x", date: "November 20, 2026", raw: "", year: 2026 }] };
  const wa = planNext(facts as never, answered, "wages", { category: "wages" });
  assert.equal(typeof wa === "object" && wa.step, "ended");
  const fl = planNext({ ...facts, state: "FL" } as never, answered, "wages", { category: "wages" });
  assert.notEqual(typeof fl === "object" && fl.step, "ended");
});

// IFDO-IN-MAIL-1219: with no forwarding address, the visitor's own mailing address (tenant_mail) fills the Indiana notice line.
test("IN letter uses the visitor's own mailing address when no forwarding address was given", async () => {
  const r = await composeLetter(input({ state: "IN", answers: { story: "They kept my deposit.", asked: "Emailed on March 20", forwarding: "no", tenant_mail: "9 Pine Rd, Gary, IN 46401" }, visitorText: "They kept my deposit. Emailed on March 20. 9 Pine Rd, Gary, IN 46401" }), null);
  assert.ok(r.letter, "letter built");
  assert.match(r.letter!, /written notice of my mailing address under that section: 9 Pine Rd, Gary, IN 46401\./);
});

// ANSWERS-1218-I (IN): the Indiana letter quotes 32-31-3-12, says it is the written notice, and carries the mailing address.
test("IN deposit letter quotes the mailing-address notice and states the visitor's mailing address", async () => {
  const card = DEPOSIT_CARDS.IN;
  assert.ok(card, "IN card present");
  assert.match(card.notice_quote ?? "", /not liable under this chapter until the tenant supplies the landlord in writing with a mailing address/);
  const r = await composeLetter(input({ state: "IN", answers: { story: "They kept my deposit.", asked: "Emailed on March 20", forwarding: "5 Oak St, Mesa" }, visitorText: "They kept my deposit. Emailed on March 20. 5 Oak St, Mesa" }), null);
  assert.ok(r.letter, "letter built");
  assert.match(r.letter!, /written notice of my mailing address under that section: 5 Oak St, Mesa\./);
  assert.match(r.letter!, /not liable under this chapter until the tenant supplies/);
});

// ANSWERS-1219-O: the refund letter states the written-demand requirement once (in the preamble), not twice.
test("refund: MA letter states the written-demand requirement once", async () => {
  const answers = { story: "I paid $250 on November 2 for a class that was cancelled, and they refuse to refund me.", unfair: "Yes" };
  const r = await composeLetter({ category: "refund", state: "MA", facts: { counterparty: "Acme Studio", amount_usd: 250 }, answers, visitorText: answers.story, lawyer: false, today: new Date(Date.UTC(2026, 11, 14, 17)) }, null);
  const text = r.letter ?? "";
  assert.equal((text.match(/requires before I can sue|before a consumer can sue/g) ?? []).length, 1);
});

// ANSWERS-1219-P (1): the Re line and "I rented" use the rental address; the landlord's mailing address is not in the Re line.
test("deposit: Re line and I-rented sentence use the rental address, not the landlord's mailing address", async () => {
  const r = await composeLetter(input({
    state: "IN",
    facts: { counterparty: "Harbor Point Apartments", amount_usd: 1200, address: "77 Lake Shore Drive, Gary", rental_address: "9 Pine Road, Gary, IN 46401" },
    answers: { story: "They kept my deposit.", asked: "Emailed on March 20", forwarding: "no", rental_address: "9 Pine Road, Gary, IN 46401" },
    visitorText: "They kept my deposit. Emailed on March 20. 9 Pine Road, Gary, IN 46401",
  }), null);
  const text = r.letter ?? "";
  assert.match(text, /^Re: Return of my security deposit for 9 Pine Road, Gary, IN 46401/m);
  assert.doesNotMatch(text.split("\n").find((l) => l.startsWith("Re:")) ?? "", /77 Lake Shore/);
  assert.doesNotMatch(text, /77 Lake Shore/);
});

test("deposit: with no rental address the Re line carries no address", async () => {
  const r = await composeLetter(input({
    state: "IN",
    facts: { counterparty: "Harbor Point Apartments", amount_usd: 1200, address: "77 Lake Shore Drive, Gary" },
    answers: { story: "They kept my deposit.", asked: "Emailed on March 20", forwarding: "no" },
    visitorText: "They kept my deposit. Emailed on March 20.",
  }), null);
  const re = (r.letter ?? "").split("\n").find((l) => l.startsWith("Re:")) ?? "";
  assert.doesNotMatch(re, /77 Lake Shore/);
});
