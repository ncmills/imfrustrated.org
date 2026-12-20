import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadStore, unverifiedQuotes, extractQuotes } from "../../scripts/blog-citation-check.mjs";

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
