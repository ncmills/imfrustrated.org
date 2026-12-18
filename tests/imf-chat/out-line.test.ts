import { test } from "node:test";
import assert from "node:assert/strict";
import { outLineFor, OUT_SSDI_LINE, OUT_WILL_LINE } from "../../src/lib/imf-chat/poll-api";

const story = (text: string) => ({ turns: [{ step: "story", text, at: "2026-12-18T10:00:00Z" }] } as never);

test("out line: an SSDI denial points to AISSDI", () => {
  assert.equal(outLineFor(story("Social Security denied my disability claim and I want to appeal.")), OUT_SSDI_LINE);
});

test("out line: a request for a will points to I Don't Have a Will", () => {
  assert.equal(outLineFor(story("I need a will. Can you write one for me?")), OUT_WILL_LINE);
});

test("out line: other out-of-scope stories keep the generic LawHelp line", () => {
  const generic = outLineFor(story("I was charged with a misdemeanor and need help with my court case."));
  assert.match(generic, /LawHelp\.org/);
  assert.notEqual(generic, OUT_SSDI_LINE);
  assert.notEqual(generic, OUT_WILL_LINE);
});

test("out line: the word will in a deposit story is not a will request", () => {
  const line = outLineFor(story("My landlord will not return my deposit of $1,000 after I moved out."));
  assert.match(line, /LawHelp\.org/);
});
