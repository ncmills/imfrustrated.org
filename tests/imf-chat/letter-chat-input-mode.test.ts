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
