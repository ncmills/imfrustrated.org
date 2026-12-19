// IFDO-REAL-VISITOR-DEFECTS-1218 (Control, 15:20): D1 forwarding, D2 closing grammar, D3 raw answers, D4 deadline (in compose).
import { test } from "node:test";
import assert from "node:assert/strict";
import { composeLetter, usableAddress, nextStepPhrase, factSentence, factsProblems, ungroundedPhrases, isBareNo, forwardingGiven } from "../../src/lib/imf-chat/compose";

const TODAY = new Date("2026-12-18T12:00:00Z");
const base = (over: Record<string, unknown> = {}, answers: Record<string, string> = {}) => ({
  state: "CA", category: "deposit", lawyer: false, today: TODAY,
  facts: { state: "CA", category: "deposit", counterparty: "Maple Court Apartments", address: "100 Example Way, Los Angeles, CA 90012", rental_address: "100 Example Way, Los Angeles, CA 90012", amount_usd: 1000, ...over },
  answers: { story: "They kept my $1,000 deposit after I moved out.", ...answers },
  visitorText: "They kept my $1,000 deposit after I moved out. 100 Example Way, Los Angeles, CA 90012. July 2026. Maple Court Apartments. No, not yet.",
} as never);

test("D1: a yes/no forwarding answer is never read out as an address", async () => {
  const r = await composeLetter(base({}, { forwarding: "No, not yet." }), null);
  assert.ok(r.letter);
  assert.equal(r.letter!.includes("forwarding address I gave you"), false, "no address sentence without an address");
  assert.equal(r.letter!.includes("No, not yet"), false);
  assert.equal(usableAddress("No, not yet."), null);
  assert.equal(usableAddress("yes"), null);
  assert.equal(usableAddress("123 Oak St, Austin TX 78701"), "123 Oak St, Austin TX 78701");
});

test("D1: a real forwarding address is still used", async () => {
  const r = await composeLetter(base({}, { forwarding: "45 Pine Rd, Denver CO 80202" }), null);
  assert.ok(r.letter!.includes("You can send it to the forwarding address I gave you (45 Pine Rd, Denver CO 80202)."));
});

test("D2: the closing reads 'I plan to' + a verb for every visitor next step", () => {
  assert.equal(nextStepPhrase("Small claims court", "x"), "file a claim in small claims court");
  assert.equal(nextStepPhrase("a complaint to your state labor agency", "x"), "file a complaint with your state labor agency");
  assert.equal(nextStepPhrase("file a claim in small claims court.", "x"), "file a claim in small claims court");
  assert.equal(nextStepPhrase("talk to a lawyer", "x"), "talk to a lawyer");
  assert.equal(nextStepPhrase("a complaint to the CFPB", "x"), "file a complaint with the CFPB");
  assert.equal(nextStepPhrase("a report to the FTC at ReportFraud.ftc.gov", "x"), "report them to the FTC at ReportFraud.ftc.gov");
  assert.equal(nextStepPhrase("Something odd", "fallback verb"), "fallback verb");
  assert.equal(nextStepPhrase(null, "fallback verb"), "fallback verb");
});

test("D2: the closing of a custom deposit letter reads 'I plan to' + a verb, with the default and with a visitor step", async () => {
  const r = await composeLetter(base({}, {}) as never, null);
  assert.equal(r.kind, "custom", "CA deposit with facts is a custom letter");
  const m = r.letter!.match(/I plan to ([^.]+)\./);
  assert.ok(m, "closing sentence present");
  assert.match(m![1], /^file a claim in small claims court$/);
  const r2 = await composeLetter(base({ next_step: "Small claims court" }) as never, null);
  assert.ok(r2.letter!.includes("I plan to file a claim in small claims court."));
  const r3 = await composeLetter(base({ next_step: "a complaint to the CFPB" }) as never, null);
  assert.ok(r3.letter!.includes("I plan to file a complaint with the CFPB."));
});

test("D3: yes/no fragments are turned into sentences or left out of the facts", () => {
  assert.equal(factSentence("deductions", "No."), "You did not send me an itemized list of deductions.");
  assert.equal(factSentence("deductions", "Yes, they sent a list"), "You sent me an itemized list of deductions.");
  assert.equal(factSentence("tried", "No one"), "I have not tried anything yet.");
  assert.equal(factSentence("forwarding", "No, not yet."), null);
  assert.equal(factSentence("story", "They kept it."), "They kept it.");
});

// D5: the poller list must not be small enough for test traffic to push a real case out (was 20).
import { PROSE_LIST_LIMIT } from "../../src/lib/imf-chat/prose-api";
test("D5: the prose poll list holds at least 100 cases, so a real case is not pushed out by test traffic", () => {
  assert.ok(PROSE_LIST_LIMIT >= 100, `PROSE_LIST_LIMIT is ${PROSE_LIST_LIMIT}`);
});

// D6: a self-introduction in the story is not a fact; the letter keeps its [Your name] blanks.
import { stripSelfIntro } from "../../src/lib/imf-chat/compose";
test("D6: the visitor's name typed in the story is stripped from the facts; the sentence about the case stays", () => {
  assert.equal(stripSelfIntro("I m Jordan Avery. They kept my deposit."), "They kept my deposit.");
  assert.equal(stripSelfIntro("I'm Jordan Avery, and they kept my deposit."), "and they kept my deposit.");
  assert.equal(stripSelfIntro("My name is Jordan Avery. They kept my deposit."), "They kept my deposit.");
  assert.equal(stripSelfIntro("They kept my deposit after I moved out."), "They kept my deposit after I moved out.");
});

// D8 (real-visitor CA run 12-18): prose must not add a fact the visitor did not give.
test("D8: prose with a word the visitor never wrote is rejected; prose built from their words passes", () => {
  const source = "They kept my full $1,000 security deposit after I moved out. I left the apartment clean and returned the keys. I emailed them on August 5, 2026 to ask for it back. They sent nothing.";
  const invented = "I moved out on July 31, 2026, and left the apartment clean. I have not yet heard from you about any damage or cleaning concerns. Please return my $1,000 deposit as I asked by email on August 5, 2026.";
  assert.ok(factsProblems(invented, source).some((p) => p === "ungrounded:damage"), "damage is not in the visitor's words");
  const grounded = "I moved out on July 31, 2026, and I left the apartment clean and returned the keys. On August 5, 2026, I emailed you to ask for my $1,000 security deposit. You kept the whole deposit and sent nothing.";
  assert.deepEqual(factsProblems(grounded, source).filter((p) => p.startsWith("ungrounded")), [], "every content word is in the visitor's words");
});

// D8 refined (16:20): natural paraphrase is not refused; an invented situation is.
test("D8 refined: ordinary paraphrase passes; an invented claim word is refused", () => {
  const source = "They kept my full $1,000 security deposit after I moved out. I left the apartment clean and returned the keys. I emailed them on August 5, 2026. They sent nothing. I called the office three times.";
  const natural = "I moved out and left the apartment clean. On August 5, 2026, I emailed you asking for my $1,000 security deposit. You sent nothing for keeping it and no itemized list, and I have not provided a forwarding address.";
  assert.deepEqual(factsProblems(natural, source), [], "paraphrase with ordinary words must pass");
  const invented = "I left the apartment clean. I have not yet heard from you about any damage or cleaning concerns, and you sent no list.";
  assert.ok(factsProblems(invented, source).includes("ungrounded:damage"), "an invented damage claim must be refused");
});

// L2 (IFDO-LETTER-READ-1218): facts the visitor wrote are under a neutral label; builder sentences speak to "you".
import { composeLetter as composeL2 } from "../../src/lib/imf-chat/compose";
test("L2: the plain letter speaks to the landlord as you, and labels the visitor's words neutrally", async () => {
  const answers = { story: "They kept my full $1,000 deposit after I moved out.", moveout: "July 31, 2026", deductions: "No, they sent nothing.", forwarding: "No, not yet.", tried: "I called the office." };
  const r = await composeL2({ state: "CA", category: "deposit", lawyer: false, today: new Date("2026-12-18T12:00:00Z"),
    facts: { state: "CA", category: "deposit", counterparty: "Maple Court Apartments", address: "45 Oak Street, Los Angeles, CA 90012", rental_address: "45 Oak Street, Los Angeles, CA 90012", amount_usd: 1000 },
    answers, visitorText: Object.values(answers).join("\n") } as never, null);
  assert.ok(r.letter);
  assert.ok(r.letter!.includes("What happened, in my words: They kept my full $1,000 deposit"), "visitor words under neutral label");
  assert.ok(r.letter!.includes("You did not send me an itemized list of deductions."), "builder sentence uses you");
  assert.equal(/\bThey did not send\b|What you told me/.test(r.letter!), false, "no landlord-as-they sentence from the builder");
});

// P2 (IFDO-PROSE-READ-1218): characterizations and non-events the visitor did not write are refused.
test("P2: the exact Texas phrases are refused unless the visitor wrote them", () => {
  const source = "My employer fired me on June 12, 2026 and never paid my final paycheck of $850. I texted the manager twice.";
  const bad = "I worked those two weeks in good faith and expected to be paid. I have received no explanation and no response.";
  const probs = ungroundedPhrases(bad, source);
  for (const ph of ["good faith", "expected to be paid", "no explanation", "no response"]) assert.ok(probs.includes(ph), ph);
  const good = "You terminated my employment on June 12, 2026, but my final paycheck of $850 has never been paid. I texted my manager twice about the missing wages.";
  assert.deepEqual(ungroundedPhrases(good, source), []);
});

// IFDO-PROSE-READ-1219: the two sentences the TX prose letter of 2026-12-18 actually wrote must be refused.
test("P2: the TX prose defect sentences are refused (no record, any response, in full)", () => {
  const source = "My employer fired me on June 12, 2026 and never paid my final paycheck of $850 for the last two weeks I worked. I texted the manager twice.";
  const bad = "Nothing in the notes indicates a reply, so I have no record of any response. I worked those two weeks in full and am owed that amount.";
  const probs = ungroundedPhrases(bad, source);
  for (const ph of ["no record", "any response", "indicates a reply", "in full"]) assert.ok(probs.includes(ph), ph);
});

// IFDO-PROSE-READ-1219 (P3): the CA sentence after a "No, not yet." forwarding answer must be refused.
test("P3: the forwarding non-event is refused when the visitor did not give it", () => {
  const source = "I moved out on July 31, 2026. I asked for the deposit back by email on August 5, 2026. No, not yet.";
  const bad = "I have not yet provided a forwarding address.";
  assert.ok(ungroundedPhrases(bad, source).includes("have not yet provided a forwarding"), "non-event refused");
  const good = "I gave them my forwarding address, 5 Oak St, Mesa, on August 6, 2026.";
  assert.deepEqual(ungroundedPhrases(good, good), [], "visitor-given address is not refused");
});

// ANSWERS-1218-J: a payment-date non-event the visitor never mentioned is refused.
test("P5: an invented payment-date non-event is refused", () => {
  const source = "My employer fired me on June 12, 2026 and never paid my final paycheck of $850. I texted the manager twice.";
  const bad = "The payment is still outstanding, and I have not received the $850 or a payment date.";
  assert.ok(ungroundedPhrases(bad, source).includes("payment date"));
});

// IFDO-TEST-EXEMPT-3 (CA rerun 21:40): an invented "any other statement" non-event is refused.
test("P6: an invented 'any other statement' non-event is refused", () => {
  const source = "I moved out on July 31, 2026 and asked for my deposit by email on August 5. They sent nothing.";
  const bad = "You have not sent me any itemized list of deductions or any other statement about why the money was withheld.";
  assert.ok(ungroundedPhrases(bad, source).includes("any other statement"));
});

// IFDO-PROSE-READ-1219 (TX rerun 20:30): the purpose sentence the visitor did not give is refused.
test("P2: an invented purpose sentence is refused", () => {
  const source = "My employer fired me on June 12, 2026 and never paid my final paycheck of $850. I texted the manager twice.";
  const bad = "I am writing to you directly so that this matter is addressed in writing.";
  const probs = ungroundedPhrases(bad, source);
  assert.ok(probs.includes("writing to you directly") && probs.includes("so that this matter"), probs.join("|"));
});

test("P2: the visitor's own words license the phrase", () => {
  const source = "I worked two weeks in good faith and expected to be paid. No one explained anything.";
  assert.deepEqual(ungroundedPhrases("I worked in good faith and expected to be paid.", source), []);
});

test("P2: factsProblems carries the phrase refusal", () => {
  const source = "My employer fired me on June 12, 2026 and never paid my final paycheck of $850. I texted the manager twice.";
  const p = "You terminated my employment on June 12, 2026. I worked those two weeks in good faith and expected to be paid for them. I texted the manager twice and have received no response.";
  const probs = factsProblems(p, source);
  assert.ok(probs.some((x) => x === "ungrounded:good faith"), JSON.stringify(probs));
});

// ANSWERS-1218-L: the redesign. (1) a bare "No" never reaches the prose model; (2) with no usable forwarding address,
// a facts paragraph that mentions forwarding is refused; (3) the exact 22:11 sentence is one of those.
test("L1: a bare No answer is recognised and an address or a real answer is not", () => {
  assert.equal(isBareNo("No, not yet."), true);
  assert.equal(isBareNo("No"), true);
  assert.equal(isBareNo("no."), true);
  assert.equal(isBareNo("No, they sent nothing."), false);
  assert.equal(isBareNo("5 Oak St, Mesa, AZ 85201"), false);
  assert.equal(forwardingGiven({ forwarding: "No, not yet." }), false);
  assert.equal(forwardingGiven({ forwarding: "5 Oak St, Mesa, AZ 85201" }), true);
});

test("L2: the exact 22:11 sentence is refused when no forwarding address was given", () => {
  const p = "I moved out on July 31, 2026, and I asked you for my full $1,000 deposit by email on August 5, 2026. I have not yet given you a forwarding address, and you have kept the deposit.";
  const src = "I moved out July 31. Asked for the deposit back by email August 5. No, not yet on the forwarding address.";
  assert.ok(factsProblems(p, src, { noForwarding: true }).includes("forwarding_without_address"));
});

test("L3: with a usable forwarding address the same guard does not refuse a forwarding mention", () => {
  const p = "I moved out on July 31, 2026, and I asked you for my full $1,000 deposit by email on August 5, 2026. You can send it to my forwarding address, 5 Oak St, Mesa, AZ 85201.";
  const probs = factsProblems(p, "forwarding address 5 Oak St, Mesa, AZ 85201", { noForwarding: false });
  assert.ok(!probs.includes("forwarding_without_address"), probs.join("|"));
});
