// IFDO unit 2 (Control 12-17): the AI follow-up pass fills only gaps, and only with text the story contains.
import { test } from "node:test";
import assert from "node:assert/strict";
import { aiExtractPass, planNext, rulesExtract, EXTRACT_SYSTEM } from "../../src/lib/imf-chat/intake";

const STORY = "My landlord Maple Court Apartments kept my security deposit of $2,400 after I moved out in October.";

test("a model answer that names text from the story fills the gaps", async () => {
  const pass = aiExtractPass(async () => JSON.stringify({ counterparty: "Maple Court Apartments", amount_usd: 2400 }));
  const f = await pass(STORY, { state: "CA", category: "deposit" });
  assert.equal(f.counterparty, "Maple Court Apartments");
  assert.equal(f.amount_usd, 2400);
});

test("a counterparty that is not in the story is dropped", async () => {
  const pass = aiExtractPass(async () => JSON.stringify({ counterparty: "Sunrise Property Group" }));
  const f = await pass("My landlord kept my deposit.", { state: "CA", category: "deposit" });
  assert.equal(f.counterparty ?? null, null);
});

test("an amount the story does not contain is dropped", async () => {
  const pass = aiExtractPass(async () => JSON.stringify({ amount_usd: 9999 }));
  const f = await pass(STORY, { state: "CA", category: "deposit" });
  assert.equal(f.amount_usd, 2400); // the rules pass already has the real amount; the invented one never lands
});

test("rules facts are never overwritten by the model", async () => {
  const base = rulesExtract(STORY, { state: "CA", category: "deposit" });
  const pass = aiExtractPass(async () => JSON.stringify({ amount_usd: 2400, counterparty: "Maple Court Apartments" }));
  const f = await pass(STORY, { state: "CA", category: "deposit" });
  assert.equal(f.amount_usd, base.amount_usd);
  assert.equal(f.state, "CA");
});

test("a model error, a timeout or non-JSON output falls back to the rules result", async () => {
  const base = rulesExtract(STORY, { state: "CA", category: "deposit" });
  const boom = aiExtractPass(async () => { throw new Error("model_http_500"); });
  assert.deepEqual(await boom(STORY, { state: "CA", category: "deposit" }), base);
  const junk = aiExtractPass(async () => "Sure! Here is the letter: Dear Landlord...");
  assert.deepEqual(await junk(STORY, { state: "CA", category: "deposit" }), base);
});

test("the model is told to return only the two keys, never a letter", () => {
  assert.match(EXTRACT_SYSTEM, /ONLY a JSON object/);
  assert.match(EXTRACT_SYSTEM, /Do not write a letter/);
});

test("with the amount filled by the AI pass, the planner does not ask for it again", async () => {
  // The rules miss the company name here ("I rent from ..."), so the planner would ask for it.
  const story = "I rent from Maple Court Apartments. They kept my deposit of $2,400 after I moved out in October.";
  const plain = rulesExtract(story, { state: "CA", category: "deposit" });
  assert.equal(plain.counterparty ?? null, null);
  const before = planNext(plain, { story }, "deposit");
  assert.ok(typeof before === "object" && before.step.startsWith("counterparty"), `rules asked ${JSON.stringify(before)}`);
  const withAi = await aiExtractPass(async () => JSON.stringify({ counterparty: "Maple Court Apartments", amount_usd: 2400 }))(
    story, { state: "CA", category: "deposit" },
  );
  const after = planNext(withAi, { story }, "deposit");
  assert.ok(typeof after === "object" && !after.step.startsWith("counterparty") && after.step !== "amount", `AI pass still asked ${JSON.stringify(after)}`);
});
