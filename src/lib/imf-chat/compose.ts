// IFDO-REDESIGN (Nick 12-14): the letter is written HERE, on the site, at submit. No queue, no mini.
// Law comes only from a stored law card that was checked once against the state's official text;
// code pastes its quote word for word. The model writes only the visitor's facts, and code checks
// that every number and month it wrote came from the visitor. Anything not covered gets the
// closest ready-made library template (brackets for the visitor to fill), never a made-up cite.
import { getLetter } from "../../data/letters";
import type { LetterCategory } from "../../data/letters/types";
import { DEPOSIT_CARDS, type DepositCard } from "./law-cards/deposit";
import { WAGE_CARDS } from "./law-cards/wages";
import { REFUND_CARDS } from "./law-cards/refunds";

/** Same shape for every problem type. */
export type LawCard = DepositCard;
import { YES_ANSWER, type Facts } from "./intake";
import { federalLetter, pickFederalCard } from "./federal-letters";
import { parkingLetter } from "./parking";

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
  /** NO-GATING 12-17: federal letters on (IMF_FEDERAL_LETTERS=1). Off by default. */
  federal?: boolean;
  /** ANSWERS-1217-A: parking letters from the verified library (IMF_PARKING_CHAT=1). Off by default. */
  parking?: boolean;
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
export function factsProblems(p: string, source: string, opts: { noForwarding?: boolean } = {}): string[] {
  const probs: string[] = [];
  // ANSWERS-1218-L (2): no usable forwarding address was given, so a paragraph that mentions forwarding is refused
  // (the plain letter is used). A topic guard, not a phrase list.
  if (opts.noForwarding && /\bforwarding\b/i.test(p)) probs.push("forwarding_without_address");
  if (/[\[\]{}<>]/.test(p)) probs.push("bracket");
  if (/§|\bv\.\s|\bU\.S\.C\b|\bCode\b|\bStat\b|statute|section \d/i.test(p)) probs.push("law");
  const words = p.trim().split(/\s+/).length;
  if (words < 15 || words > 220) probs.push("length");
  for (const s of strayFacts(p, source)) probs.push(`stray:${s}`);
  for (const w of ungroundedWords(p, source)) probs.push(`ungrounded:${w}`);
  for (const w of ungroundedPhrases(p, source)) probs.push(`ungrounded:${w}`);
  return probs;
}

/** D8 (real-visitor CA run 12-18): the prose added "any damage or cleaning concerns", which the visitor never said.
 *  A content word (6+ letters) must appear in what the visitor wrote, matched on its first five letters.
 *  A paragraph with an unmatched word is rejected and the plain letter stays. */
/** D8 (real-visitor CA run 12-18, refined 16:20): the prose must not add a SITUATION the visitor never described.
 *  Only claim-bearing words are checked: a damage, a repair, a lease term, a witness, a threat. Ordinary wording
 *  ("explanation", "keeping", "provided") is not checked, so natural prose is not refused. A claim word counts as
 *  grounded when the visitor wrote it (first five letters). A paragraph with an ungrounded claim word is refused. */
const CLAIM_WORDS = new Set(["damage", "damages", "damaged", "cleaning", "repairs", "repair", "repaired", "inspection", "inspected",
  "pets", "pet", "roommate", "roommates", "lease", "notice", "warning", "warned", "mold", "eviction", "evicted", "lawsuit", "sued",
  "contract", "agreement", "receipts", "receipt", "photos", "photographs", "witnesses", "witness", "police", "threat", "threats",
  "threatened", "attorney", "lawyer", "complaint", "complaints", "violation", "violations", "neglect", "neglected", "harassment",
  "retaliation", "retaliated", "injury", "injured", "theft", "stolen", "forged", "signed", "texted", "voicemail"]);
/** P2 (IFDO-PROSE-READ-1218): a characterization or non-event the visitor did not write is refused, phrase by phrase.
 *  "in good faith", "expected to be paid", "no explanation", "no response" are checked against the visitor's text. */
const CHARACTER_PHRASES = ["good faith", "expected to be paid", "expected to", "no explanation", "no response", "no reply",
  "no answer", "received no", "upset", "angry", "frustrat", "motive", "intentional", "deliberate", "afraid", "worried", "anxious",
  // IFDO-PROSE-READ-1219: the TX prose defect ("Nothing in the notes indicates a reply ... no record of any response",
  // "worked those two weeks in full") and the CA non-event ("in full" as a characterization of work or payment).
  "no record", "any response", "any reply", "nothing in", "indicates a reply", "in full",
  // P3 (IFDO-PROSE-READ-1219): the CA defect, a forwarding address the visitor did not give (answered "No, not yet").
  "have not yet provided a forwarding",
  // IFDO-PROSE-READ-1219 (TX rerun 20:30): a purpose the visitor did not give ("so that this matter is addressed in writing").
  "so that this matter", "writing to you directly",
  // ANSWERS-1218-J (TX read 20:57): a non-event the visitor never mentioned ("or a payment date").
  "payment date",
  // IFDO-TEST-EXEMPT-3 (CA rerun 21:40): a non-event the visitor never described ("any other statement about why").
  "any other statement"];
export function ungroundedPhrases(p: string, source: string): string[] {
  const norm = (t: string) => t.toLowerCase().replace(/\s+/g, " ");
  const lp = norm(p);
  const ls = norm(source);
  return CHARACTER_PHRASES.filter((ph) => lp.includes(ph) && !ls.includes(ph));
}

export function ungroundedWords(p: string, source: string): string[] {
  const src = new Set((source.toLowerCase().match(/[a-z]+/g) ?? []).map((w) => w.slice(0, 5)));
  const miss = new Set<string>();
  for (const w of p.toLowerCase().match(/[a-z]+/g) ?? []) {
    if (!CLAIM_WORDS.has(w)) continue;
    if (!src.has(w.slice(0, 5))) miss.add(w);
  }
  return [...miss];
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

// ---------- per-problem letter kinds ----------

/** One problem type with law cards: who writes to whom, what the facts are, what is demanded. */
type Kind = {
  cards: Record<string, LawCard>;
  role: string; other: string; topic: string; subject: string; lawIntro: string;
  steps: Array<[string, string]>;           // intake steps fed to the model, with labels
  plainSaid: Array<[string, string]>;       // intake steps listed in the plain (no-model) version
  plainIntro: (inp: ComposeIn) => string[];
  demand: (inp: ComposeIn, due: string | null) => string;
  defaultNext: string;
  extra?: (inp: ComposeIn) => string;       // e.g. where to send it
  /** The cards only fit some stories in this category (e.g. final pay needs a job that ended). */
  applies?: (inp: ComposeIn) => boolean;
  /** Respond-by date = today + the card's deadline_days (the statute's waiting period), never earlier. */
  waitFromCard?: boolean;
  /** A sentence placed before the law quote, e.g. "This letter is my written demand...". */
  preamble?: (card: LawCard) => string;
};

const KINDS: Record<string, Kind> = {
  refund: {
    cards: REFUND_CARDS, role: "customer", other: "business", topic: "a refund the business has not given",
    subject: "Written demand for a refund", lawIntro: "", // ANSWERS-1219-O: the preamble already says the demand is required; no repeat
    steps: [["story", "What happened"], ["amount", "Amount paid"], ["dates", "Key dates"], ["tried", "What I already tried"], ["want", "What I want"]],
    plainSaid: [["story", "What happened"], ["dates", "Key dates"], ["tried", "What I already tried"]],
    plainIntro: (inp) => [
      "I paid you and have not received the refund I am owed.",
      ...(inp.facts.amount_usd != null ? [`The amount is ${money(inp.facts.amount_usd)}.`] : []),
    ],
    demand: (inp, due) => `Please refund me ${inp.facts.amount_usd != null ? money(inp.facts.amount_usd) : "the full amount I paid"}${byClause(due)}.`,
    defaultNext: "file a claim in small claims court",
    waitFromCard: true,
    // The "unfair or deceptive" sentence is the visitor's own claim: used only when they answered yes.
    applies: (inp) => YES_ANSWER.test(inp.answers.unfair ?? ""),
    preamble: (card) => `I believe keeping my money without giving the refund is an unfair and deceptive practice. This letter is the written demand that ${card.cite} requires before I can sue.`,
  },
  deposit: {
    cards: DEPOSIT_CARDS, role: "tenant", other: "landlord", topic: "a security deposit",
    subject: "Return of my security deposit", lawIntro: "law sets a deadline for this.",
    steps: [["story", "What happened"], ["address", "Landlord's mailing address"], ["rental_address", "Rental address"], ["moveout", "Move-out"], ["amount", "Deposit amount"],
      ["asked", "When and how I asked for it back"], ["forwarding", "Forwarding address given"],
      ["deductions", "What they said about deductions"], ["dates", "Key dates"], ["tried", "What I already tried"]],
    plainSaid: [["story", "What happened, in my words"], ["moveout", "Move-out"], ["asked", "When I asked for my deposit back"], ["forwarding", "Forwarding address"],
      ["deductions", "Deductions"], ["dates", "Key dates"], ["tried", "What I already tried"]],
    plainIntro: (inp) => [
      inp.facts.rental_address ? `I rented ${inp.facts.rental_address} from you.` : "I rented my home from you.",
      ...(inp.facts.amount_usd != null ? [`I paid you a security deposit of ${money(inp.facts.amount_usd)}.`] : []),
    ],
    demand: (inp, due) => {
      const what = inp.facts.amount_usd != null ? `my ${money(inp.facts.amount_usd)} security deposit` : "my full security deposit";
      // Florida gives no right to an itemized list; 83.49(3)(a) gives 15 days, or a 30-day notice of claim.
      if (inp.state === "FL") return `Please return ${what}. Under Fla. Stat. § 83.49(3)(a), it is due within 15 days after the rental agreement ended, unless within 30 days you send me written notice of a claim stating its amount and reason, by certified mail to my last known mailing address, or by e-mail if we signed an addendum agreeing to e-mail notices under § 83.505. If you miss the 30-day notice, you forfeit the right to impose a claim upon the security deposit.`;
      return `Please return ${what}, or send me a written, itemized list of any deductions together with the rest of the deposit${byClause(due)}.`;
    },
    defaultNext: "file a claim in small claims court",
    extra: (inp) => { const a = usableAddress(inp.answers.forwarding_more ?? inp.answers.forwarding); return a ? `You can send it to the forwarding address I gave you (${oneLine(a)}).` : ""; },
  },
  wages: {
    cards: WAGE_CARDS, role: "former employee", other: "former employer", topic: "unpaid final wages",
    subject: "My unpaid final wages", lawIntro: "law sets a deadline for paying final wages.",
    steps: [["story", "What happened"], ["amount", "Amount owed"], ["dates", "Key dates"], ["tried", "What I already tried"], ["want", "What I want"]],
    plainSaid: [["story", "What happened"], ["dates", "Key dates"], ["tried", "What I already tried"]],
    plainIntro: (inp) => [
      "I worked for you and have not been paid all of my final wages.",
      ...(inp.facts.amount_usd != null ? [`You owe me ${money(inp.facts.amount_usd)}.`] : []),
    ],
    demand: (inp, due) => `Please pay me ${inp.facts.amount_usd != null ? `the ${money(inp.facts.amount_usd)} you owe me` : "all of my unpaid final wages"}${byClause(due)}.`,
    defaultNext: "file a wage claim with the state labor department",
    // Final-pay law only when the VISITOR says the job ended (no software judgment); else the library letter.
    applies: (inp) => YES_ANSWER.test(inp.answers.ended ?? ""),
  },
};

function factsSystem(k: Kind): string {
  return [
    `You write the facts section of a ${k.role}'s letter to a ${k.other} about ${k.topic}: ONE or TWO short paragraphs.`,
    `Write in the first person, as the ${k.role}, addressed to the ${k.other} as 'you'. Make it compelling: clear chronology, specific, confident and firm, never rude.`,
    "Turn the notes into good prose only. You are not a lawyer: give no legal advice or legal conclusions, and never say anyone broke a law.",
    "Use ONLY the facts in the notes. Never add a fact, date, amount, name or address that is not in the notes.",
    "Do not describe a notice, letter, call, warning, damage, inspection, repair or document unless the notes say it happened.",
    "Restate only what the visitor said. Do not add a feeling, a motive, a character judgment (in good faith, expected, upset, ignored), or a non-event such as no explanation or no response unless the notes say it. Texting someone is not the same as getting no reply.",
    "State each fact once. Leave out a fact the visitor answered No to when it does not help the sender (for example, no forwarding address was given), and do not repeat a point in another sentence.",
    "Copy every date and dollar amount exactly as the notes write it. Do not convert or compute dates or amounts.",
    "Do not mention any law, statute, code, section, deadline rule, penalty, court case or legal right. The law is added separately.",
    "Do not make demands or threats; the demand is added separately. Do not greet or sign off.",
    "No brackets, no placeholders, no headings, no lists. 40 to 160 words. Output only the paragraph text.",
  ].join("\n");
}

/** ANSWERS-1218-L (1): a bare "No" to a yes/no question ("No", "No, not yet.") is never passed to the prose model,
 *  for every letter type. The model cannot restate what it never sees. */
export function isBareNo(a: string | null | undefined): boolean {
  return /^\s*(?:no|nope)\b[\s,.!]*(?:not yet|yet|not really|not at all)?[\s,.!]*$/i.test(a ?? "");
}
/** ANSWERS-1218-L (2): true when the visitor gave a usable forwarding address. */
export function forwardingGiven(answers: Record<string, string>): boolean {
  return !!usableAddress(answers.forwarding_more ?? answers.forwarding);
}

function notes(k: Kind, inp: ComposeIn): string {
  const lines: string[] = [];
  for (const [key, label] of k.steps) {
    const a = inp.answers[key] ?? inp.answers[`${key}_more`];
    if (a && !isBareNo(a)) lines.push(`${label}: ${a}`);
    if (inp.answers[key] && inp.answers[`${key}_more`] && !isBareNo(inp.answers[key]) && !isBareNo(inp.answers[`${key}_more`])) lines.push(`${label} (more): ${inp.answers[`${key}_more`]}`);
  }
  if (inp.facts.counterparty) lines.push(`The ${k.other}: ${inp.facts.counterparty}`);
  return lines.join("\n");
}

/** Unit 3 (IFDO-AI-VIA-MINI-KEY): the exact system + user prompt the facts paragraph is written from.
 *  The mini sends these to the model through the SN router; the site's checks stay the same. */
export function factsPromptFor(inp: ComposeIn): { system: string; user: string } | null {
  const k = inp.category ? KINDS[inp.category] : undefined;
  const card = lawCard(inp.category, inp.state);
  if (!k || !card || (k.applies && !k.applies(inp))) return null;
  return { system: factsSystem(k), user: `Notes from the ${k.role}:\n${notes(k, inp)}` };
}

/** The plain facts list is the only text that carries this line; a letter with it still has no prose paragraph. */
export const PLAIN_FACTS_MARK = "The facts, in my own words:";

function plainFacts(k: Kind, inp: ComposeIn): string {
  const bullets = k.plainSaid.flatMap(([key, label]) => {
    const v = factSentence(key, inp.answers[`${key}_more`] ?? inp.answers[key] ?? "");
    return v ? [[label, v] as const] : [];
  });
  let out = k.plainIntro(inp).join(" ");
  if (bullets.length) out += "\n\n" + PLAIN_FACTS_MARK + "\n" + bullets.map(([l, v]) => `- ${l}: ${oneLine(v!)}`).join("\n");
  return out;
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
/** D1 (IFDO-REAL-VISITOR-DEFECTS-1218): a forwarding answer is an address only when it has a number and a word
 *  and is not a yes/no reply ("No, not yet." must never be read out as an address). */
/** D4: the due-date clause, or nothing when no date was given. */
const byClause = (due: string | null) => (due ? ` by ${due}` : "");
export function usableAddress(s: string | undefined | null): string | null {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  if (!t || !/\d/.test(t) || !/[a-z]/i.test(t) || /^(yes|no)\b/i.test(t)) return null;
  return t;
}
/** D2: the visitor's next step must read after "I plan to": a verb phrase, or a known phrase turned into one. */
export function nextStepPhrase(s: string | null | undefined, fallback: string): string {
  const t = (s ?? "").replace(/\s+/g, " ").trim().replace(/\.$/, "");
  if (!t) return fallback;
  if (/^(file|sue|send|ask|talk|contact|report|take|call|write|request|demand|move|sign|apply|seek|hire|get|bring)\b/i.test(t)) return t;
  const complaint = /^an? complaint (?:to|with) (.+)$/i.exec(t);
  if (complaint) return `file a complaint with ${complaint[1]}`;
  const report = /^an? report to (.+)$/i.exec(t);
  if (report) return `report them to ${report[1]}`;
  if (/small claims|court|lawsuit|\bsue\b/i.test(t)) return "file a claim in small claims court";
  if (/labor|labour|agency|department|complaint/i.test(t)) return "file a complaint with your state labor agency";
  if (/attorney|lawyer|legal aid/i.test(t)) return "talk to a lawyer or legal aid office";
  return fallback;
}
/** D3: a yes/no reply or a bare fragment is not a fact. Returns the fact sentence, or null to leave the line out. */
export function factSentence(key: string, v: string): string | null {
  const t = v.replace(/\s+/g, " ").trim();
  if (key === "forwarding") return usableAddress(t);
  if (key === "deductions") {
    if (/^yes\b/i.test(t)) return "You sent me an itemized list of deductions.";
    if (/^no\b/i.test(t)) return "You did not send me an itemized list of deductions.";
  }
  if (key === "tried" && /^(no one|nobody|none|nothing|no)\b/i.test(t)) return "I have not tried anything yet.";
  if (key === "story") return stripSelfIntro(t) || null;
  return t || null;
}
/** D6 (IFDO-REAL-VISITOR-DEFECTS-1218): a visitor's own name typed in the story ("I'm Jordan Avery.", "I m Jordan Avery",
 *  "My name is Jordan Avery,") is not a fact of the case and must not land in the facts line. The letter keeps its blanks. */
export function stripSelfIntro(text: string): string {
  return text
    .replace(/\b(?:[Mm]y name is|[Tt]his is|[Ii](?:['\u2019]\s?|\s)m|[Ii] am)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?[.,;:]?\s*/g, "")
    .replace(/^\s+/, "")
    .trim();
}

export const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const longDate = (d: Date, tz = "UTC") => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: tz });
/** The letter's date is the visitor's local date, not the server's (UTC runs ahead in the evening). */
const STATE_TZ: Record<string, string> = {
  AK: "America/Anchorage", HI: "Pacific/Honolulu", AZ: "America/Phoenix",
  CA: "America/Los_Angeles", NV: "America/Los_Angeles", OR: "America/Los_Angeles", WA: "America/Los_Angeles",
  CO: "America/Denver", ID: "America/Boise", MT: "America/Denver", NM: "America/Denver", UT: "America/Denver", WY: "America/Denver",
  AL: "America/Chicago", AR: "America/Chicago", IA: "America/Chicago", IL: "America/Chicago", KS: "America/Chicago", LA: "America/Chicago",
  MN: "America/Chicago", MO: "America/Chicago", MS: "America/Chicago", ND: "America/Chicago", NE: "America/Chicago", OK: "America/Chicago",
  SD: "America/Chicago", TN: "America/Chicago", TX: "America/Chicago", WI: "America/Chicago",
};
const tzFor = (state: string | null) => (state && STATE_TZ[state]) || "America/New_York";

async function factsParagraph(k: Kind, inp: ComposeIn, model: ModelCall | null): Promise<{ text: string; by: "model" | "plain" }> {
  if (model) {
    const user = `Notes from the ${k.role}:\n${notes(k, inp)}`;
    for (let i = 0; i < 2; i++) {
      try {
        const t = (await model(factsSystem(k), user)).trim();
        if (t && factsProblems(t, inp.visitorText, { noForwarding: !forwardingGiven(inp.answers) }).length === 0) return { text: t, by: "model" };
      } catch {
        // fall through to retry, then the plain version
      }
    }
  }
  return { text: plainFacts(k, inp), by: "plain" };
}

// ---------- the letter ----------

export function lawCard(category: string | null, state: string | null): LawCard | null {
  const k = category ? KINDS[category] : undefined;
  const c = k && state ? k.cards[state] : undefined;
  return c && c.status === "OK" && c.deadline_quote && c.official_url ? c : null;
}
/** Kept for callers/tests written before wages existed. */
export const depositCard = (state: string | null) => lawCard("deposit", state);

export async function composeLetter(inp: ComposeIn, model: ModelCall | null): Promise<Composed> {
  if (inp.parking && inp.category === "parking") {
    const got = parkingLetter(inp.answers.story ?? "", longDate(inp.today, tzFor(inp.state)));
    if (got && letterProblems(got.letter).length === 0) {
      const url = got.defense.sources[0]?.url ?? got.defense.codeCite.url;
      return {
        kind: "template", letter: got.letter, cover: `${TEMPLATE_LINE}\n\n${NOT_ADVICE}`,
        sources: [{ label: got.defense.codeCite.label, url: got.defense.codeCite.url }, { label: got.city.agency, url }],
        verdict: "template",
      };
    }
    return { kind: "none", letter: null, cover: NONE_LINE, sources: [], verdict: "none" };
  }
  if (inp.federal) {
    const pick = pickFederalCard(inp.category, inp.answers.story ?? "");
    if (pick) {
      const dateLine = longDate(inp.today, tzFor(inp.state));
      const who = inp.facts.counterparty ?? "The company or person this concerns";
      const letter = federalLetter(pick, inp.answers.story ?? "", who, dateLine);
      if (letterProblems(letter).length === 0) {
        return {
          kind: "custom", letter, cover: `${NOT_ADVICE}\n\nThe law quoted is from ${pick.card.official_url}`,
          sources: [{ label: pick.card.cite, url: pick.card.official_url }], verdict: "custom", facts_by: "plain",
        };
      }
    }
  }
  const k = inp.category ? KINDS[inp.category] : undefined;
  const card = lawCard(inp.category, inp.state);
  if (!k || !card || (k.applies && !k.applies(inp))) return templateFor(inp.category);

  const facts = await factsParagraph(k, inp, model);
  const stateName = STATE_NAMES[card.state] ?? card.state;
  const who = inp.facts.counterparty ?? (k.other === "landlord" ? "Landlord" : "Employer");
  const tz = tzFor(inp.state);
  // A visitor-chosen deadline is a calendar date (stored yyyy-mm-dd), so it prints in UTC; the default is 14 local days out.
  const waitDays = k.waitFromCard && card.deadline_days ? card.deadline_days : 14;
  const fromWait = new Date(inp.today.getTime() + waitDays * 86400000);
  const chosen = inp.facts.deadline ? new Date(`${inp.facts.deadline}T00:00:00Z`) : null;
  // A visitor-chosen deadline is a calendar date (stored yyyy-mm-dd), so it prints in UTC; a statute's waiting
  // period is never cut short by an earlier chosen date.
  // D4 (IFDO-REAL-VISITOR-DEFECTS-1218, ANSWERS-1218-C a): a date only when the visitor gave one; none means no date.
  // An earlier chosen date than the statute waiting period is replaced by the statute date.
  const dueText = chosen ? (k.waitFromCard && chosen < fromWait ? longDate(fromWait, tz) : longDate(chosen)) : null;

  const law = [(k.lawIntro ? `${stateName} ${k.lawIntro} ${card.cite} says:` : `${card.cite} says:`), "", `"${card.deadline_quote.trim()}"`];
  // ANSWERS-1218-I (IN): the landlord is not liable until the tenant gives a written mailing address. The letter says
  // this is that written notice, quotes the section word for word, and carries the visitor's mailing address line.
  if (card.notice_quote) {
    // IFDO-IN-MAIL-1219: the visitor's own mailing address (asked in Indiana) first, then a forwarding address they gave.
    const mail = usableAddress(inp.answers.tenant_mail_more ?? inp.answers.tenant_mail) ?? usableAddress(inp.answers.forwarding_more ?? inp.answers.forwarding);
    law.push("", `${card.notice_cite ?? card.cite} also says:`, "", `"${card.notice_quote.trim()}"`, "",
      mail ? `This letter is my written notice of my mailing address under that section: ${oneLine(mail)}.` : "This letter is my written notice of my mailing address under that section.");
  }
  if (card.penalty_quote) {
    const other = card.penalty_cite && card.penalty_cite !== card.cite;
    law.push("", other ? `${card.penalty_cite} says:` : "The same section also says:", "", `"${card.penalty_quote.trim()}"`);
  }

  const demand = [
    k.demand(inp, dueText),
    k.extra ? k.extra(inp) : "",
    `If I don't receive ${dueText ? `it by ${dueText}` : "it"}, I plan to ${nextStepPhrase(inp.facts.next_step, k.defaultNext)}.`,
  ].filter(Boolean).join(" ");

  const letter = [
    longDate(inp.today, tz),
    "",
    who,
    "",
    `Re: ${k.subject}${inp.category === "deposit" && inp.facts.rental_address ? ` for ${oneLine(inp.facts.rental_address)}` : ""}`,
    "",
    `Dear ${who}:`,
    "",
    facts.text,
    "",
    ...(k.preamble ? [k.preamble(card), ""] : []),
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
  for (const x of card.extra_urls ?? []) if (!sources.some((y) => y.url === x.url)) sources.push(x);
  const cover = [
    SEND_HOW,
    "Fill in your name and contact line at the bottom. Read every sentence; change anything that isn't exactly right.",
    `The law quoted is copied word for word from ${stateName}'s official statute page, linked below.${inp.category === "deposit" ? " Some cities have extra rules." : ""}`,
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
