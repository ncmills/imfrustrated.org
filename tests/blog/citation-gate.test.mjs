import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadStore, unverifiedQuotes, extractQuotes, policyProblems, loadCardQuotes } from "../../scripts/blog-citation-check.mjs";

const store = loadStore(readFileSync(new URL("./fixtures/store.jsonl", import.meta.url), "utf8"));

test("a verbatim quote passes, including curly quotes and line breaks", () => {
  const body = 'Under Ala. Code § 35-9A-201(b), “money held by the landlord as security may be applied to the payment of accrued rent\nand the amount of damages”.';
  assert.deepEqual(unverifiedQuotes(body, store), []);
});

test("a paraphrase presented in quotes fails", () => {
  const body = 'Under Ala. Code § 35-9A-201, "the landlord can keep the deposit for any damages they had".';
  assert.equal(unverifiedQuotes(body, store).length, 1);
});

test("short quotes are ignored", () => {
  assert.deepEqual(extractQuotes('He said "no" and "yes."'), []);
});

test("a post with no quotes passes", () => {
  assert.deepEqual(unverifiedQuotes("No legal text here.", store), []);
});

test("a case caption blocks the post", () => {
  assert.equal(policyProblems("As held in Weiss v. City of Los Angeles, you can appeal.").length, 1);
});

test("a reporter citation blocks the post", () => {
  assert.equal(policyProblems("See 512 U.S. 218 for the rule.").length, 1);
});

test("advice wording blocks the post", () => {
  assert.equal(policyProblems("With these facts you have a strong case.").length, 1);
});

test("plain statute explanation passes the policy check", () => {
  assert.deepEqual(policyProblems("Under the statute the landlord has 14 days to return the deposit."), []);
});

test("card quotes split on ellipses are each verified", () => {
  const q = loadCardQuotes('"deadline_quote": "No later than 21 calendar days ... the landlord shall furnish"');
  assert.deepEqual(q, ["No later than 21 calendar days", "the landlord shall furnish"]);
});
