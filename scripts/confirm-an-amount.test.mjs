// The confirm line shown to the visitor reads "an $800 deposit", not "a $800 deposit".
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, f);
const { aDeposit } = require("../src/lib/imf-chat/intake.ts");

test("a or an follows how the amount is read aloud", () => {
  for (const [n, want] of [[800, "an $800"], [8, "an $8"], [85, "an $85"], [11, "an $11"], [18000, "an $18,000"], [11500.5, "an $11,500.50"], [1100, "a $1,100"], [1800, "a $1,800"], [180, "a $180"], [900, "a $900"]]) {
    assert.equal(aDeposit(n), `${want} deposit`);
  }
});
