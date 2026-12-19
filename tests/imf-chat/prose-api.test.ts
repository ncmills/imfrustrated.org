// IFDO unit 3 (IFDO-AI-VIA-MINI-KEY): the prose path. A plain letter is upgraded only by a paragraph that
// passes the same checks as compose.ts; anything else leaves the plain letter in place.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeStore } from "./fake-store";
import { composeInputFor } from "../../src/lib/imf-chat/case-api";
import { composeLetter, PLAIN_FACTS_MARK } from "../../src/lib/imf-chat/compose";
import { handleProseGet, handleProsePost } from "../../src/lib/imf-chat/prose-api";
import type { CaseRow } from "../../src/lib/imf-chat/store";

const SECRET = "rev-secret-for-tests";
const ENV = { IMF_CHAT_REVIEW_SECRET: SECRET };
const NOW = Date.parse("2026-12-17T12:00:00Z");
const hdr = (secret: string | null) => (n: string) => (n === "x-imf-review-secret" ? secret : null);
const ID = "11111111-2222-4333-8444-555555555555";
const ID2 = "66666666-7777-4888-8999-aaaaaaaaaaaa";

const TURNS = [
  { step: "story", text: "My landlord kept my security deposit after I moved out.", at: "2026-12-17T10:00:00Z" },
  { step: "counterparty", text: "Maple Court Apartments", at: "2026-12-17T10:01:00Z" },
  { step: "amount", text: "$2,400", at: "2026-12-17T10:02:00Z" },
  { step: "dates", text: "I moved out on October 3, 2026", at: "2026-12-17T10:03:00Z" },
  { step: "want", text: "Return my deposit in full", at: "2026-12-17T10:04:00Z" },
];

async function plainCase(id: string, createdAt: string) {
  const c = {
    id, created_at: createdAt, is_test: true, status: "pass", state: "CA", category: "deposit",
    counterparty: "Maple Court Apartments", amount_usd: 2400, turns: TURNS, letter_version: 1,
    letter: "", token_hash: "h-" + id,
  } as unknown as CaseRow & { token_hash: string };
  const composed = await composeLetter(composeInputFor(c as CaseRow, NOW), null);
  c.letter = composed.letter ?? "";
  return c;
}

const GOOD =
  "I rented my apartment from Maple Court Apartments and paid a security deposit of $2,400. " +
  "I moved out on October 3, 2026 and left the unit clean. " +
  "I asked for the deposit back in writing and have not received it or an itemized list of any deductions. " +
  "I want the full $2,400 returned.";

test("GET lists a recent plain-list case with its prompt, and needs the review secret", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-17T10:00:00Z"));
  assert.equal((store.cases.get(ID)!.letter ?? "").includes(PLAIN_FACTS_MARK), true, "fixture must be a plain letter");
  const denied = await handleProseGet({ body: null, ip: "x", header: hdr("wrong") }, store, ENV, NOW);
  assert.equal(denied.status, 403);
  const ok = await handleProseGet({ body: null, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal(ok.status, 200);
  const items = (ok.body.items as Array<{ case_id: string; system: string; user: string }>);
  assert.equal(items.length, 1);
  assert.equal(items[0].case_id, ID);
  assert.match(items[0].system, /facts section/);
  assert.match(items[0].user, /Notes from the tenant/);
});

test("GET skips cases older than 24 hours", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-15T10:00:00Z"));
  const ok = await handleProseGet({ body: null, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal((ok.body.items as unknown[]).length, 0);
});

test("GET offers a real (is_test=false) plain case to the poller (IFDO-LIVE-TODAY: real visitors get prose)", async () => {
  const store = fakeStore(() => NOW);
  const real = await plainCase(ID, "2026-12-17T10:00:00Z");
  real.is_test = false;
  store.cases.set(ID, real);
  const ok = await handleProseGet({ body: null, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal((ok.body.items as unknown[]).length, 1);
});

test("POST with a paragraph that passes the checks recomposes the letter with that paragraph", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-17T10:00:00Z"));
  const out = await handleProsePost({ body: { case_id: ID, letter_version: 1, paragraph: GOOD }, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal(out.status, 200);
  assert.equal(out.body.ok, true);
  assert.equal(out.body.letter_version, 2);
  const c = store.cases.get(ID)!;
  assert.equal(c.letter_version, 2);
  assert.ok((c.letter ?? "").includes("I rented my apartment from Maple Court Apartments"));
  assert.equal((c.letter ?? "").includes(PLAIN_FACTS_MARK), false);
});

test("POST with a law mention or a stray number is refused and the plain letter stays", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-17T10:00:00Z"));
  const before = store.cases.get(ID)!.letter;
  const law = GOOD + " Under Civil Code section 1950.5 I am owed this money.";
  const stray = GOOD.replace("$2,400 returned", "$9,999 returned");
  for (const paragraph of [law, stray]) {
    const out = await handleProsePost({ body: { case_id: ID, letter_version: 1, paragraph }, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
    assert.equal(out.body.ok, false);
    assert.equal(out.body.reason, "checks_failed");
    // ANSWERS-1219-O (1): the refusal names the rule, never the visitor's text
    const checks = (out.body as { checks?: string[] }).checks;
    assert.ok(Array.isArray(checks) && checks.length > 0, "refusal lists the rule(s) that refused");
  }
  assert.equal(store.cases.get(ID)!.letter, before);
  assert.equal(store.cases.get(ID)!.letter_version, 1);
});

test("POST for a stale letter_version or a case older than 24 hours is refused", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-17T10:00:00Z"));
  store.cases.set(ID2, await plainCase(ID2, "2026-12-15T10:00:00Z"));
  const stale = await handleProsePost({ body: { case_id: ID, letter_version: 3, paragraph: GOOD }, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal(stale.status, 409);
  const old = await handleProsePost({ body: { case_id: ID2, letter_version: 1, paragraph: GOOD }, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal(old.status, 409);
});

test("POST refuses unknown fields and a missing secret", async () => {
  const store = fakeStore(() => NOW);
  store.cases.set(ID, await plainCase(ID, "2026-12-17T10:00:00Z"));
  const extra = await handleProsePost({ body: { case_id: ID, letter_version: 1, paragraph: GOOD, letter: "x" }, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  assert.equal(extra.status, 400);
  const noSecret = await handleProsePost({ body: { case_id: ID, letter_version: 1, paragraph: GOOD }, ip: "x", header: hdr(null) }, store, { }, NOW);
  assert.equal(noSecret.status, 503);
});

test("GUARD (IFDO-LIVE-TODAY-2): the poller list holds BOTH a real case and a beta test case", async () => {
  const store = fakeStore(() => NOW);
  const real = await plainCase("00000000-0000-4000-8000-0000000000a1", "2026-12-17T10:00:00Z");
  real.is_test = false;
  const beta = await plainCase("00000000-0000-4000-8000-0000000000a2", "2026-12-17T10:00:00Z");
  store.cases.set(real.id, real);
  store.cases.set(beta.id, beta);
  const ok = await handleProseGet({ body: null, ip: "x", header: hdr(SECRET) }, store, ENV, NOW);
  const ids = (ok.body.items as Array<{ case_id: string }>).map((i) => i.case_id).sort();
  assert.deepEqual(ids, [real.id, beta.id].sort());
});
