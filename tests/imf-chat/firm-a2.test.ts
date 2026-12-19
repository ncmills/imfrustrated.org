// FIRM-A2 (ruling IFDO-FIRM-LETTER (1)): the intake asks the deadline and the next step.
// SYNTHETIC text only, written for these tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyAnswer, confirmLine, deadlineOffer, nextStepOptions, planNext, resolveDeadline, resolveNextStep,
  type Facts,
} from "../../src/lib/imf-chat/intake";

const TODAY = new Date(Date.UTC(2026, 10, 28, 15)); // November 28, 2026
const KNOWN: Facts = {
  state: "AZ", category: "deposit", counterparty: "Desert Sun Rentals", address: "12 Palm Rd, Tempe, AZ 85281", rental_address: "12 Palm Rd, Tempe, AZ 85281",
  amount_usd: 3000, key_dates: [{ what: "moved out", date: "October", raw: "x", year: 2025 }],
  asked: "I emailed them on November 3, 2025", forwarding: "yes", deductions: "none sent", want: "Return the deposit",
};
const STORY = "My landlord kept my whole deposit after I moved out.";
const stepOf = (n: ReturnType<typeof planNext>) => (typeof n === "string" ? n : n.step);

test("deadline: offered as today + 14 days, asked after the facts and before the confirm line", () => {
  assert.deepEqual(deadlineOffer(TODAY), { iso: "2026-12-12", shown: "December 12, 2026" });
  const n = planNext(KNOWN, { story: STORY }, "deposit", { today: TODAY });
  assert.equal(stepOf(n), "deadline");
  assert.equal((n as { prompt: string }).prompt, "Give them until December 12, 2026? Say yes, or type another date.");
});

test("deadline: yes/ok/sure accept the offered date", () => {
  for (const a of ["yes", "Yes.", "ok", "okay", "sure", "Sure!", "yep"]) assert.equal(resolveDeadline(a, TODAY), "2026-12-12", a);
});

test("deadline: a typed date is used (ISO, m/d/y, month day, month day without a year -> the next one)", () => {
  assert.equal(resolveDeadline("December 20, 2026", TODAY), "2026-12-20");
  assert.equal(resolveDeadline("12/31/2026", TODAY), "2026-12-31");
  assert.equal(resolveDeadline("2027-01-05", TODAY), "2027-01-05");
  assert.equal(resolveDeadline("January 9", TODAY), "2027-01-09");
  assert.equal(resolveDeadline("by Dec 1st", TODAY), "2026-12-01");
});

test("deadline: a decline is null; an unclear answer is undefined (one follow-up)", () => {
  for (const a of ["no", "none", "not sure", "No deadline", "skip"]) assert.equal(resolveDeadline(a, TODAY), null, a);
  for (const a of ["soon", "December", "March 3, 2020"]) assert.equal(resolveDeadline(a, TODAY), undefined, a);
  let f = applyAnswer(KNOWN, "deadline", "soon", { today: TODAY });
  assert.equal(f.deadline, undefined);
  const n = planNext(f, { story: STORY, deadline: "soon" }, "deposit", { today: TODAY });
  assert.equal(stepOf(n), "deadline_more");
  f = applyAnswer(f, "deadline_more", "whenever", { today: TODAY });
  assert.equal(f.deadline, null, "still unclear after the one follow-up -> none");
  assert.equal(stepOf(planNext(f, { story: STORY, deadline: "soon", deadline_more: "whenever" }, "deposit", { today: TODAY })), "next_step");
});

test("next step: small claims for every category; an agency only where the letter data names one", () => {
  assert.deepEqual(nextStepOptions("deposit").map((o) => o.short), ["small claims court"]);
  assert.deepEqual(nextStepOptions("repair").map((o) => o.short), ["small claims court"]);
  assert.deepEqual(nextStepOptions("other").map((o) => o.short), ["small claims court"]);
  assert.deepEqual(nextStepOptions("credit").map((o) => o.short), ["small claims court", "a complaint to the CFPB"]);
  assert.deepEqual(nextStepOptions("refund").map((o) => o.short), ["small claims court", "a report to the FTC at ReportFraud.ftc.gov"]);
  assert.deepEqual(nextStepOptions("wages").map((o) => o.short), ["small claims court", "a complaint to your state labor agency"]);
  for (const c of ["deposit", "credit", "refund", "wages", "repair", "insurance", "other"]) {
    for (const o of nextStepOptions(c)) assert.doesNotMatch(o.label, /\$\d/, "no dollar figure");
  }
  const f = { ...KNOWN, tried: "I called them twice in October 2026.", deadline: "2026-12-12" };
  const n = planNext(f, { story: STORY, deadline: "yes" }, "credit", { today: TODAY });
  assert.equal(stepOf(n), "next_step");
  assert.match((n as { prompt: string }).prompt, /1\. Take them to small claims court/);
  assert.match((n as { prompt: string }).prompt, /2\. File a complaint with the Consumer Financial Protection Bureau \(CFPB\)/);
});

test("next step: a number or the option words pick it; own text is kept; a decline is null", () => {
  assert.equal(resolveNextStep("1", "credit"), "small claims court");
  assert.equal(resolveNextStep("2.", "credit"), "a complaint to the CFPB");
  assert.equal(resolveNextStep("small claims", "deposit"), "small claims court");
  assert.equal(resolveNextStep("the CFPB one", "credit"), "a complaint to the CFPB");
  assert.equal(resolveNextStep("Post a review online", "deposit"), "Post a review online");
  for (const a of ["none", "not sure", "no", "Nope", "nothing"]) assert.equal(resolveNextStep(a, "deposit"), null, a);
  assert.equal(resolveNextStep("5", "deposit"), undefined, "a number with no option -> one follow-up");
  const f1 = applyAnswer(KNOWN, "next_step", "5", { category: "deposit" });
  assert.equal(f1.next_step, undefined);
  const f2 = applyAnswer(f1, "next_step_more", "7", { category: "deposit" });
  assert.equal(f2.next_step, null, "still unclear after the one follow-up -> none");
});

test("confirm line includes the deadline and next step when set, nothing when declined", () => {
  const base = { ...KNOWN, key_dates: [] };
  assert.equal(confirmLine({ ...base, deadline: "2026-12-12", next_step: "small claims court" }),
    "So far: Desert Sun Rentals, Arizona, a $3,000 deposit; deadline December 12, 2026; next step: small claims court. Fix anything that's wrong.");
  assert.equal(confirmLine({ ...base, deadline: null, next_step: null }),
    "So far: Desert Sun Rentals, Arizona, a $3,000 deposit. Fix anything that's wrong.");
  assert.equal(stepOf(planNext({ ...KNOWN, deadline: null, next_step: null }, { story: STORY, deadline: "no", next_step: "no" }, "deposit", { today: TODAY })), "confirm");
});

// ---- review fixes (REVIEW-1325 ifdo74-76): yes, refusals, business names, a passed offer
import { resolveNextStep as rns, isNameLike as nl } from "../../src/lib/imf-chat/intake";
import { offerBase as ob } from "../../src/lib/imf-chat/case-api";

test("next step: yes picks the only option; with several it is unclear; refusing court is not picking it", () => {
  assert.equal(rns("yes", "deposit"), "small claims court");
  assert.equal(rns("ok", "credit"), undefined);
  assert.equal(rns("I won't go to court", "deposit"), undefined);
  assert.equal(rns("not small claims", "credit"), undefined);
  assert.equal(rns("1", "credit"), "small claims court");
});

test("names: a business form or a hyphenated brand is a name; how-I-asked text is not", () => {
  for (const s of ["We Buy Houses LLC", "Pay-Less Shoes", "Law Offices of Smith Jones and Brown LLP", "Contact Realty", "Acme Property Management Inc."]) assert.equal(nl(s), true, s);
  for (const s of ["Emailed and called", "Emailed them LLC", "they won't pay"]) assert.equal(nl(s), false, s);
});

test("deadline offer: a resumed case whose offer has passed counts from today, never a past date", () => {
  const story = [{ step: "story", text: "x", at: new Date(Date.UTC(2026, 10, 1, 12)).toISOString() }] as never;
  assert.equal(ob(story, Date.UTC(2026, 10, 2, 9)), Date.UTC(2026, 10, 1, 12));
  assert.equal(ob(story, Date.UTC(2026, 10, 21, 9)), Date.UTC(2026, 10, 21));
});
