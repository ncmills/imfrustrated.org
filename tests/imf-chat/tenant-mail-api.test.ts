// ANSWERS-1219-N: a new intake step is not done until the API accepts it. (1) the Indiana tenant_mail turn gets a 200
// through handleCasePost; (2) every step id any stepsFor() plan can return is in the API's PLAN_STEPS.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, PLAN_STEPS, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { stepsFor } from "../../src/lib/imf-chat/intake";
import { DEPOSIT_CARDS } from "../../src/lib/imf-chat/law-cards/deposit";
import { WAGE_CARDS } from "../../src/lib/imf-chat/law-cards/wages";
import { REFUND_CARDS } from "../../src/lib/imf-chat/law-cards/refunds";
import { fakeStore } from "./fake-store";

const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_BETA_TOKEN: "beta-tok", SIGNAL_TEST_SECRET: "sn-secret", IMF_CHAT_IP_SALT: "salt-1" };

test("tenant_mail: the Indiana address turn is accepted by the API (200)", async () => {
  let now = Date.UTC(2026, 11, 19, 4);
  const store = fakeStore(() => now);
  let ipN = 0;
  const call = (body: unknown) => handleCasePost({ body, ip: `198.51.100.${++ipN}`, header: (n: string) => (n.toLowerCase() === "x-imf-beta" ? "beta-tok" : null) } as ApiIn, store, ENV, now);
  const c = await call({ action: "create", disclaimer_v: "d1" });
  assert.equal(c.status, 201);
  const token = c.body.token as string;
  now += 4000;
  for (const [step, value] of [["state", "IN"], ["safety", { danger: false, deadline: false, lawyer: false }], ["category", "deposit"],
    ["counterparty", "Harbor Point Apartments"], ["story", "They kept my deposit after I moved out."]] as const) {
    assert.equal((await call({ action: "turn", token, step, value })).status, 200, `step ${step}`);
  }
  const r = await call({ action: "turn", token, step: "tenant_mail", value: "9 Pine Road, Gary, IN 46401" });
  assert.equal(r.status, 200, JSON.stringify(r.body));
});

test("every step id any stepsFor() plan can return is accepted by the API", () => {
  const states = [null, ...Object.keys(DEPOSIT_CARDS), ...Object.keys(WAGE_CARDS), ...Object.keys(REFUND_CARDS)];
  const cats = ["deposit", "refund", "wages", "credit", "repair", "insurance", "other"];
  const missing = new Set<string>();
  for (const cat of cats) for (const st of states) for (const s of stepsFor(cat, {}, st)) if (!PLAN_STEPS.includes(s.id)) missing.add(s.id);
  assert.deepEqual([...missing], [], `step ids the API refuses: ${[...missing].join(",")}`);
});

// ANSWERS-1219-P (1): the rental-address step is accepted by the API (a new intake step is done only when the API takes it).
test("rental_address: the deposit rental-address turn is accepted by the API (200)", async () => {
  let now = Date.UTC(2026, 11, 19, 4);
  const store = fakeStore(() => now);
  let ipN = 0;
  const call = (body: unknown) => handleCasePost({ body, ip: `198.51.100.${++ipN}`, header: (n: string) => (n.toLowerCase() === "x-imf-beta" ? "beta-tok" : null) } as ApiIn, store, ENV, now);
  const c = await call({ action: "create", disclaimer_v: "d1" });
  const token = c.body.token as string;
  now += 4000;
  for (const [step, value] of [["state", "UT"], ["safety", { danger: false, deadline: false, lawyer: false }], ["category", "deposit"],
    ["counterparty", "Canyon View Apartments"], ["story", "They kept my deposit after I moved out."]] as const) {
    assert.equal((await call({ action: "turn", token, step, value })).status, 200, `step ${step}`);
  }
  const r = await call({ action: "turn", token, step: "rental_address", value: "12 Cedar Lane, Provo, UT 84601" });
  assert.equal(r.status, 200, JSON.stringify(r.body));
});
