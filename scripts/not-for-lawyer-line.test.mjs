// Not-for list guard (Job 8, owner correction 24 Dec): the home page's "What IFDO is not for"
// list has no "You already have a lawyer" item (the letter chat does write for people who have
// a lawyer), and the one approved sentence sits directly under the list.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const src = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8");

const SENTENCE =
  "If you have a lawyer or a court case, you can still write a letter here, but show it to your lawyer before you send it.";

const notForStart = src.indexOf("const notFor:");
const notForEnd = src.indexOf("];", notForStart);
const notForArray = src.slice(notForStart, notForEnd);

const sectionStart = src.indexOf('<section id="not-for"');
const sectionEnd = src.indexOf("{/* ─── Testimonials", sectionStart);
const section = src.slice(sectionStart, sectionEnd);

test("the not-for list has no 'You already have a lawyer' item", () => {
  assert.ok(notForStart >= 0, "notFor array found");
  assert.doesNotMatch(notForArray, /already have a lawyer/i);
});

test("the approved lawyer sentence sits directly under the not-for list", () => {
  assert.ok(sectionStart >= 0 && sectionEnd > sectionStart, "not-for section found");
  const listClose = section.indexOf("</ul>");
  assert.ok(listClose >= 0, "not-for list closes inside the section");
  const after = section.slice(listClose);
  const sentenceAt = after.indexOf(SENTENCE);
  assert.ok(sentenceAt >= 0, "sentence appears after the list, word for word");
  // Directly under: nothing but markup between the list and the sentence.
  const between = after.slice(0, sentenceAt).replace(/<[^>]+>/g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  assert.equal(between.trim(), "", "no visible text between the list and the sentence");
  assert.equal(section.split(SENTENCE).length - 1, 1, "sentence appears once in the section");
});
