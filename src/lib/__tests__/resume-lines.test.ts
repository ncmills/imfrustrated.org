import test from "node:test";
import assert from "node:assert/strict";
import { resumeLines } from "../resume-lines";

test("a returned visitor sees the state name and the topic label already picked", () => {
  assert.deepEqual(resumeLines({ state: "OH", category: "deposit" }), ["State: Ohio", "Topic: Landlord / deposit"]);
});
test("only the answers that are set show a line", () => {
  assert.deepEqual(resumeLines({ state: "OH" }), ["State: Ohio"]);
  assert.deepEqual(resumeLines({ category: "wages" }), ["Topic: Wages / final pay"]);
});
test("nothing picked gives no lines", () => {
  assert.deepEqual(resumeLines({}), []);
  assert.deepEqual(resumeLines({ state: null, category: null }), []);
});
test("a value the chat does not know gives no line rather than a made-up one", () => {
  assert.deepEqual(resumeLines({ state: "ZZ", category: "nope" }), []);
});
