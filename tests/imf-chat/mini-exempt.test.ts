// IFDO-TEST-EXEMPT-1218 (Control 15:24): test traffic from the mini skips the per-person turn, case and day caps.
// Everything else is the public path. Any other key is still capped.
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, ipKey, MINI_TEST, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { fakeStore } from "./fake-store";

const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_PUBLIC: "1", IMF_CHAT_BETA_TOKEN: "beta-tok", SIGNAL_TEST_SECRET: "sn-secret", IMF_CHAT_IP_SALT: "salt-1" };
const MINI_IP = "198.51.100.20";
const OTHER_IP = "203.0.113.99";
afterEach(() => { MINI_TEST.key = ""; });

function publicHarness() {
  let now = Date.UTC(2026, 11, 18, 20, 0);
  const store = fakeStore(() => now);
  // Public path: no beta token and no test header.
  const call = (body: unknown, ip: string) => {
    const req: ApiIn = { body, ip, header: () => null };
    return handleCasePost(req, store, ENV, now, { model: null });
  };
  const tick = (ms: number) => { now += ms; };
  const oneCase = async (ip: string) => {
    const c = await call({ action: "create", disclaimer_v: "d1" }, ip);
    assert.equal(c.status, 201, "create");
    const token = c.body.token as string;
    tick(4000);
    const steps: Array<[string, unknown]> = [["state", "CA"], ["safety", { danger: false, deadline: false, lawyer: false }],
      ["category", "deposit"], ["counterparty", "Acme Rentals LLC"], ["story", "They kept my $1,250 deposit after I moved out."]];
    for (const [step, value] of steps) {
      const r = await call({ action: "turn", token, step, value }, ip);
      assert.equal(r.status, 200, `turn ${step}`);
      tick(4000);
    }
    return call({ action: "turn", token, step: "submit" }, ip);
  };
  return { call, tick, oneCase, store };
}

test("mini key: four public cases in a row from the mini IP are not capped (casesPer24h is 3)", async () => {
  const h = publicHarness();
  MINI_TEST.key = ipKey(MINI_IP, ENV)!;
  for (let i = 0; i < 4; i++) {
    const r = await h.oneCase(MINI_IP);
    assert.notEqual(r.body?.error, "case_limit", `case ${i + 1} must not hit the cap`);
    assert.ok(r.status < 429, `case ${i + 1} status ${r.status}`);
  }
});

test("mini key: more than 30 text turns in an hour from the mini IP are not rate-limited", async () => {
  const h = publicHarness();
  MINI_TEST.key = ipKey(MINI_IP, ENV)!;
  const c = await h.call({ action: "create", disclaimer_v: "d1" }, MINI_IP);
  const token = c.body.token as string;
  h.tick(4000);
  await h.call({ action: "turn", token, step: "state", value: "CA" }, MINI_IP);
  let limited = 0;
  for (let i = 0; i < 40; i++) {
    const r = await h.call({ action: "turn", token, step: "story", value: `note ${i}` }, MINI_IP);
    if (r.body?.error === "rate_limited") limited++;
    h.tick(1000);
  }
  assert.equal(limited, 0, "the turns-per-hour limit does not apply to the mini key");
});

test("any other key is still capped: the fourth public case from another IP is refused", async () => {
  const h = publicHarness();
  MINI_TEST.key = ipKey(MINI_IP, ENV)!;
  let last = 0;
  for (let i = 0; i < 4; i++) {
    const r = await h.oneCase(OTHER_IP);
    last = r.status;
    h.tick(1000);
  }
  assert.equal(last, 429, "a non-mini IP hits casesPer24h on its fourth case");
});

test("with the key empty (not set), the mini IP is capped like any visitor", async () => {
  const h = publicHarness();
  MINI_TEST.key = "";
  let last = 0;
  for (let i = 0; i < 4; i++) { last = (await h.oneCase(MINI_IP)).status; h.tick(1000); }
  assert.equal(last, 429, "exemption off: the mini IP is capped");
});
