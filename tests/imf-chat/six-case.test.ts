// IFDO-INTAKE-SIX-CASE (SAT-MORNING-RESTART 3): six SYNTHETIC intake replays through handleCasePost
// with the fake store. Every story and answer below was written for this test; none is visitor text.
// Each case checks: the questions asked in order, the facts filled from the story, that nothing
// already known is asked again, at most one follow-up per step, the confirm line text, and submit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, nextStepFor, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { fakeStore } from "./fake-store";

const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_BETA_TOKEN: "beta-tok", SIGNAL_TEST_SECRET: "sn-secret", IMF_CHAT_IP_SALT: "salt-1" };
type Nx = { step: string; prompt: string; kind?: string };
type Row = ReturnType<typeof fakeStore>["cases"] extends Map<string, infer R> ? R : never;

/** Answers are scripted per step id; a function answer sees how many times it was asked. */
type Script = Record<string, string>;

async function runCase(state: string, category: string, script: Script, ordered?: string[]) {
  let now = Date.UTC(2026, 10, 1, 12);
  const store = fakeStore(() => now);
  const call = (body: unknown) => {
    const h: Record<string, string> = { "x-imf-beta": "beta-tok" };
    const req: ApiIn = { body, ip: "203.0.113.9", header: (n) => h[n.toLowerCase()] ?? null };
    return handleCasePost(req, store, ENV, now);
  };
  const created = await call({ action: "create", disclaimer_v: "d1" });
  assert.equal(created.status, 201);
  const token = created.body.token as string;
  now += 4000;
  const turn = (step: string, value?: unknown) => call({ action: "turn", token, step, value });
  assert.equal((await turn("state", state)).status, 200);
  assert.equal((await turn("safety", { danger: false, deadline: false, lawyer: false })).status, 200);
  let next = (await turn("category", category)).body.next as Nx;
  const row = (): Row => [...store.cases.values()][0];
  const asked: Nx[] = [];
  let storyFacts: Record<string, unknown> = {};
  const queue = ordered ? [...ordered] : null; // literal replies in order, regardless of the question
  for (let i = 0; i < 30 && next.step !== "submit" && next.kind !== "end"; i++) {
    asked.push(next);
    const a = queue && queue.length ? queue.shift()! : script[next.step];
    assert.ok(a !== undefined, `no scripted answer for ${next.step}`);
    const r = await turn(next.step, a);
    assert.equal(r.status, 200, JSON.stringify(r.body));
    if (next.step === "story") storyFacts = { ...(row().turns.find((t) => t.step === "story")!.facts as object) };
    assert.deepEqual(nextStepFor(row(), now), r.body.next, "the resume poll agrees with the turn handler");
    next = r.body.next as Nx;
  }
  const sub = await turn("submit");
  const trace = { asked: asked.map((n) => `${n.step}: ${n.prompt}`), storyFacts, row: { counterparty: row().counterparty, amount_usd: row().amount_usd, key_dates: row().key_dates }, submit: sub.status };
  if (process.env.SIX_CASE_DUMP) console.log(JSON.stringify(trace, null, 1));
  return { asked, steps: asked.map((n) => n.step), storyFacts, row: row(), submit: sub, jobs: store.jobs };
}

/** Shared checks for every case. */
function common(r: Awaited<ReturnType<typeof runCase>>, knownFromStory: string[]) {
  // every question is a text turn with a prompt
  assert.ok(r.asked.every((n) => n.kind === "text" && n.prompt.length > 0));
  // nothing known from the story is asked again (neither the step nor its follow-up)
  for (const k of knownFromStory) assert.ok(!r.steps.some((s) => s === k || s === k + "_more"), `asked again: ${k} in ${r.steps.join(",")}`);
  // at most one follow-up per step, never a follow-up of a follow-up, no step asked twice
  assert.equal(new Set(r.steps).size, r.steps.length, `a step was asked twice: ${r.steps.join(",")}`);
  assert.ok(!r.steps.some((s) => /_more_more/.test(s)));
  // the confirm line is asked exactly once and is plain (no codes, ids, all-caps, USD)
  const conf = r.asked.filter((n) => n.step === "confirm");
  assert.equal(conf.length, 1);
  assert.doesNotMatch(conf[0].prompt, /\bUSD\b|\b[A-Z]{2}\b(?!\d)|_|case-\d/);
  // it reaches submit and the letter is written there (IFDO-REDESIGN): no job, a visible result
  assert.equal(r.submit.status, 202, JSON.stringify(r.submit.body));
  assert.equal(r.jobs.length, 0);
  assert.ok(["pass", "out"].includes(r.row.status), r.row.status);
  // every visitor text turn stores the question it answered
  for (const t of r.row.turns.filter((t) => t.text)) assert.ok(typeof t.q === "string" && (t.q as string).length > 0, t.step);
}
const confirmOf = (r: Awaited<ReturnType<typeof runCase>>) => r.asked.find((n) => n.step === "confirm")!.prompt;

test("case 1 Nick's shape: story, then 'Pay me', then 'Emailed and called' as the next two replies", async () => {
  const r = await runCase("AZ", "deposit", {
    recipient: "Desert Sun Rentals",
    address: "12 Palm Rd, Tempe, AZ 85281", rental_address: "12 Palm Rd, Tempe, AZ 85281",
    moveout: "2025",
    asked: "Emailed and called",
    asked_more: "November 3, 2025",
    forwarding: "Yes, by email",
    deductions: "No list, nothing.",
    want: "Pay me",
    want_more: "Return the full deposit within 14 days",
    deadline: "yes",
    next_step: "1",
    confirm: "yes",
  }, ["my landlord wont pay my 3k deposit back, I moved out in october", "Pay me", "Emailed and called"]);
  assert.deepEqual(r.storyFacts.amount_usd, 3000);
  assert.equal(r.storyFacts.counterparty_role, "landlord");
  assert.deepEqual(r.steps.slice(0, 3), ["story", "counterparty", "counterparty_more"]);
  // neither reply is a name: the letter is never addressed to "Pay me" or "Emailed and called".
  // FIRM-A1 (2): with no name, the visitor is asked once more before the confirm line; the name given there is used.
  const rec = r.asked.find((n) => n.step === "recipient");
  assert.ok(rec, r.steps.join(","));
  assert.equal(rec!.prompt, "A letter needs a named recipient. Who should it go to? A business name is fine.");
  assert.equal(r.steps[r.steps.indexOf("recipient") + 1], "confirm");
  assert.equal(r.row.counterparty, "Desert Sun Rentals");
  common(r, ["amount"]);
  assert.match(confirmOf(r), /^So far: Desert Sun Rentals, Arizona, a \$3,000 deposit, moved out in October 2025/);
  // FIRM-A2: the deadline (offered today + 14 days, accepted) and the picked next step, before the recipient re-ask.
  assert.deepEqual(r.steps.slice(-4), ["deadline", "next_step", "recipient", "confirm"]);
  assert.equal(r.asked.find((n) => n.step === "deadline")!.prompt, "Give them until November 15, 2026? Say yes, or type another date.");
  assert.match(confirmOf(r), /; deadline November 15, 2026; next step: small claims court\. Fix anything that's wrong\.$/);
  const dl = r.row.turns.find((t) => t.step === "deadline")!, ns = r.row.turns.find((t) => t.step === "next_step")!;
  assert.equal(dl.deadline, "2026-11-15");
  assert.equal(ns.next_step, "small claims court");
});

test("case 7 FIRM-A1: the visitor never names anyone -> asked once more, then no submit", async () => {
  const r = await runCase("NV", "other", {
    story: "The gym keeps charging my card $60 a month after I cancelled in August 2025.",
    counterparty: "not sure",
    counterparty_more: "I don't know their real name",
    recipient: "no idea",
    deadline: "no",
    next_step: "none",
    want: "Stop charging me and refund $180",
    tried: "I called them twice",
  });
  assert.equal(r.steps.filter((s) => s === "recipient").length, 1, "asked once more, only once");
  assert.ok(!r.steps.includes("confirm"), r.steps.join(","));
  const end = r.asked.at(-1)!;
  assert.equal(end.step, "recipient");
  assert.equal(r.row.counterparty, null);
  assert.equal(r.submit.status, 400);
  assert.equal(r.submit.body.error, "intake_incomplete");
  assert.equal(r.jobs.length, 0, "no letter is queued");
});


test("case 2 deposit story that gives everything: straight to the confirm line", async () => {
  const story =
    "My landlord, Sunrise Property Group, at 450 Oak Street, Portland, OR 97201, kept my $1,800 deposit. " +
    "I moved out on June 30, 2025 and emailed them asking for it back on July 15, 2025. " +
    "I gave them my forwarding address in writing. They never sent a list of deductions. " +
    "I want the full deposit back within 14 days.";
  const r = await runCase("OR", "deposit", { story, rental_address: "880 Alder Ave, Portland, OR 97209", deadline: "no", next_step: "not sure", confirm: "looks good" });
  assert.equal(r.storyFacts.counterparty, "Sunrise Property Group");
  assert.equal(r.storyFacts.amount_usd, 1800);
  assert.match(String(r.storyFacts.address), /450 Oak Street, Portland, OR 97201/);
  common(r, ["counterparty", "address", "moveout", "amount", "asked", "forwarding", "deductions", "want"]);
  // ANSWERS-1219-P: the rental address is not in the story (the address there is the landlord's), so it is asked once.
  assert.deepEqual(r.steps, ["story", "rental_address", "deadline", "next_step", "confirm"]);
  // FIRM-A2: declines both -> both stored as null, nothing in the confirm line.
  assert.equal(r.row.turns.find((t) => t.step === "deadline")!.deadline, null);
  assert.equal(r.row.turns.find((t) => t.step === "next_step")!.next_step, null);
  assert.equal(confirmOf(r),
    "So far: Sunrise Property Group, Oregon, a $1,800 deposit, moved out on June 30, 2025, asked on July 15, 2025. Fix anything that's wrong.");
});

test("case 3 non-deposit: a contractor took a payment and did not do the job", async () => {
  const r = await runCase("TX", "other", {
    story: "My contractor, Bright Line Builders, took a $4,500 payment in August 2025 to redo my bathroom and never did the job.",
    want: "Give back the $4,500 within 14 days.",
    tried: "I texted and called the owner every week since September 2025.",
    deadline: "December 1, 2026",
    next_step: "small claims",
    confirm: "yes",
  });
  assert.equal(r.storyFacts.counterparty, "Bright Line Builders");
  assert.equal(r.storyFacts.amount_usd, 4500);
  common(r, ["counterparty", "amount", "dates"]);
  assert.deepEqual(r.steps, ["story", "want", "tried", "deadline", "next_step", "confirm"]);
  assert.equal(confirmOf(r), "So far: Bright Line Builders, Texas, $4,500 at stake, August 2025; deadline December 1, 2026; next step: small claims court. Fix anything that's wrong.");
});

test("case 4 refund with the amount in words ('about two grand')", async () => {
  const r = await runCase("OH", "refund", {
    story: "The electronics store will not give me my money back for a laptop that broke after a week. It cost about two grand.",
    counterparty: "Volt Electronics",
    dates: "I bought it on September 2 and took it back on September 9",
    dates_more: "2026",
    want: "A full refund within 14 days",
    tried: "I went back to the store twice and they said no.",
    deadline: "ok",
    next_step: "2",
    confirm: "ok",
  });
  assert.equal(r.storyFacts.amount_usd, 2000);
  common(r, ["amount"]);
  assert.deepEqual(r.steps, ["story", "counterparty", "dates", "dates_more", "want", "tried", "deadline", "next_step", "confirm"]);
  assert.equal(r.row.amount_usd, 2000);
  assert.equal(confirmOf(r),
    "So far: Volt Electronics, Ohio, $2,000 at stake, September 2, 2026, September 9, 2026; deadline November 15, 2026; next step: a report to the FTC at ReportFraud.ftc.gov. Fix anything that's wrong.");
});

test("case 5 no amount and no counterparty name in the story", async () => {
  const r = await runCase("IL", "repair", {
    story: "The ceiling in my apartment has leaked for two months and nobody comes to fix it.",
    counterparty: "Lakeview Apartments LLC",
    amount: "None, I just want it fixed",
    dates: "It started in September 2026",
    want: "Fix the leak within 14 days",
    tried: "I called the office three times in October 2026.",
    deadline: "sure",
    next_step: "Call the city housing inspector",
    confirm: "no changes",
  });
  assert.equal(r.storyFacts.amount_usd, undefined, "no amount is invented");
  assert.equal(r.storyFacts.counterparty, undefined, "no name is invented");
  common(r, []);
  assert.deepEqual(r.steps, ["story", "counterparty", "amount", "dates", "want", "tried", "deadline", "next_step", "confirm"]);
  assert.equal(r.row.amount_usd, null);
  assert.equal(confirmOf(r), "So far: Lakeview Apartments LLC, Illinois, September 2026; deadline November 15, 2026; next step: Call the city housing inspector. Fix anything that's wrong.");
});

test("case 6 the visitor corrects the confirm line once", async () => {
  const r = await runCase("CO", "deposit", {
    story: "My landlord kept my $3,000 deposit. I moved out on May 31, 2026.",
    counterparty: "Pine Ridge Homes",
    address: "88 Elm Ave, Denver, CO 80203", rental_address: "88 Elm Ave, Denver, CO 80203",
    asked: "I emailed them on June 20, 2026",
    forwarding: "Yes, in my move-out email",
    deductions: "They said cleaning but sent no list",
    want: "Return the whole deposit within 14 days",
    deadline: "December 31",
    next_step: "none",
    confirm: "No, the deposit was $2,400, not $3,000.",
    confirm_more: "no",
  });
  common(r, ["moveout", "amount"]);
  assert.deepEqual(r.steps, ["story", "counterparty", "address", "rental_address", "asked", "forwarding", "deductions", "want", "deadline", "next_step", "confirm", "confirm_more"]);
  assert.equal(confirmOf(r),
    "So far: Pine Ridge Homes, Colorado, a $3,000 deposit, moved out on May 31, 2026, asked on June 20, 2026; deadline December 31, 2026. Fix anything that's wrong.");
  assert.equal(r.row.amount_usd, 2400, "the correction is applied");
  assert.equal(r.asked.at(-1)!.prompt, "Thanks, noted. Anything else to fix?");
});
