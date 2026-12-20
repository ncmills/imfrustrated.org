// Blog citation gate (SN-ANSWERS / NICK-ANSWERS-1219-AE: auto-publish only when every legal quote is verbatim).
// Usage: node scripts/blog-citation-check.mjs <post.mdx> <statutes.jsonl>
// Every double-quoted span of 30+ characters in the post must appear word for word (after quote-mark and
// whitespace normalization) inside some verbatim_text in the statute store. Exit 0 = pass, 1 = fail, 2 = usage.
import { readFileSync } from "node:fs";

export function norm(s) {
  return s
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function loadStore(jsonlText) {
  return jsonlText
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => norm(JSON.parse(l).verbatim_text ?? ""))
    .filter(Boolean);
}

// Legal text = a quoted span of 30+ characters in a paragraph that cites a statute (§, U.S.C., ILCS, Code, Ann.,
// Section, Sec., Stat., Rev., C.F.R., A.R.S., G.L., ch.). Frontmatter is skipped. Quotes elsewhere are not legal text.
const CITE = /§|U\.S\.C\.|C\.F\.R\.|ILCS|A\.R\.S\.|\bG\.L\.|\bCode\b|\bAnn\.|\bStat\.|\bRev\.|\bSection\b|\bSec\.|\bch\.\s*\d/;

// The verified store: every *_quote string in the law cards (each '...'-separated piece is checked on its own).
export function loadCardQuotes(cardFilesText) {
  const out = [];
  for (const m of cardFilesText.matchAll(/"[a-z_]*quote"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
    for (const piece of JSON.parse('"' + m[1] + '"').split(/\s*\.\.\.\s*/)) if (piece.trim()) out.push(norm(piece));
  }
  return out;
}

// No case law (IFDO rule 2026-12-08): a "X v. Y" caption or a reporter citation blocks the post.
const CASE_LAW = /\b[A-Z][A-Za-z.&'-]+(?: [A-Z][A-Za-z.&'-]+)* v\. [A-Z]|\b\d+ (?:U\.S\.|S\. ?Ct\.|F\.(?:2d|3d|4th|\s?Supp\.)|Cal\. ?App\.|N\.E\.|N\.W\.|S\.W\.|So\.|P\.(?:2d|3d)|A\.(?:2d|3d)) \d+/;
// No legal advice: wording that tells the reader what they will win or must do legally.
const ADVICE = /\b(you (?:will|are going to) win|you have a (?:strong |good )?case|you should sue|we recommend (?:suing|filing)|this is legal advice|guaranteed (?:to win|outcome))\b/i;

export function policyProblems(body) {
  const text = body.replace(/^---[\s\S]*?\n---/, "");
  const out = [];
  const c = text.match(CASE_LAW); if (c) out.push("case law: " + c[0]);
  const a = text.match(ADVICE); if (a) out.push("legal advice wording: " + a[0]);
  return out;
}
export function extractQuotes(body) {
  const text = body.replace(/^---[\s\S]*?\n---/, "");
  const out = [];
  for (const para of text.split(/\n\s*\n/)) {
    if (!CITE.test(para)) continue;
    for (const m of para.matchAll(/[\u201C"]([^\u201D"]{30,}?)[\u201D"]/g)) out.push(norm(m[1]));
  }
  return out;
}

// Returns the quoted spans that are NOT verbatim in the store (empty array = pass).
export function unverifiedQuotes(body, storeTexts) {
  return extractQuotes(body).filter((q) => !storeTexts.some((t) => t.includes(q)));
}

if (process.argv[1] && process.argv[1].endsWith("blog-citation-check.mjs")) {
  // usage: node scripts/blog-citation-check.mjs <post.mdx> [more posts...]
  // Store = every quote in src/lib/imf-chat/law-cards/*.ts (official text, verified) plus optional STORE_JSONL.
  const posts = process.argv.slice(2);
  if (!posts.length) { console.error("usage: node scripts/blog-citation-check.mjs <post.mdx> ..."); process.exit(2); }
  const { readdirSync } = await import("node:fs");
  const dir = new URL("../src/lib/imf-chat/law-cards/", import.meta.url);
  let store = loadCardQuotes(readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => readFileSync(new URL(f, dir), "utf8")).join("\n"));
  if (process.env.STORE_JSONL) store = store.concat(loadStore(readFileSync(process.env.STORE_JSONL, "utf8")));
  let failed = 0;
  for (const postPath of posts) {
    const body = readFileSync(postPath, "utf8");
    const problems = unverifiedQuotes(body, store).map((q) => "quote not verbatim in a verified law card: " + q.slice(0, 120)).concat(policyProblems(body));
    if (problems.length) { failed++; console.log(`FAIL ${postPath}`); for (const p of problems) console.log("  - " + p); }
    else console.log(`PASS ${postPath} (${extractQuotes(body).length} legal quote(s) verbatim)`);
  }
  process.exit(failed ? 1 : 0);
}
