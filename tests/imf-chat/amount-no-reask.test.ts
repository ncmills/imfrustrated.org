// IFDO-CHAT (FIX-EVERYTHING-1202 item 20): the chat must never ask for the amount twice.
// Nick's own test: the amount was already given, and the chat asked for it again. Two paths did it:
// (1) the story named the amount without a "$"/"dollars" marker ("kept my 1,200 deposit", "owes me
//     1200"), so the story pass dropped it and the amount step asked; (2) an amount-step answer in a
//     format the parser missed ("US$1,200", "USD1200") read as thin, so amount_more asked again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { parseAmount, rulesExtract } from "../../src/lib/imf-chat/intake";
import { fakeStore } from "./fake-store";

const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_BETA_TOKEN: "beta-tok", SIGNAL_TEST_SECRET: "sn-secret", IMF_CHAT_IP_SALT: "salt-1" };

function harness() {
  let now = Date.UTC(2026, 10, 1, 12);
  const store = fakeStore(() => now);
  const call = (body: unknown) => {
    const h: Record<string, string> = { "x-imf-beta": "beta-tok" };
    const req: ApiIn = { body, ip: "203.0.113.9", header: (n) => h[n.toLowerCase()] ?? null };
    return handleCasePost(req, store, ENV, now);
  };
  const turn = (token: string, step: string, value?: unknown) => call({ action: "turn", token, step, value });
  const start = async (category: string) => {
    const r = await call({ action: "create", disclaimer_v: "d1" });
    now += 4000;
    const t = r.body.token as string;
    assert.equal((await turn(t, "state", "CA")).status, 200);
    assert.equal((await turn(t, "safety", { danger: false, deadline: false, lawyer: false })).status, 200);
    assert.equal((await turn(t, "category", category)).status, 200);
    return t;
  };
  /** Answers every question with a fixed reply until submit; returns the steps asked, in order. */
  const drive = async (t: string, first: { step: string; value: string }, replies: Record<string, string>) => {
    const asked: string[] = [];
    let r = await turn(t, first.step, first.value);
    for (let i = 0; i < 30; i++) {
      assert.equal(r.status, 200, JSON.stringify(r.body));
      const next = r.body.next as { step: string } | undefined;
      if (!next || next.step === "submit") break;
      asked.push(next.step);
      const base = next.step.replace(/_more$/, "");
      r = await turn(t, next.step, replies[next.step] ?? replies[base] ?? "yes");
    }
    return asked;
  };
  return { store, start, drive, turn };
}

const DEPOSIT_REPLIES = {
  counterparty: "Acme Rentals LLC", address: "12 Palm Rd, Fresno, CA 93701", rental_address: "12 Palm Rd, Fresno, CA 93701", moveout: "October 3, 2026",
  asked: "I emailed them on October 20, 2026", forwarding: "yes", deductions: "none", want: "Return my deposit",
  dates: "October 3, 2026", tried: "I emailed them twice", deadline: "yes", next_step: "1", confirm: "yes",
  amount: "$1,200",
};

const amountAsks = (asked: string[]) => asked.filter((s) => s === "amount" || s === "amount_more");

// Fixture: Nick's exchange. The story names the amount with no "$"; the chat must not ask for it.
for (const story of [
  "My landlord Acme Rentals LLC kept my 1,200 deposit after I moved out.",
  "Acme Rentals LLC kept my security deposit of 1200 and never sent an itemized list.",
  "My landlord owes me 1200 from my deposit.",
  "My deposit was 1,200 and they kept all of it.",
]) {
  test(`fixture: amount in the story (${story}) -> the amount is never asked`, async () => {
    const h = harness();
    const t = await h.start("deposit");
    const asked = await h.drive(t, { step: "story", value: story }, DEPOSIT_REPLIES);
    assert.deepEqual(amountAsks(asked), [], `asked: ${asked.join(",")}`);
    assert.equal([...h.store.cases.values()][0].amount_usd, 1200);
  });
}

// The amount step asks once; any common format is a full answer (no "Roughly how much?" re-ask).
for (const answer of [
  "$1,200", "1200", "1,200", "1200 dollars", "$1,200.00", "1.2k", "$1.2K", "about twelve hundred dollars",
  "1200 USD", "USD 1200", "USD1200", "US$1,200", "roughly 1200 bucks", "It was 1200.", "1200$", "$ 1,200",
]) {
  test(`amount step answered "${answer}" -> asked exactly once, amount_usd = 1200`, async () => {
    const h = harness();
    const t = await h.start("deposit");
    const asked = await h.drive(t, { step: "story", value: "My landlord kept my whole deposit after I moved out." },
      { ...DEPOSIT_REPLIES, amount: answer, amount_more: "1200" });
    assert.deepEqual(amountAsks(asked), ["amount"], `asked: ${asked.join(",")}`);
    assert.equal([...h.store.cases.values()][0].amount_usd, 1200);
  });
}

test("generic category: amount given in the story is not asked again", async () => {
  const h = harness();
  const t = await h.start("refund");
  const asked = await h.drive(t, { step: "story", value: "Acme Electronics LLC owes me a refund of 1200 for a broken TV." },
    { counterparty: "Acme Electronics LLC", want: "Refund me", dates: "October 3, 2026", tried: "I called", deadline: "yes", next_step: "1", confirm: "yes" });
  assert.deepEqual(amountAsks(asked), [], `asked: ${asked.join(",")}`);
});

test("a redraft (confirm correction) keeps the amount; it is not asked again", async () => {
  const h = harness();
  const t = await h.start("deposit");
  const asked = await h.drive(t, { step: "story", value: "My landlord kept my $1,200 deposit after I moved out." },
    { ...DEPOSIT_REPLIES, confirm: "The landlord's name is Acme Rentals LLC", confirm_more: "no" });
  assert.deepEqual(amountAsks(asked), []);
  assert.equal([...h.store.cases.values()][0].amount_usd, 1200);
});

test("story parsing stays strict where it should: unit numbers, years and dates are not money", () => {
  const ctx = { state: "CA", category: "deposit" };
  assert.equal(rulesExtract("I lived in unit 1200 until 2025.", ctx).amount_usd ?? null, null);
  assert.equal(rulesExtract("I moved out on 10/15/2025 from apartment 12.", ctx).amount_usd ?? null, null);
  assert.equal(rulesExtract("They kept my deposit for 30 days.", ctx).amount_usd ?? null, null);
  assert.equal(parseAmount("not sure", { bare: true }), null);
});

// IFDO-CHAT guard: a count or time unit after the figure is not money.
for (const s of [
  "I paid 3 months of rent upfront and they kept everything",
  "they owe me 2 weeks of wages",
  "I called them 4 times about the refund",
]) {
  test(`not money: ${s}`, () => {
    const facts = rulesExtract(s) as { amount_usd?: number | null };
    assert.ok(facts.amount_usd == null || facts.amount_usd >= 50, `read a count as money: ${facts.amount_usd}`);
  });
}

test("place numbers next to money words are not the amount", () => {
  const facts = rulesExtract("I lived in apartment 12 rent was due monthly and they kept my deposit of 1200") as { amount_usd?: number | null };
  assert.equal(facts.amount_usd, 1200);
});
