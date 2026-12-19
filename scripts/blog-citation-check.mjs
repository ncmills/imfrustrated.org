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

// Legal text = a quoted span of 30+ characters in a paragraph that cites a statute (§, U.S.C., ILCS, Code, Ann.).
// Frontmatter is skipped. Quotes in other paragraphs are not legal text and are not checked.
const CITE = /§|U\.S\.C\.|ILCS|\bCode\b|\bAnn\./;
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
  const [postPath, storePath] = process.argv.slice(2);
  if (!postPath || !storePath) {
    console.error("usage: node scripts/blog-citation-check.mjs <post.mdx> <statutes.jsonl>");
    process.exit(2);
  }
  const store = loadStore(readFileSync(storePath, "utf8"));
  const bad = unverifiedQuotes(readFileSync(postPath, "utf8"), store);
  if (bad.length) {
    console.log(`FAIL ${bad.length} quote(s) not verbatim in the statute store:`);
    for (const q of bad) console.log(`  - ${q.slice(0, 120)}`);
    process.exit(1);
  }
  console.log(`PASS ${extractQuotes(readFileSync(postPath, "utf8")).length} quote(s) verbatim`);
}
