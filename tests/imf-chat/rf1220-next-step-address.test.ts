// RF1220-FIX-IFDO-LETTER: (1) the letter carries only a next step the visitor chose; (2) address fields take only address-shaped input.
import { test } from "node:test";
import assert from "node:assert/strict";
import { composeLetter, nextStepPhrase, usableAddress } from "../../src/lib/imf-chat/compose";
import { applyAnswer, isAddressShaped, planNext, type Facts } from "../../src/lib/imf-chat/intake";

const TODAY = new Date("2026-12-18T12:00:00Z");
const ADDR = "100 Example Way, Los Angeles, CA 90012";
const PASTED = "Thanks for the details. Here is what I understand so far: your landlord kept the deposit after you moved out in July 2026 and has not sent an itemized list. Under California law they have 21 days. Do you want me to continue with 100 Example Way?";
const base = (over: Record<string, unknown> = {}) => ({
  state: "CA", category: "deposit", lawyer: false, today: TODAY,
  facts: { state: "CA", category: "deposit", counterparty: "Maple Court Apartments", address: ADDR, rental_address: ADDR, amount_usd: 1000, ...over },
  answers: { story: "They kept my $1,000 deposit after I moved out." },
  visitorText: `They kept my $1,000 deposit after I moved out. ${ADDR}. July 2026. Maple Court Apartments.`,
} as never);

test("next step declined (none): no threat, no 'I plan to' sentence, in the custom deposit letter", async () => {
  const r = await composeLetter(base({ next_step: null }), null);
  assert.equal(r.kind, "custom");
  assert.equal(/small claims|I plan to|\bsue\b|small-claims/i.test(r.letter!), false, String(r.letter));
});
test("next step never asked (undefined): same, nothing the visitor did not choose", async () => {
  const r = await composeLetter(base({}), null);
  assert.equal(/small claims|I plan to/i.test(r.letter!), false);
});
test("refund and wages letters also drop the default threat when declined", async () => {
  for (const [category, state] of [["refund", "CA"], ["wages", "CA"]] as const) {
    const r = await composeLetter({ ...(base({ next_step: null }) as object), category, state, facts: { state, category, counterparty: "Acme Co", amount_usd: 500, next_step: null } } as never, null);
    assert.ok(r.letter, String(category));
    assert.equal(/small claims|I plan to/i.test(r.letter!), false, `${category}: ${r.letter}`);
  }
});
test("a chosen next step still appears", async () => {
  const r = await composeLetter(base({ next_step: "small claims court" }), null);
  assert.ok(r.letter!.includes("I plan to file a claim in small claims court."));
});
test("a typed step that maps to nothing is dropped, not replaced by small claims", async () => {
  assert.equal(nextStepPhrase("Something odd"), null);
  assert.equal(nextStepPhrase(null), null);
  assert.equal(nextStepPhrase(undefined), null);
  const r = await composeLetter(base({ next_step: "Something odd" }), null);
  assert.equal(/small claims|I plan to/i.test(r.letter!), false);
});

test("address fields take address-shaped input only", () => {
  assert.equal(isAddressShaped(ADDR), true);
  assert.equal(isAddressShaped("45 Pine Rd, Denver CO 80202"), true);
  assert.equal(isAddressShaped("PO Box 12, Austin TX 78701"), true);
  assert.equal(isAddressShaped(PASTED), false);
  assert.equal(isAddressShaped("yes"), false);
  assert.equal(isAddressShaped(""), false);
  assert.equal(isAddressShaped("x ".repeat(100) + "12"), false);
  assert.equal(isAddressShaped("line one 12\nline two\nline three\nline four"), false);
});
test("a pasted chat answer is not stored as address, rental address or tenant mail; a real one is", () => {
  const f0: Facts = { state: "CA", category: "deposit" };
  for (const key of ["address", "rental_address", "tenant_mail"] as const) {
    assert.equal(applyAnswer(f0, key, PASTED)[key], undefined, key);
    assert.equal(applyAnswer(f0, key + "_more", PASTED)[key], undefined, key + "_more");
    assert.equal(applyAnswer(f0, key, ADDR)[key], ADDR, key);
  }
  // the follow-up appends only when the pasted text is address-shaped
  const f1 = applyAnswer(f0, "address", "100 Example Way");
  assert.equal(applyAnswer(f1, "address_more", PASTED).address, "100 Example Way");
  assert.equal(applyAnswer(f1, "address_more", "Los Angeles, CA 90012").address, "100 Example Way. Los Angeles, CA 90012");
});
test("a pasted answer leaves the step open: it is asked again", () => {
  const STORY = "they kept my deposit after I moved out in July";
  const f = applyAnswer({ state: "CA", category: "deposit", counterparty: "Maple Court" }, "address", PASTED);
  const n = planNext(f, { story: STORY, address: PASTED }, "deposit", { today: TODAY });
  assert.equal(typeof n === "string" ? n : n.step, "address_more");
});
test("usableAddress (forwarding) rejects a pasted paragraph", () => {
  assert.equal(usableAddress(PASTED), null);
  assert.equal(usableAddress(ADDR), ADDR);
});
test("a stored pasted rental address never reaches the letter (grandfathered rows)", async () => {
  const r = await composeLetter(base({ rental_address: PASTED, address: PASTED }), null);
  assert.equal(r.letter!.includes("Thanks for the details"), false);
});
