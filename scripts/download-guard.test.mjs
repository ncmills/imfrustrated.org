// Guard added 2026-12-20 (Instinct visitor test 12-20: the letter TXT download was never verified to
// open or to match the page). Two checks, source-level so they run in `npm run test:wording`:
//  1. Letter-chat: the .txt is built from exactly the string the page renders (poll.letter).
//  2. FLEET GUARD (repo-wide): any code under src/ that downloads a Blob via an <a download> must attach
//     the anchor before clicking and must not revoke the object URL in the same tick as the click.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function walk(dir, exts, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.has(extname(name))) out.push(p);
  }
  return out;
}

// Returns a list of problems for one source file's blob-download code.
export function findDownloadProblems(src) {
  const problems = [];
  if (!/createObjectURL\s*\(/.test(src)) return problems;
  const click = src.search(/\.click\(\)/);
  if (click === -1) {
    problems.push("createObjectURL without a .click() on an anchor");
    return problems;
  }
  const before = src.slice(0, click);
  if (!/appendChild\s*\(\s*a\s*\)/.test(before.slice(before.search(/createObjectURL/)))) {
    problems.push("anchor is clicked without being attached to document.body");
  }
  const after = src.slice(click);
  const revoke = after.search(/revokeObjectURL\s*\(/);
  if (revoke === -1) {
    problems.push("object URL is never revoked");
  } else if (!/setTimeout\s*\(/.test(after.slice(0, revoke))) {
    problems.push("revokeObjectURL runs in the same tick as click() (download can be cancelled)");
  }
  return problems;
}

test("positive control: the scan flags a same-tick revoke and an unattached anchor", () => {
  const bad = 'const url = URL.createObjectURL(b);\nconst a = document.createElement("a");\na.click();\nURL.revokeObjectURL(url);';
  const found = findDownloadProblems(bad);
  assert.equal(found.length, 2, found.join("; "));
  const good = 'const url = URL.createObjectURL(b);\ndocument.body.appendChild(a);\na.click();\nwindow.setTimeout(() => { URL.revokeObjectURL(url); }, 1000);';
  assert.deepEqual(findDownloadProblems(good), []);
});

test("letter TXT download: file content is exactly the letter text the page shows", () => {
  const src = readFileSync(join(root, "src/app/letter-chat/LetterChat.tsx"), "utf8");
  // Page shows <Highlighted text={poll.letter} />; the download must be given the same value, unmodified.
  assert.match(src, /<Highlighted text=\{poll\.letter\} \/>/);
  assert.match(src, /downloadTxt\(poll\.letter \?\? ""\)/);
  assert.match(src, /new Blob\(\[text\], \{ type: "text\/plain;charset=utf-8" \}\)/);
  assert.match(src, /a\.download = "letter\.txt"/);
});

test("FLEET GUARD: every blob download under src/ attaches the anchor and defers the revoke", () => {
  const files = walk(join(root, "src"), new Set([".ts", ".tsx"]));
  let checked = 0;
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    if (!/createObjectURL\s*\(/.test(src)) continue;
    checked++;
    assert.deepEqual(findDownloadProblems(src), [], f);
  }
  assert.ok(checked >= 1, "scan found no blob downloads at all: the scan is not measuring (expected LetterChat.tsx)");
});
