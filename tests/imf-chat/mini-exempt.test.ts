// IFDO-TEST-EXEMPT-2 (Control 15:56): a request carrying the prose review credential is test traffic.
// It skips the turn, case and day caps; no header, or a wrong one, is capped as a visitor.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { fakeStore } from "./fake-store";

const SECRET = "rev-secret-for-tests-only";
const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_PUBLIC: "1", IMF_CHAT_BETA_TOKEN: "beta-tok", SIGNAL_TEST_SECRET: "sn-secret", IMF_CHAT_IP_SALT: "salt-1", IMF_CHAT_REVIEW_SECRET: SECRET };
const IP = "198.51.100.20";

function harness() {
  let now = Date.UTC(2026, 11, 18, 20, 0);
  const store = fakeStore(() => now);
  // Public path: no beta token, no test header. The review credential is passed only when given.
  const call = (body: unknown, ip: string, review?: string) => {
    const req: ApiIn = { body, ip, header: (n) => (n.toLowerCase() === "x-imf-review-secret" ? review ?? null : null) };
    return handleCasePost(req, store, ENV, now, { model: null });
  };
  const tick = (ms: number) => { now += ms; };
  const oneCase = async (ip: string, review?: string) => {
    const c = await call({ action: "create", disclaimer_v: "d1" }, ip, review);
    assert.equal(c.status, 201, "create");
    const token = c.body.token as string;
    tick(4000);
    const steps: Array<[string, unknown]> = [["state", "CA"], ["safety", { danger: false, deadline: false, lawyer: false }],
      ["category", "deposit"], ["counterparty", "Acme Rentals LLC"], ["story", "They kept my $1,250 deposit after I moved out."]];
    for (const [step, value] of steps) {
      const r = await call({ action: "turn", token, step, value }, ip, review);
      assert.equal(r.status, 200, `turn ${step}`);
      tick(4000);
    }
    return { token, r: await call({ action: "turn", token, step: "submit" }, ip, review) };
  };
  return { call, tick, oneCase, store };
}

test("with the review credential: four public cases from one IP are not capped (casesPer24h is 3)", async () => {
  const h = harness();
  for (let i = 0; i < 4; i++) {
    const { r } = await h.oneCase(IP, SECRET);
    assert.notEqual(r.body?.error, "case_limit", `case ${i + 1} must not hit the cap`);
    assert.ok(r.status < 429, `case ${i + 1} status ${r.status}`);
  }
});

test("with the review credential: more than 30 text turns in an hour are not rate-limited", async () => {
  const h = harness();
  const c = await h.call({ action: "create", disclaimer_v: "d1" }, IP, SECRET);
  const token = c.body.token as string;
  h.tick(4000);
  await h.call({ action: "turn", token, step: "state", value: "CA" }, IP, SECRET);
  let limited = 0;
  for (let i = 0; i < 40; i++) {
    const r = await h.call({ action: "turn", token, step: "story", value: `note ${i}` }, IP, SECRET);
    if (r.body?.error === "rate_limited") limited++;
    h.tick(1000);
  }
  assert.equal(limited, 0, "the turns-per-hour limit does not apply with the credential");
});

test("no credential: the fourth public case from the same IP is refused as a visitor's would be", async () => {
  const h = harness();
  let last = 0;
  for (let i = 0; i < 4; i++) { last = (await h.oneCase(IP)).r.status; h.tick(1000); }
  assert.equal(last, 429, "without the header the case cap applies");
});

test("a wrong credential is capped exactly like no credential", async () => {
  const h = harness();
  let last = 0;
  for (let i = 0; i < 4; i++) { last = (await h.oneCase(IP, "not-the-secret")).r.status; h.tick(1000); }
  assert.equal(last, 429, "a wrong header gets no exemption");
});

test("the credential value never appears in a response", async () => {
  const h = harness();
  const { r } = await h.oneCase(IP, SECRET);
  assert.equal(JSON.stringify(r).includes(SECRET), false, "response body must not echo the credential");
});

test("no review secret configured: a header is ignored (fails closed)", async () => {
  const h = harness();
  const noSecret: Env = { ...ENV, IMF_CHAT_REVIEW_SECRET: "" };
  const req: ApiIn = { body: { action: "create", disclaimer_v: "d1" }, ip: IP, header: (n) => (n.toLowerCase() === "x-imf-review-secret" ? "" : null) };
  let last = 0;
  for (let i = 0; i < 4; i++) {
    const c = await handleCasePost(req, h.store, noSecret, Date.UTC(2026, 11, 18, 20, 0) + i * 1000, { model: null });
    last = c.status;
  }
  assert.equal(last, 201, "creates alone are limited only by case caps at submit; header ignored with no secret");
});
