// IFDO unit 3 (IFDO-AI-VIA-MINI-KEY, Control 12-17 10:20): the prose path. The site writes the letter at
// submit with the plain list of facts (instant, no model). The mini polls GET for recent plain-list cases,
// writes the facts paragraph through the SN router (the key never leaves the mini), and POSTs it back.
// POST accepts the paragraph only when the same checks as compose.ts pass (factsProblems, then the whole
// letter through letterProblems); otherwise the plain letter stays. Control-secret only, like review.
import { composeInputFor, err, log, secretEq, type ApiIn, type ApiOut, type Env } from "./case-api";
import { composeLetter, factsPromptFor, factsProblems, forwardingGiven, letterProblems, PLAIN_FACTS_MARK } from "./compose";
import type { ChatStore, CaseRow } from "./store";

export const PROSE_WINDOW_MS = 24 * 60 * 60 * 1000;
export const PROSE_LIST_LIMIT = 200; // D5 (IFDO-REAL-VISITOR-DEFECTS-1218): was 20; beta test traffic filled it, so real cases were never offered
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PARAGRAPH_KEYS = new Set(["case_id", "letter_version", "paragraph"]);

function isPlainLetter(c: CaseRow): boolean {
  return typeof c.letter === "string" && c.letter.includes(PLAIN_FACTS_MARK);
}

function auth(req: ApiIn, env: Env): ApiOut | null {
  const secret = env.IMF_CHAT_REVIEW_SECRET?.trim();
  if (!secret) return err(503, "prose_disabled");
  if (!secretEq(req.header("x-imf-review-secret"), secret)) return err(403, "forbidden");
  return null;
}

/** GET: the cases that still have the plain facts list, with the prompt the mini should send. */
export async function handleProseGet(req: ApiIn, store: ChatStore, env: Env, now = Date.now()): Promise<ApiOut> {
  const denied = auth(req, env);
  if (denied) return denied;
  const since = new Date(now - PROSE_WINDOW_MS).toISOString();
  const rows = await store.listRecentCases(since, PROSE_LIST_LIMIT);
  const items = [];
  for (const c of rows) {
    if (!isPlainLetter(c)) continue;
    const inp = composeInputFor(c, now);
    const p = factsPromptFor(inp);
    if (!p) continue;
    items.push({ case_id: c.id, letter_version: c.letter_version, system: p.system, user: p.user, visitor_text: inp.visitorText });
  }
  return { status: 200, body: { ok: true, items } };
}

/** POST: one paragraph for one case. Recomposes only when every check passes; otherwise changes nothing. */
export async function handleProsePost(req: ApiIn, store: ChatStore, env: Env, now = Date.now()): Promise<ApiOut> {
  const denied = auth(req, env);
  if (denied) return denied;
  const b = (req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : null) as Record<string, unknown> | null;
  if (!b) return err(400, "invalid_json");
  if (Object.keys(b).some((k) => !PARAGRAPH_KEYS.has(k))) return err(400, "unknown_field");
  const { case_id, letter_version, paragraph } = b;
  if (typeof case_id !== "string" || !UUID.test(case_id)) return err(400, "bad_case_id");
  if (typeof letter_version !== "number" || !Number.isInteger(letter_version) || letter_version < 1) return err(400, "bad_letter_version");
  if (typeof paragraph !== "string" || paragraph.length < 40 || paragraph.length > 1600) return err(400, "bad_paragraph");

  const c = await store.getCaseById(case_id);
  if (!c || c.letter_version !== letter_version || c.status !== "pass" || !isPlainLetter(c)) return err(409, "prose_rejected");
  if (Date.parse(c.created_at) < now - PROSE_WINDOW_MS) return err(409, "prose_rejected");

  const inp = composeInputFor(c, now);
  const probs = factsProblems(paragraph.trim(), inp.visitorText, { noForwarding: !forwardingGiven(inp.answers) });
  if (probs.length > 0) {
    // ANSWERS-1219-O (1): name the rule that refused, not the visitor's text. Labels are rule kinds and words from the
    // model's paragraph only (e.g. "ungrounded:damage", "stray:45", "law", "forwarding_without_address").
    log("prose_dropped_checks", c.id, probs.join(","));
    return { status: 200, body: { ok: false, reason: "checks_failed", checks: probs } };
  }
  const composed = await composeLetter(inp, async () => paragraph.trim());
  if (composed.facts_by !== "model" || !composed.letter || letterProblems(composed.letter).length > 0) {
    log("prose_dropped_letter", c.id);
    return { status: 200, body: { ok: false, reason: "letter_checks_failed" } };
  }
  const next = (c.letter_version ?? 0) + 1;  // read before the update: some stores return the same object
  await store.updateCase(c.id, {
    letter: composed.letter, cover: composed.cover, sources: composed.sources, verdict: composed.verdict,
    letter_version: next,
  });
  log("composed_custom_model", c.id);
  return { status: 200, body: { ok: true, letter_version: next } };
}
