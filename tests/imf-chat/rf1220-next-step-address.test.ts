// RF1220-FIX-IFDO-LETTER: (1) the letter carries only a next step the visitor chose; (2) address fields take only address-shaped input.
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyAnswer, isAddressShaped, planNext, type Facts } from "../../src/lib/imf-chat/intake";

const TODAY = new Date("2026-12-18T12:00:00Z");
const ADDR = "100 Example Way, Los Angeles, CA 90012";
const PASTED = "Thanks for the details. Here is what I understand so far: your landlord kept the deposit after you moved out in July 2026 and has not sent an itemized list. Under California law they have 21 days. Do you want me to continue with 100 Example Way?";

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
