// IFDO-REDESIGN (Nick 12-14): the letter is written HERE, on the site, at submit. No queue, no mini.
// Law comes only from a stored law card that was checked once against the state's official text;
// code pastes its quote word for word. The model writes only the visitor's facts, and code checks
// that every number and month it wrote came from the visitor. Anything not covered gets the
// closest ready-made library template (brackets for the visitor to fill), never a made-up cite.
import { getLetter } from "../../data/letters";
import type { LetterCategory } from "../../data/letters/types";
import { DEPOSIT_CARDS, type DepositCard } from "./law-cards/deposit";
import type { Facts } from "./intake";

export type Composed = {
  kind: "custom" | "template" | "none";
  letter: string | null;
  cover: string;
  sources: Array<{ label: string; url: string }>;
  verdict: string;
  /** For logs only: which path wrote the facts ("model" | "plain"). */
  facts_by?: "model" | "plain";
};

export type ComposeIn = {
  state: string | null;
  category: string | null;
  facts: Facts;
  /** Visitor answers by step (redacted text as stored). */
  answers: Record<string, string>;
  /** All visitor text, joined: the only allowed source of numbers and month names. */
  visitorText: string;
  lawyer: boolean;
  today: Date;
};

export type ModelCall = (system: string, user: string) => Promise<string>;

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

/** Closest ready-made library letter per intake category. insurance / other have none. */
export const TEMPLATE_FOR: Record<string, { category: LetterCategory; slug: string } | undefined> = {
  deposit: { category: "landlord", slug: "security-deposit-demand" },
  refund: { category: "consumer", slug: "refund-demand-merchant" },
  wages: { category: "employer", slug: "final-paycheck-demand" },
  credit: { category: "consumer", slug: "credit-report-dispute" },
  repair: { category: "landlord", slug: "repair-request-formal" },
};

const SITE = "https://imfrustrated.org";
const NOT_ADVICE = "This is a free self-help letter, not legal advice. Read it all before you send it.";
const SEND_HOW = "Send it in a way you can prove: certified mail with return receipt, plus email if you have one. Keep a copy.";

export const TEMPLATE_LINE =
  "Here is our ready-made letter for this kind of problem. Fill in every part in [brackets] with your own details before you send it.";
export const NONE_LINE =
  "We don't have a letter for this kind of problem yet. Our free letter library is at imfrustrated.org/letters, and LawHelp.org lists free legal aid in every state.";

export function templateFor(category: string | null): Composed {
  const t = category ? TEMPLATE_FOR[category] : undefined;
  const lt = t ? getLetter(t.category, t.slug) : undefined;
  if (!t || !lt) return { kind: "none", letter: null, cover: NONE_LINE, sources: [], verdict: "none" };
  const url = `${SITE}/letters/${t.category}/${t.slug}`;
  return {
    kind: "template",
    letter: lt.body,
    cover: `${TEMPLATE_LINE}\n\nThe full guide, with how to use it and your state's rules, is at ${url}\n\n${NOT_ADVICE}`,
    sources: [{ label: lt.title.replace(/\s*\(.*$/, ""), url }],
    verdict: "template",
  };
}

// ---------- deterministic checks ----------

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_ABBR = MONTHS.map((m) => m.slice(0, 3));

function numbersIn(s: string): string[] {
  return (s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, "").replace(/\.0+$/, ""));
}

/** Every number and month name in `out` must appear in `source`. Returns the strays (empty = ok). */
export function strayFacts(out: string, source: string): string[] {
  const srcNums = new Set(numbersIn(source));
  const strays = numbersIn(out).filter((n) => !srcNums.has(n));
  const low = source.toLowerCase();
  for (const w of out.toLowerCase().match(/[a-z]+/g) ?? []) {
    const i = MONTHS.indexOf(w);
    // "may" is also a verb: only count it as a month when the source never uses it at all and a number follows.
    if (i >= 0 && w !== "may" && !low.includes(w) && !new RegExp(`\\b${MONTH_ABBR[i]}\\b`).test(low)) strays.push(w);
  }
  return strays;
}

/** Facts paragraph must be plain prose: no law, no brackets, no placeholders. */
export function factsProblems(p: string, source: string): string[] {
  const probs: string[] = [];
  if (/[\[\]{}<>]/.test(p)) probs.push("bracket");
  if (/§|\bv\.\s|\bU\.S\.C\b|\bCode\b|\bStat\b|statute|section \d/i.test(p)) probs.push("law");
  const words = p.trim().split(/\s+/).length;
  if (words < 15 || words > 220) probs.push("length");
  for (const s of strayFacts(p, source)) probs.push(`stray:${s}`);
  return probs;
}

/** Whole-letter gate: the only brackets allowed are the visitor's own signature lines. */
export const ALLOWED_BRACKETS = new Set(["[Your name]", "[Your signature]", "[Your phone or email]"]);
export function letterProblems(letter: string): string[] {
  const probs: string[] = [];
  for (const b of letter.match(/\[[^\]]*\]/g) ?? []) if (!ALLOWED_BRACKETS.has(b)) probs.push(`bracket:${b}`);
  if (/\bv\.\s+[A-Z]/.test(letter)) probs.push("case_cite");
  if (/\bundefined\b|\bnull\b|NaN/.test(letter)) probs.push("hole");
  return probs;
}

// ---------- facts paragraph ----------

const FACTS_SYSTEM = [
  "You write ONE or TWO short paragraphs for a tenant's letter to a landlord about a security deposit.",
  "Write in the first person, as the tenant, addressed to the landlord as 'you'. Plain, calm, firm.",
  "Use ONLY the facts in the tenant's notes. Never add a fact, date, amount, name or address that is not in the notes.",
  "Copy every date and dollar amount exactly as the notes write it. Do not convert or compute dates or amounts.",
  "Do not mention any law, statute, code, section, deadline rule, penalty, court case or legal right. The law is added separately.",
  "Do not make demands or threats; the demand is added separately. Do not greet or sign off.",
  "No brackets, no placeholders, no headings, no lists. 40 to 160 words. Output only the paragraph text.",
].join("\n");

const FACT_STEPS: Array<[string, string]> = [
  ["story", "What happened"], ["address", "Rental address"], ["moveout", "Move-out"], ["amount", "Deposit amount"],
  ["asked", "When and how I asked for it back"], ["forwarding", "Forwarding address given"],
  ["deductions", "What they said about deductions"], ["dates", "Key dates"], ["tried", "What I already tried"],
];

function notes(inp: ComposeIn): string {
  const lines: string[] = [];
  for (const [k, label] of FACT_STEPS) {
    const a = inp.answers[k] ?? inp.answers[`${k}_more`];
    if (a) lines.push(`${label}: ${a}`);
    if (inp.answers[k] && inp.answers[`${k}_more`]) lines.push(`${label} (more): ${inp.answers[`${k}_more`]}`);
  }
  if (inp.facts.counterparty) lines.push(`Landlord: ${inp.facts.counterparty}`);
  return lines.join("\n");
}

function plainFacts(inp: ComposeIn): string {
  const parts: string[] = [];
  const addr = inp.facts.address;
  parts.push(addr ? `I rented ${addr} from you.` : "I rented my home from you.");
  if (inp.facts.amount_usd != null) parts.push(`I paid you a security deposit of ${money(inp.facts.amount_usd)}.`);
  const said: Array<[string, string]> = [["story", "What happened"], ["moveout", "Move-out"], ["asked", "When I asked for my deposit back"], ["forwarding", "Forwarding address"], ["deductions", "What you told me about deductions"], ["dates", "Key dates"], ["tried", "What I already tried"]];
  const bullets = said.map(([k, label]) => [label, inp.answers[`${k}_more`] ?? inp.answers[k]] as const).filter(([, v]) => !!v);
  let out = parts.join(" ");
  if (bullets.length) out += "\n\nThe facts, in my own words:\n" + bullets.map(([l, v]) => `- ${l}: ${oneLine(v!)}`).join("\n");
  return out;
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
export const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const longDate = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

async function factsParagraph(inp: ComposeIn, model: ModelCall | null): Promise<{ text: string; by: "model" | "plain" }> {
  if (model) {
    const user = `Tenant's notes:\n${notes(inp)}`;
    for (let i = 0; i < 2; i++) {
      try {
        const t = (await model(FACTS_SYSTEM, user)).trim();
        if (t && factsProblems(t, inp.visitorText).length === 0) return { text: t, by: "model" };
      } catch {
        // fall through to retry, then the plain version
      }
    }
  }
  return { text: plainFacts(inp), by: "plain" };
}

// ---------- deposit letter ----------

export function depositCard(state: string | null): DepositCard | null {
  const c = state ? DEPOSIT_CARDS[state] : undefined;
  return c && c.status === "OK" && c.deadline_quote && c.official_url ? c : null;
}

export async function composeLetter(inp: ComposeIn, model: ModelCall | null): Promise<Composed> {
  const card = inp.category === "deposit" ? depositCard(inp.state) : null;
  if (!card) return templateFor(inp.category);

  const facts = await factsParagraph(inp, model);
  const stateName = STATE_NAMES[card.state] ?? card.state;
  const who = inp.facts.counterparty ?? "Landlord";
  const due = inp.facts.deadline ? new Date(`${inp.facts.deadline}T00:00:00Z`) : new Date(inp.today.getTime() + 14 * 86400000);
  const amount = inp.facts.amount_usd != null ? `my ${money(inp.facts.amount_usd)} security deposit` : "my full security deposit";
  const fwd = inp.answers.forwarding_more ?? inp.answers.forwarding;

  const law = [`${stateName} law sets a deadline for this. ${card.cite} says:`, "", `"${card.deadline_quote.trim()}"`];
  if (card.penalty_quote) {
    const other = card.penalty_cite && card.penalty_cite !== card.cite;
    law.push("", other ? `${card.penalty_cite} says:` : "The same section also says:", "", `"${card.penalty_quote.trim()}"`);
  }

  const demand = [
    `Please return ${amount}, or send me a written, itemized list of any deductions together with the rest of the deposit, by ${longDate(due)}.`,
    fwd ? `You can send it to the forwarding address I gave you (${oneLine(fwd)}).` : "",
    `If I don't receive it by then, I plan to ${inp.facts.next_step ? oneLine(inp.facts.next_step).replace(/\.$/, "") : "file a claim in small claims court"}.`,
  ].filter(Boolean).join(" ");

  const letter = [
    longDate(inp.today),
    "",
    who,
    "",
    `Re: Return of my security deposit${inp.facts.address ? ` for ${oneLine(inp.facts.address)}` : ""}`,
    "",
    `Dear ${who}:`,
    "",
    facts.text,
    "",
    ...law,
    "",
    demand,
    "",
    "Sincerely,",
    "",
    "[Your name]",
    "[Your phone or email]",
  ].join("\n");

  const lp = letterProblems(letter);
  if (lp.length) {
    console.error("[imf-chat] compose_gate", lp.slice(0, 5).join(","));
    return templateFor(inp.category);
  }
  const sources = [{ label: card.cite, url: card.official_url }];
  if (card.penalty_url && card.penalty_url !== card.official_url) sources.push({ label: card.penalty_cite ?? card.cite, url: card.penalty_url });
  const cover = [
    SEND_HOW,
    "Fill in your name and contact line at the bottom. Read every sentence; change anything that isn't exactly right.",
    `The law quoted is copied word for word from ${stateName}'s official statute page, linked below. Some cities have extra rules.`,
    inp.lawyer ? "Since you have a lawyer or a court case, show this to your lawyer before you send it." : "",
    NOT_ADVICE,
  ].filter(Boolean).join("\n\n");
  return { kind: "custom", letter, cover, sources, verdict: "custom", facts_by: facts.by };
}

// ---------- model (Anthropic Messages API, plain fetch) ----------

export const FACTS_MODEL = "claude-haiku-5-5";

export function anthropicModel(apiKey: string | undefined, fetchImpl: typeof fetch = fetch, timeoutMs = 12000): ModelCall | null {
  if (!apiKey) return null;
  return async (system, user) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const r = await fetchImpl("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: ctl.signal,
        headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: FACTS_MODEL, max_tokens: 600, system, messages: [{ role: "user", content: user }] }),
      });
      if (!r.ok) throw new Error(`model_http_${r.status}`);
      const j = (await r.json()) as { content?: Array<{ type: string; text?: string }> };
      return (j.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
    } finally {
      clearTimeout(t);
    }
  };
}
