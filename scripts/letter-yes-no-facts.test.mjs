// A bare "No" typed to "When did you ask...?" is not a fact, and must not be written into the letter.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, f);
const { composeLetter, factSentence } = require("../src/lib/imf-chat/compose.ts");

test("a letter does not say 'When I asked for my deposit back: No'", async () => {
  const r = await composeLetter(
    { state: "TX", category: "deposit", facts: { counterparty: "Test Rentals" }, answers: { story: "They kept my $900 deposit.", amount: "$900", asked: "No", asked_more: "No." }, visitorText: "They kept my $900 deposit. No", lawyer: false, today: new Date("2026-12-31T17:00:00Z") },
    null,
  );
  assert.equal(r.kind, "custom");
  assert.doesNotMatch(r.letter, /asked for my deposit back/);
});

test("bare answers are dropped from every fact line; real answers stay", () => {
  for (const v of ["No", "no.", "Yes", "Nope", "No, not yet.", "not yet", "I haven't", "I have not asked", "never"]) {
    assert.equal(factSentence("asked", v), null, v);
    assert.equal(factSentence("broken", v), null, v);
  }
  assert.equal(factSentence("asked", "I emailed them in November"), "I emailed them in November");
  assert.equal(factSentence("asked", "No reply to my November email"), "No reply to my November email");
});

test("a bare follow-up answer does not erase the real first answer", async () => {
  const r = await composeLetter(
    { state: "TX", category: "deposit", facts: { counterparty: "Test Rentals" }, answers: { story: "They kept my $900 deposit.", amount: "$900", asked: "By email", asked_more: "No" }, visitorText: "They kept my $900 deposit. By email No", lawyer: false, today: new Date("2026-12-31T17:00:00Z") },
    null,
  );
  assert.match(r.letter, /When I asked for my deposit back: By email/);
});
