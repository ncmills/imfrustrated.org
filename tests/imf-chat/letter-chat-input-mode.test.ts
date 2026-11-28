import { test } from "node:test";
import assert from "node:assert/strict";
import { showsTextInput } from "../../src/app/letter-chat/input-mode";
import { planNext, type Answers, NO_NAME_LINE, RECIPIENT_PROMPT } from "../../src/lib/imf-chat/intake";

// Answer every planner step with a long non-name line until it reaches recipient / no_name.
function drive(recipient?: string) {
  const a: Answers = {};
  for (let i = 0; i < 40; i++) {
    const n = planNext({ state: "CA", category: "deposit" }, a, "deposit");
    if (typeof n === "string") return n;
    if (n.step === "recipient") {
      if (recipient === undefined) return n;
      a.recipient = recipient;
    } else a[n.step] = "it was a long time ago and nothing happened";
  }
  throw new Error("planner did not settle");
}

test("the recipient re-ask renders a text input", () => {
  const n = drive();
  assert.ok(typeof n === "object" && n.step === "recipient");
  assert.equal(n.prompt, RECIPIENT_PROMPT);
  assert.equal(showsTextInput(n.step, (n as { kind?: string }).kind, false), true);
});

test("the no_name end step renders no input", () => {
  const n = drive("idk");
  assert.equal(n, "no_name");
  assert.ok(NO_NAME_LINE.length > 0);
  assert.equal(showsTextInput("no_name", "end", false), false);
  assert.equal(showsTextInput("no_name", undefined, true), false);
});

test("ordinary text steps still render an input", () => {
  assert.equal(showsTextInput("story", undefined, true), true);
  assert.equal(showsTextInput("confirm", "text", false), true);
});

// FIRM-A2 closing steps (SN 12:22 TO DRV): the deadline offer and the numbered next-step prompt.
function driveTo(target: string, category: string) {
  const a: Answers = {};
  for (let i = 0; i < 40; i++) {
    const n = planNext({ state: "CA", category }, a, category);
    if (typeof n === "string") throw new Error(`settled at ${n} before ${target}`);
    if (n.step === target) return n;
    a[n.step] = n.step === "recipient" ? "Contact Realty" : "it was a long time ago and nothing happened";
  }
  throw new Error(`planner never reached ${target}`);
}

test("the deadline offer renders a text input and names a date", () => {
  const n = driveTo("deadline", "deposit");
  assert.equal(showsTextInput(n.step, n.kind, false), true);
  assert.match(n.prompt, /^Give them until .+\? Say yes, or type another date\.$/);
});

test("the next-step prompt shows every option numbered, one per line, with an input", () => {
  for (const [category, count] of [["deposit", 1], ["credit", 2], ["refund", 2], ["wages", 2]] as const) {
    const n = driveTo("next_step", category);
    assert.equal(showsTextInput(n.step, n.kind, false), true, `${category}: input`);
    const lines = n.prompt.split("\n");
    const numbered = lines.filter((l) => /^\d+\. /.test(l));
    assert.equal(numbered.length, count, `${category}: ${count} numbered option line(s)`);
    numbered.forEach((l, i) => assert.ok(l.startsWith(`${i + 1}. `), `${category}: option ${i + 1} numbered in order`));
    assert.match(lines[lines.length - 1], /or none\.$/, `${category}: decline offered`);
  }
});
