// SEO-CONV-GAPS-1219: the letter chat funnel events exist and are wired. Reads source via process.cwd().
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const tracking = readFileSync(join(process.cwd(), "src/lib/tracking.ts"), "utf8");
const chat = readFileSync(join(process.cwd(), "src/app/letter-chat/LetterChat.tsx"), "utf8");

test("the three chat funnel event names are defined", () => {
  for (const name of ['"chat_started"', '"letter_generated"', '"email_captured"']) assert.ok(tracking.includes(name), name);
});

test("chat events carry no props (no visitor text)", () => {
  for (const fn of ["trackChatStarted", "trackLetterGenerated", "trackEmailCaptured"]) {
    const m = tracking.match(new RegExp(`export function ${fn}\\(\\) \\{\\s*capture\\([^;]*;`));
    assert.ok(m, fn);
    assert.ok(/\{\}\)/.test(m[0]), `${fn} must send {} only`);
  }
});

test("the chat fires start and letter events, the letter one once", () => {
  assert.ok(chat.includes("trackChatStarted();"));
  assert.ok(chat.includes("letterTracked.current = true; trackLetterGenerated();"));
});
