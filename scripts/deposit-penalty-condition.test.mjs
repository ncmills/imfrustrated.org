// A penalty quote pasted into a visitor's letter must carry the condition that triggers the penalty.
// Each sentence below was read on the state's official page on 2026-12-31.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, f);
const { composeLetter } = require("../src/lib/imf-chat/compose.ts");

const CONDITION = {
  AL: "If the landlord fails to mail a timely refund or accounting within the 60-day period,",
  IN: "If a landlord fails to comply with subsection (a),",
  NJ: "In any action by a tenant,",
  OK: "If a landlord or manager fails to comply with this section or fails to return any prepaid rent required to be paid to a tenant under this act,",
  WV: "and such noncompliance is willful or not in good faith,",
  WY: "If the owner of a residential rental unit or his agent unreasonably fails to comply with subsection (a) or (b) of this section,",
};

for (const [state, words] of Object.entries(CONDITION)) {
  test(`${state}: the letter quotes the penalty with its condition`, async () => {
    const r = await composeLetter(
      { state, category: "deposit", facts: { counterparty: "Test Rentals" }, answers: { story: "They kept my $900 deposit.", amount: "$900" }, visitorText: "They kept my $900 deposit.", lawyer: false, today: new Date("2026-12-31T17:00:00Z") },
      null,
    );
    assert.equal(r.kind, "custom");
    assert.ok(r.letter.includes(words), `missing "${words}"`);
  });
}
