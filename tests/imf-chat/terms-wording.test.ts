import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LETTER_CHAT_SECTION, privacySections, type Para } from "../../src/app/privacy/sections";
import * as C from "../../src/app/letter-chat/copy";
import { NEW_TERMS_FROM, underNewTerms } from "../../src/lib/imf-chat/terms";
import { LinkPrompt } from "../../src/app/letter-chat/link-prompt";

const FROM = "2026-12-26T05:00:00Z";
const PUBLIC = { IMF_CHAT_ENABLED: "1", IMF_CHAT_PUBLIC: "1" };
const chat = (from: string | null) => privacySections(PUBLIC, from).find((s) => s.title === "The letter chat")!.paragraphs;
type P = Exclude<Para, string>;
const find = (ps: Para[], lead: string) => (ps as P[]).find((p) => p.lead === lead)?.text;
const BEFORE = "(chats started before December 26, 2026).";
const AFTER = "(chats started on or after December 26, 2026).";
const APPROVED_NEW = "We keep your case, including what you typed and your letter. We do not promise to delete it by any set date, so treat it as kept. Save or print your letter.";
const OLD_HOW_LONG = (LETTER_CHAT_SECTION.paragraphs as P[]).find((p) => p.lead === "How long we keep it.")!.text;

test("start date is set to the approved 26 December instant; no date gives the approved page", () => {
  assert.equal(NEW_TERMS_FROM, FROM);
  assert.deepEqual(chat(null), LETTER_CHAT_SECTION.paragraphs);
});

test("date set: chats started before it keep the old words, unchanged", () => {
  assert.equal(find(chat(FROM), `How long we keep it ${BEFORE}`), OLD_HOW_LONG);
});

test("date set: IP and email paragraphs are the same words for everyone, old and new chats", () => {
  const unsplit = (chat(FROM) as P[]).filter((p) => !/\(chats started/.test(p.lead));
  assert.deepEqual(unsplit, (LETTER_CHAT_SECTION.paragraphs as P[]).filter((p) => p.lead !== "How long we keep it."));
});

test("date set: new chats get exactly the approved keep wording, no deletion promise, no time limit", () => {
  const fresh = (chat(FROM) as P[]).filter((p) => p.lead.endsWith(AFTER));
  assert.equal(fresh.length, 1);
  assert.equal(fresh[0].lead, `How long we keep it ${AFTER}`);
  assert.equal(fresh[0].text, APPROVED_NEW);
  assert.doesNotMatch(fresh[0].text, /\d+ days|delete it when|is deleted|info@/i);
});

test("the private-link line drops '30 days' only from the start date", () => {
  assert.equal(underNewTerms(Date.parse(FROM) - 1, FROM), false);
  assert.equal(underNewTerms(Date.parse(FROM), FROM), true);
  assert.equal(underNewTerms(Date.parse(FROM), null), false);
  assert.doesNotMatch(C.LINK_PROMPT_NEW, /\d|days/);
});

test("the private-link line renders the old words one millisecond before the date and the new words at the date", () => {
  const props = { before: C.ACK_LINK_PROMPT, after: C.LINK_PROMPT_NEW };
  const old = renderToStaticMarkup(createElement(LinkPrompt, { at: Date.parse(FROM) - 1, ...props }));
  const next = renderToStaticMarkup(createElement(LinkPrompt, { at: Date.parse(FROM), ...props }));
  assert.equal(old, `<p class="text-ink">${C.ACK_LINK_PROMPT}</p>`);
  assert.equal(next, `<p class="text-ink">${C.LINK_PROMPT_NEW}</p>`);
  assert.doesNotMatch(next, /30 days/);
});
