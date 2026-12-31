// The WV letter quotes the "notice period" definition from 37-6A-1, so that page must be among the links.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, f);
const { composeLetter } = require("../src/lib/imf-chat/compose.ts");

test("every section the WV letter quotes is linked", async () => {
  const r = await composeLetter(
    { state: "WV", category: "deposit", facts: { counterparty: "Test Rentals" }, answers: { story: "They kept my $900 deposit." }, visitorText: "They kept my $900 deposit.", lawyer: false, today: new Date("2026-12-31T17:00:00Z") },
    null,
  );
  assert.match(r.letter, /"Notice period" means/);
  assert.ok(r.sources.some((s) => s.url === "https://code.wvlegislature.gov/37-6A-1/"), JSON.stringify(r.sources));
});
