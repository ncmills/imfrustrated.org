// ANSWERS-1219-T (1): every limit code the server can return has a visitor line. A code with no line shows nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ERRORS } from "../../src/app/letter-chat/copy";

test("every limited(...) code in the chat API has a visitor line in ERRORS", () => {
  const src = readFileSync(join(process.cwd(), "src/lib/imf-chat/case-api.ts"), "utf8");
  const codes = new Set([...src.matchAll(/limited\("([a-z_]+)"/g)].map((m) => m[1]));
  assert.ok(codes.size >= 4, `found codes: ${[...codes].join(",")}`);
  const missing = [...codes].filter((c) => !ERRORS[c]);
  assert.deepEqual(missing, [], `limit codes with no visitor line: ${missing.join(",")}`);
});

test("test_day_limit shows the day-limit line, not nothing", () => {
  assert.equal(ERRORS.test_day_limit, ERRORS.day_limit);
  assert.ok(ERRORS.test_day_limit.length > 20);
});
