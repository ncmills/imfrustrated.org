import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  buildReleaseEmail,
  buildTemplateEmail,
  sendVisitorMail,
} from "../visitor-mail";
import type { Letter } from "../template-match";

const letter = {
  slug: "x",
  category: "landlord",
  title: "X",
  metaDescription: "",
  lede: "",
  body: "Dear landlord, please return my deposit.",
  howToUse: [],
  legalContext: [],
  ifThisDoesntWork: "",
  relatedSlugs: [],
  faqs: [],
  publishedAt: "2026-01-01",
} as Letter;

const savedKey = process.env.RESEND_API_KEY;
const savedAllow = process.env.TEST_INBOX_ALLOW;

afterEach(() => {
  if (savedKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = savedKey;
  if (savedAllow === undefined) delete process.env.TEST_INBOX_ALLOW;
  else process.env.TEST_INBOX_ALLOW = savedAllow;
});

test("template email has the exact subject and copy", () => {
  const mail = buildTemplateEmail({ templateLetter: letter });
  assert.equal(mail.subject, "Your template letter, and your custom letter is on the way");
  assert.equal(
    mail.text,
    [
      "Hi, we got your request. Below is the closest letter from our library to your situation. It is a general template, not written for your case, so treat it as a starting point. We are now writing a custom letter for your details and will email it to this address. We aim to send it within 30 minutes.",
      "",
      "Dear landlord, please return my deposit.",
      "",
      "Not legal advice. Reply to this email if something looks wrong.",
    ].join("\n"),
  );
  assert.ok(!mail.text.includes("http"));
});

test("release email has the exact subject and copy", () => {
  const mail = buildReleaseEmail({ customLetterText: "Custom letter body." });
  assert.equal(mail.subject, "Your custom letter");
  assert.equal(
    mail.text,
    [
      "Hi, your custom letter is below, written from the details you gave us. Read it through, check every name, date and amount, and fix anything that is not right before you send it.",
      "",
      "Custom letter body.",
      "",
      "Not legal advice. No link to click; everything is in this email.",
    ].join("\n"),
  );
  assert.ok(!mail.text.includes("http"));
});

test("send guard refuses Nick's address even when it is on the allow-list", async () => {
  process.env.TEST_INBOX_ALLOW = "nicholauscmills@gmail.com";
  process.env.RESEND_API_KEY = "re_test_key";
  let calls = 0;
  const fake = (async () => {
    calls++;
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  await assert.rejects(
    sendVisitorMail(
      { to: "nicholauscmills@gmail.com", subject: "s", text: "t", isTest: true },
      fake,
    ),
  );
  assert.equal(calls, 0);
});

test("send guard refuses a test recipient that is not on the allow-list", async () => {
  process.env.TEST_INBOX_ALLOW = "qa@example.com";
  process.env.RESEND_API_KEY = "re_test_key";
  let calls = 0;
  const fake = (async () => {
    calls++;
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  await assert.rejects(
    sendVisitorMail({ to: "someone@example.com", subject: "s", text: "t", isTest: true }, fake),
  );
  assert.equal(calls, 0);
});

test("no RESEND_API_KEY means not sent, with no fetch", async () => {
  delete process.env.RESEND_API_KEY;
  let calls = 0;
  const fake = (async () => {
    calls++;
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  const res = await sendVisitorMail(
    { to: "visitor@example.com", subject: "s", text: "t", isTest: false },
    fake,
  );
  assert.deepEqual(res, { sent: false, reason: "no key" });
  assert.equal(calls, 0);
});

test("with a key, posts once to Resend with the right payload", async () => {
  process.env.RESEND_API_KEY = "re_test_key";
  const seen: Array<{ url: string; init: RequestInit }> = [];
  const fake = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  const res = await sendVisitorMail(
    { to: "visitor@example.com", subject: "Your custom letter", text: "Body", isTest: false },
    fake,
  );
  assert.deepEqual(res, { sent: true });
  assert.equal(seen.length, 1);
  assert.equal(seen[0].url, "https://api.resend.com/emails");
  assert.equal(seen[0].init.method, "POST");
  assert.equal(
    (seen[0].init.headers as Record<string, string>).Authorization,
    "Bearer re_test_key",
  );
  assert.deepEqual(JSON.parse(String(seen[0].init.body)), {
    from: "I'm Frustrated <info@imfrustrated.org>",
    to: ["visitor@example.com"],
    subject: "Your custom letter",
    text: "Body",
  });
});

test("recipient is trimmed and lowercased before the guard, and that normalized address is what is sent", async () => {
  process.env.TEST_INBOX_ALLOW = "qa@example.com";
  process.env.RESEND_API_KEY = "re_test_key";
  const seen: Array<{ body: string }> = [];
  const fake = (async (_url: string, init: RequestInit) => {
    seen.push({ body: String(init.body) });
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  const res = await sendVisitorMail(
    { to: "  QA@Example.COM ", subject: "s", text: "t", isTest: true },
    fake,
  );
  assert.deepEqual(res, { sent: true });
  assert.equal(seen.length, 1);
  assert.deepEqual(JSON.parse(seen[0].body).to, ["qa@example.com"]);
});

test("send guard cannot be bypassed by case or whitespace on Nick's address", async () => {
  process.env.TEST_INBOX_ALLOW = "nicholauscmills@gmail.com";
  process.env.RESEND_API_KEY = "re_test_key";
  let calls = 0;
  const fake = (async () => {
    calls++;
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  await assert.rejects(
    sendVisitorMail(
      { to: "  NicholausCMills@Gmail.com ", subject: "s", text: "t", isTest: true },
      fake,
    ),
  );
  await assert.rejects(
    sendVisitorMail(
      { to: " NICHOLAUSCMILLS@GMAIL.COM\t", subject: "s", text: "t", isTest: true },
      fake,
    ),
  );
  assert.equal(calls, 0);
});
