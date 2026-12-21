// Instinct visitor test 12-20 on /letter-chat: (1) the visitor chose "none" for next steps and the letter still
// threatened small claims; (2) the address field received a whole pasted chat answer. Both must stay fixed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { composeLetter } from "../../src/lib/imf-chat/compose";
import { applyAnswer, isFieldValue, resolveNextStep, type Facts } from "../../src/lib/imf-chat/intake";

const TODAY = new Date("2026-12-20T12:00:00Z");
// The statute quote is verbatim law and may say "court"; the visitor-facing consequence is the "I plan to" sentence.
const ACTION = /small claims|I plan to|If I don't receive/i;
const input = (facts: Record<string, unknown>) => ({
  state: "CA", category: "deposit", lawyer: false, today: TODAY,
  facts: { state: "CA", category: "deposit", counterparty: "Maple Court Apartments", rental_address: "100 Example Way, Los Angeles, CA 90012", amount_usd: 1000, ...facts },
  answers: { story: "They kept my $1,000 deposit after I moved out." },
  visitorText: "They kept my $1,000 deposit after I moved out. Maple Court Apartments.",
} as never);

test("none chosen for next steps: the letter has no threat of suit or any legal action", async () => {
  assert.equal(resolveNextStep("none", "deposit"), null);
  for (const next_step of [null, undefined]) {
    const r = await composeLetter(input({ next_step }), null);
    assert.equal(r.kind, "custom");
    assert.equal(ACTION.test(r.letter!), false, `letter must carry no unasked next step (next_step=${String(next_step)})`);
  }
});

test("a chosen next step is still printed", async () => {
  const r = await composeLetter(input({ next_step: "small claims court" }), null);
  assert.ok(r.letter!.includes("I plan to file a claim in small claims court."));
});

const CHAT_ANSWER =
  "Great question! Here is what to do. You should send the letter by certified mail. **Keep a copy** of everything.\n\n1. Wait 21 days\n2. Then file in small claims.";

test("address-type fields reject a pasted chat answer and accept a real address", () => {
  for (const step of ["address", "rental_address", "tenant_mail", "forwarding", "address_more"]) {
    assert.equal(isFieldValue(step, CHAT_ANSWER), false, step);
    assert.equal(isFieldValue(step, "x".repeat(400)), false, `${step} long`);
    assert.equal(isFieldValue(step, "Should I use the old one? I moved twice."), false, `${step} question`);
  }
  assert.equal(isFieldValue("address", "123 Oak St, Austin, TX 78701"), true);
  assert.equal(isFieldValue("address", "123 Oak St.\nAustin, TX 78701"), true);
  assert.equal(isFieldValue("forwarding", "No, not yet."), true);
  assert.equal(isFieldValue("story", CHAT_ANSWER), true, "free-text steps are not limited by this check");
});

test("applyAnswer never stores a pasted chat answer as an address", () => {
  const f: Facts = applyAnswer({}, "address", CHAT_ANSWER);
  assert.equal(f.address, undefined);
  assert.equal(applyAnswer({}, "rental_address", CHAT_ANSWER).rental_address, undefined);
  assert.equal(applyAnswer({}, "address", "123 Oak St, Austin, TX 78701").address, "123 Oak St, Austin, TX 78701");
});
