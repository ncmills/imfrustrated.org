// SITE-CAPS-1218 (Nick, 14:40 ruling): per-IP caps for the letter chat. Pinned so a silent edit fails here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { LIMITS } from "../../src/lib/imf-chat/case-api";

test("SITE-CAPS-1218: 3 letters per IP per 24 h, 10 per IP per 30 days, 60 test letters a day, 30 public letters a day", () => {
  assert.equal(LIMITS.casesPer24h, 3);
  assert.equal(LIMITS.casesPer30d, 10);
  assert.equal(LIMITS.testLettersPerDay, 60, "test cap is 60 (plan I-14)");
  assert.equal(LIMITS.globalCasesPerDay, 30, "site-wide public letters a day (plan I-14)");
});
