import { test } from "node:test";
import assert from "node:assert/strict";
import { hashToken } from "../../src/lib/imf-chat/case-api";
import { handleCasePoll } from "../../src/lib/imf-chat/poll-api";
import type { CaseRow } from "../../src/lib/imf-chat/store";
import { fakeStore } from "./fake-store";
import { DAY_CAP_LINE } from "../../src/app/letter-chat/copy";

const TOKEN = "t".repeat(43);
const LETTER = "Dear Acme Rentals LLC,\n\nUnder [S1] you must return my deposit.";

async function seed(patch: Partial<CaseRow>) {
  const s = fakeStore();
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, {
    status: "pass", letter: LETTER, cover: "Send it by certified mail.", sources: [{ n: 1, url: "https://example.gov" }],
    followups: [{ q: "how do I send it", a: null }], held_for_nick: true, review: null, ...patch,
  });
  return { s, id };
}
const leaks = (body: Record<string, unknown>) =>
  ["letter", "cover", "sources", "followups"].filter((k) => k in body).concat(JSON.stringify(body).includes("[S1]") ? ["text"] : []);

test("held + no review: status only, no letter/cover/sources (M2)", async () => {
  const { s } = await seed({});
  const r = await handleCasePoll(TOKEN, s);
  assert.equal(r.body.status, "held");
  assert.deepEqual(leaks(r.body), []);
});

test("held + review ok: letter returned byte-identical to the worker's write", async () => {
  const { s } = await seed({ review: "ok" });
  const r = await handleCasePoll(TOKEN, s);
  assert.equal(r.body.letter, LETTER);
  assert.deepEqual(r.body.followups, [{ q: "how do I send it", a: null }]);
});

test("review per letter version (F2): v2 with review cleared is suppressed again", async () => {
  const { s, id } = await seed({ review: "ok" });
  assert.equal((await handleCasePoll(TOKEN, s)).body.letter, LETTER);
  // the DB guard clears review on a version bump; mirror that write.
  await s.updateCase(id, { letter_version: 2, review: null, letter: LETTER + "\nRevised." });
  const r = await handleCasePoll(TOKEN, s);
  assert.equal(r.body.letter_version, 2);
  assert.deepEqual(leaks(r.body), []);
});

for (const status of ["flag", "research_failed", "held", "failed", "out", "urgent", "lawyer", "closed"]) {
  test(`status ${status}: never returns a draft, even with review ok and not held`, async () => {
    const { s } = await seed({ status, review: "ok", held_for_nick: false });
    const r = await handleCasePoll(TOKEN, s);
    assert.deepEqual(leaks(r.body), []);
    assert.equal(typeof r.body.line, "string");
  });
}

test("crisis: card only", async () => {
  const { s } = await seed({ status: "crisis" });
  const r = await handleCasePoll(TOKEN, s);
  assert.ok(r.body.card);
  assert.deepEqual(leaks(r.body), []);
});

test("no case citations shown: 'Smith v. Jones' blocks display; positive control clean letter passes", async () => {
  const bad = await seed({ review: "ok", letter: LETTER + "\nSee Smith v. Jones." });
  assert.deepEqual(leaks((await handleCasePoll(TOKEN, bad.s)).body), []);
  const good = await seed({ review: "ok", held_for_nick: false, review_fixture: false });
  assert.equal((await handleCasePoll(TOKEN, good.s)).body.letter, LETTER);
});

test("queued: progress line; waiting-in-line from 5 min, offline only after 30 min queued; no strategy field", async () => {
  const t0 = Date.UTC(2026, 10, 1, 12);
  const s = fakeStore(() => t0);
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, { status: "queued" });
  await s.insertJob({ case_id: id, kind: "letter", is_test: false });
  const early = await handleCasePoll(TOKEN, s, t0 + 60_000);
  assert.equal(early.body.progress, "Checking your situation");
  assert.ok(!("line" in early.body));
  const mid = await handleCasePoll(TOKEN, s, t0 + 29 * 60_000);
  assert.match(String(mid.body.line), /Waiting in line/);
  assert.doesNotMatch(String(mid.body.line), /offline/);
  const late = await handleCasePoll(TOKEN, s, t0 + 31 * 60_000);
  assert.match(String(late.body.line), /offline/);
  assert.ok(!JSON.stringify(late.body).includes("strategy"));
});

test("bad and unknown tokens", async () => {
  const s = fakeStore();
  assert.equal((await handleCasePoll("short", s)).status, 400);
  assert.equal((await handleCasePoll("u".repeat(43), s)).status, 404);
});

test("U6 gap 1: queued + day pause -> paused: day_cap and DAY_CAP_LINE (outranks offline)", async () => {
  const t0 = Date.UTC(2026, 10, 1, 12);
  const s = fakeStore(() => t0);
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, { status: "queued" });
  await s.insertJob({ case_id: id, kind: "letter", is_test: false });
  s.paused.reason = "day_cap";
  for (const at of [t0 + 60_000, t0 + 21 * 60_000]) {
    const r = await handleCasePoll(TOKEN, s, at);
    assert.equal(r.body.paused, "day_cap");
    assert.equal(r.body.line, DAY_CAP_LINE);
  }
});

test("U6 gap 1: queued, not paused -> no paused field, no day-cap line", async () => {
  const t0 = Date.UTC(2026, 10, 1, 12);
  const s = fakeStore(() => t0);
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, { status: "queued" });
  await s.insertJob({ case_id: id, kind: "letter", is_test: false });
  const r = await handleCasePoll(TOKEN, s, t0 + 60_000);
  assert.ok(!("paused" in r.body));
  assert.ok(!("line" in r.body));
});

test("U6 gap 1: a non-queued status never shows the day-cap line, even when paused", async () => {
  for (const status of ["intake", "pass", "held", "crisis", "closed"]) {
    const { s } = await seed({ status, review: "ok", held_for_nick: false, review_fixture: false });
    s.paused.reason = "day_cap";
    const r = await handleCasePoll(TOKEN, s);
    assert.ok(!("paused" in r.body), status);
    assert.notEqual(r.body.line, DAY_CAP_LINE, status);
  }
});

// IFDO-PASS-7B-2: offline keyed on worker liveness; missing = unknown = the 30-min age rule.
import { WORKER_STALE_MS, workerOffline } from "../../src/lib/imf-chat/poll-api";
async function queuedAt(beat: string | null, ageMin: number) {
  const t0 = Date.UTC(2026, 10, 1, 12);
  const s = fakeStore(() => t0);
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, { status: "queued" });
  await s.insertJob({ case_id: id, kind: "letter", is_test: false });
  s.beat.at = beat;
  return handleCasePoll(TOKEN, s, t0 + ageMin * 60_000);
}
const iso = (ms: number) => new Date(Date.UTC(2026, 10, 1, 12) + ms).toISOString();
test("liveness: fresh beat -> not offline, even at 40 min queued", async () => {
  const r = await queuedAt(iso(40 * 60_000 - 60_000), 40);
  assert.doesNotMatch(String(r.body.line), /offline/);
  assert.match(String(r.body.line), /Waiting in line/);
});
test("liveness: stale beat -> offline, even at 2 min queued", async () => {
  const r = await queuedAt(iso(0), 2 + 3);
  assert.match(String(r.body.line), /offline/);
});
test("liveness: missing row -> age rule (not offline at 29 min, offline at 31)", async () => {
  assert.doesNotMatch(String((await queuedAt(null, 29)).body.line), /offline/);
  assert.match(String((await queuedAt(null, 31)).body.line), /offline/);
  assert.doesNotMatch(String((await queuedAt(null, 2)).body.line ?? ""), /offline/);
});
test("workerOffline: constant ~3 min, boundary, unparseable = unknown", () => {
  assert.equal(WORKER_STALE_MS, 3 * 60_000);
  const now = Date.UTC(2026, 10, 1, 12);
  assert.equal(workerOffline(new Date(now - WORKER_STALE_MS).toISOString(), 0, now), false);
  assert.equal(workerOffline(new Date(now - WORKER_STALE_MS - 1).toISOString(), 0, now), true);
  assert.equal(workerOffline("garbage", 31 * 60_000, now), true);
  assert.equal(workerOffline("garbage", 1, now), false);
});

// Review fix 2026-12-08: a claimed (running) job unfinished after 30 min says it is waiting, not "Researching".
test("claimed job: researching progress early; waiting-in-line line after 30 min", async () => {
  const t0 = Date.UTC(2026, 10, 1, 12);
  const s = fakeStore(() => t0);
  const { id } = await s.insertCase({ token_hash: hashToken(TOKEN) });
  await s.updateCase(id, { status: "queued" });
  await s.insertJob({ case_id: id, kind: "letter", is_test: false });
  s.jobs[0].status = "claimed";
  const early = await handleCasePoll(TOKEN, s, t0 + 10 * 60_000);
  assert.match(String(early.body.progress), /Researching/);
  assert.ok(!("line" in early.body));
  const late = await handleCasePoll(TOKEN, s, t0 + 31 * 60_000);
  assert.match(String(late.body.line), /Waiting in line/);
});
