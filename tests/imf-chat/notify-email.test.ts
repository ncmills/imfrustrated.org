import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanNotifyEmail, emailFlowOn, notifyEmailField } from "../../src/lib/imf-chat/notify-email";

test("email flow is OFF unless IMF_EMAIL_FLOW=1", () => {
  assert.equal(emailFlowOn({}), false);
  assert.equal(emailFlowOn({ IMF_EMAIL_FLOW: "0" }), false);
  assert.equal(emailFlowOn({ IMF_EMAIL_FLOW: " 1 " }), true);
});

test("accepts a plausible address and normalises it", () => {
  assert.equal(cleanNotifyEmail("  Pat.Doe@Example.COM "), "pat.doe@example.com");
});

test("rejects empty, non-string, no @, two @, no dot, spaces, too short and too long", () => {
  for (const bad of ["", null, 42, "pat.example.com", "a@b@c.com", "pat@example", "pa t@x.com", "a@b.c", "x".repeat(250) + "@a.co"]) {
    assert.equal(cleanNotifyEmail(bad), null, String(bad));
  }
});

test("create-action rule: flag off ignores input; flag on stores a good email, allows blank, refuses a bad one", () => {
  assert.deepEqual(notifyEmailField({}, "pat@example.com"), { ok: true, email: null });
  assert.deepEqual(notifyEmailField({ IMF_EMAIL_FLOW: "1" }, "Pat@Example.com"), { ok: true, email: "pat@example.com" });
  assert.deepEqual(notifyEmailField({ IMF_EMAIL_FLOW: "1" }, undefined), { ok: true, email: null });
  assert.deepEqual(notifyEmailField({ IMF_EMAIL_FLOW: "1" }, "   "), { ok: true, email: null });
  assert.deepEqual(notifyEmailField({ IMF_EMAIL_FLOW: "1" }, "not an email"), { ok: false });
});
