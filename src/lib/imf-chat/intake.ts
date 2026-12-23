/**
 * IFDO-INTAKE-ASK-MISSING Part A: pure intake helpers. No I/O, no model call, no wiring.
 * The chat reads what the visitor already said (rulesExtract), then asks only what is still
 * missing (planNext), one follow-up at most per thin answer, and one correctable confirm line.
 *
 * Model seam: ExtractPass. rulesExtract is the deterministic pass; a later Claude pass can be
 * any (text, ctx) => Facts | Promise<Facts>. Every pass's output goes through guardFacts, then
 * mergeFacts (fills gaps only, never overwrites a known fact). Visitor text never goes to a
 * non-Claude model.
 */

import { WAGE_CARDS } from "./law-cards/wages";
import { REFUND_CARDS } from "./law-cards/refunds";
export type KeyDate = { what: string; date: string; raw: string; year: number | null };
export type Facts = {
  state?: string | null;
  category?: string | null;
  counterparty?: string | null;
  /** "landlord", "employer"...: the role from the story, used only for prompts and the confirm line. */
  counterparty_role?: string | null;
  address?: string | null;
  amount_usd?: number | null;
  /** Worker's overlay_structured shape: date is the visitor's own words; raw is the whole answer. */
  key_dates?: KeyDate[];
  asked?: string | null;
  forwarding?: string | null;
  /** IFDO-IN-MAIL-1219: the visitor's own mailing address, asked only in Indiana (32-31-3-12 needs it in writing). */
  tenant_mail?: string | null;
  /** ANSWERS-1219-P: the address of the place the visitor rented (the rental), never the landlord's mailing address. */
  rental_address?: string | null;
  deductions?: string | null;
  want?: string | null;
  tried?: string | null;
  /** FIRM-A2: ISO yyyy-mm-dd the visitor agreed to; null = declined; undefined = not asked yet. */
  deadline?: string | null;
  /** FIRM-A2: the next step the visitor picked or typed; null = declined; undefined = not asked yet. */
  next_step?: string | null;
};
/** FIRM-A2: the clock (deadline offer) and the category (next-step options) a step may need. */
export type PlanOpts = { today?: Date; category?: string | null };
export type Answers = Record<string, string>;
export type ExtractCtx = { state?: string | null; category?: string | null };
export type ExtractPass = (text: string, ctx: ExtractCtx) => Facts | Promise<Facts>;
export type StepDef = {
  id: string;
  prompt: (f: Facts) => string;
  /** The one follow-up asked when the answer is too thin. */
  more: (f: Facts) => string;
  known: (f: Facts) => boolean;
  thin: (answer: string, f: Facts) => boolean;
};
export type NextStep = { step: string; prompt: string; kind: "text" };

// ---------------------------------------------------------------- amounts

const ONES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const NUM_WORD = "zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand";
const MAX_USD = 10_000_000;

type Hit = { value: number; index: number; end: number };

const MONEY_NOUN = "(?:security\\s+)?(?:deposit|refund|rent|wages?|pay(?:check|ment)?|fees?|charges?|bill|balance|invoice)";
/** A money noun right after the figure: "1,200 deposit", "1200 security deposit". */
const MONEY_AFTER = new RegExp(`^\\s*(?:(?:in|of|for)\\s+)?(?:(?:my|the|a|their)\\s+)?${MONEY_NOUN}\\b`, "i");
/** Money words right before it: "deposit of 1200", "deposit was 1,200", "owes me 1200", "paid 1200". */
const MONEY_BEFORE = new RegExp(
  `(?:\\b${MONEY_NOUN}\\s*(?:of|was|is|:|=|totall?ing|amount(?:ing)? to)?|\\bowe[sd]?(?:\\s+(?:me|us))?|\\bpaid(?:\\s+(?:them|him|her))?|\\bcharged(?:\\s+(?:me|us))?|\\bcost(?:\\s+me)?|\\brefund(?:ed)?(?:\\s+(?:me|us))?)\\s*$`,
  "i",
);

/** A count or time unit right after the figure: "paid 3 months", "owes me 2 weeks" is not money. */
const NOT_MONEY_AFTER = /^\s*(?:(?:more|extra|full|whole|calendar|business)\s+)?(?:months?|days?|weeks?|years?|yrs?|hours?|hrs?|times?|people|persons?|units?|apartments?|rooms?|nights?|%|percent|installments?|payments?|checks?|calls?|emails?|letters?|visits?)\b/i;

const MONTH_RE =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";

/** Blank out date spans so "10/15/2025" or "October 2025" never reads as money. */
function maskDates(t: string): string {
  return t.replace(dateRegex(), (m) => " ".repeat(m.length));
}

function wordNumbers(t: string): Hit[] {
  const out: Hit[] = [];
  const re = new RegExp(`\\b(?:a|${NUM_WORD})(?:[\\s-]+(?:and|${NUM_WORD}))*\\b`, "gi");
  for (const m of t.matchAll(re)) {
    const ws = m[0].toLowerCase().split(/[\s-]+/).filter((w) => w !== "and");
    if (ws.length === 1 && ws[0] === "a") continue;
    let total = 0, cur = 0;
    for (const w of ws) {
      if (w === "a") cur = cur || 1;
      else if (w in ONES) cur += ONES[w];
      else if (w in TENS) cur += TENS[w];
      else if (w === "hundred") cur = (cur || 1) * 100;
      else if (w === "thousand") { total += (cur || 1) * 1000; cur = 0; }
    }
    out.push({ value: total + cur, index: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}

/** Every money figure in the text, in order. bare=false (story mode) needs a money marker. */
export function findAmounts(text: string, opts: { bare?: boolean } = {}): Hit[] {
  const bare = opts.bare ?? true;
  const t = maskDates(String(text ?? ""));
  const hits: Hit[] = [];
  const numRe = /(\$\s*)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?:\s*(k|grand|thousand)\b|(k)(?![a-z]))?(\s*(?:dollars?|bucks|usd)\b)?/gi;
  for (const m of t.matchAll(numRe)) {
    const i = m.index ?? 0;
    // IFDO-CHAT: "US$1,200" / "USD1200" carry a currency prefix, not a word the number sits inside.
    const usd = /\bUSD?$/i.test(t.slice(Math.max(0, i - 3), i));
    if (i > 0 && /[\w./-]/.test(t[i - 1]) && !usd) continue; // inside a word, unit number or date
    const dollar = !!m[1] || usd, mult = (m[4] ?? m[5])?.toLowerCase(), unit = !!m[6];
    const grouped = m[2].includes(",");
    // IFDO-CHAT: in a story, a bare figure counts only when money words anchor it ("my 1,200 deposit",
    // "deposit of 1200", "owes me 1200"); "unit 1200" or "30 days" stay out. Without this the story's
    // amount was dropped and the chat asked for it again.
    const end = i + m[0].length;
    const after = t.slice(end, end + 30);
    const anchored = !NOT_MONEY_AFTER.test(after) &&
      (MONEY_AFTER.test(after) || MONEY_BEFORE.test(t.slice(Math.max(0, i - 40), i)));
    // An anchored bare figure must look like money: not an apartment, unit or room number, and 20 or more.
    const placeNo = /\b(?:apt|apartment|unit|suite|ste|room|rm|no|number|#)\.?\s*#?\s*$/i.test(t.slice(Math.max(0, i - 14), i));
    const anchoredOk = anchored && !placeNo && Number(m[2].replace(/,/g, "")) >= 20;
    if (!bare && !dollar && !mult && !unit && !anchoredOk) continue;
    if (!dollar && !mult && !unit && !grouped && !m[3] && /^(19|20)\d{2}$/.test(m[2])) continue; // a year
    let v = Number(m[2].replace(/,/g, "") + (m[3] ?? ""));
    if (mult) v *= 1000;
    if (Number.isFinite(v) && v >= 0 && v <= MAX_USD) hits.push({ value: Math.round(v * 100) / 100, index: i, end: i + m[0].length });
  }
  for (const w of wordNumbers(t)) {
    const after = t.slice(w.end, w.end + 12).toLowerCase();
    const marker = /^\s*(dollars?|bucks|grand)\b/.test(after);
    const v = /^\s*grand\b/.test(after) ? w.value * 1000 : w.value;
    const hasThousand = /thousand/i.test(t.slice(w.index, w.end));
    if (!bare && !marker && !hasThousand) continue;
    if (v > 0 && v <= MAX_USD) hits.push({ ...w, value: v });
  }
  return hits.sort((a, b) => a.index - b.index);
}

/** The first money figure in the text, or null. Never invents one. */
export function parseAmount(text: string, opts: { bare?: boolean } = {}): number | null {
  const h = findAmounts(text, opts);
  return h.length ? h[0].value : null;
}

// ---------------------------------------------------------------- dates

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function dateRegex(): RegExp {
  return new RegExp(
    "\\b(\\d{4})-(\\d{2})-(\\d{2})\\b" + // 1-3 ISO
    "|\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?\\b" + // 4-6 m/d[/y]
    "|\\b" + MONTH_RE + "(?:\\s+(\\d{1,2})(?:st|nd|rd|th)?)?(?:,?\\s+(?:of\\s+)?((?:19|20)\\d{2}))?\\b", // 7-9
    "gi",
  );
}

function labelFor(before: string): string {
  const b = before.toLowerCase().slice(-40);
  if (/mov(ed|e|ing)[\s-]*out/.test(b)) return "moved out";
  if (/(asked|emailed|texted|called|wrote|sent|request|letter)/.test(b)) return "asked";
  if (/(lease|ended|end of)/.test(b)) return "lease ended";
  if (/mov(ed|e)[\s-]*in/.test(b)) return "moved in";
  return "date";
}

/** Dates in the visitor's words, each with the year only if the visitor gave one. */
export function parseDates(text: string): KeyDate[] {
  const raw = String(text ?? "").trim().slice(0, 300);
  const out: KeyDate[] = [];
  for (const m of raw.matchAll(dateRegex())) {
    let year: number | null = null;
    if (m[1]) {
      const mo = Number(m[2]), d = Number(m[3]);
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      year = Number(m[1]);
    } else if (m[4]) {
      const mo = Number(m[4]), d = Number(m[5]);
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      if (m[6]) year = m[6].length === 2 ? 2000 + Number(m[6]) : Number(m[6]);
    } else if (m[7]) {
      if (/^may$/i.test(m[7]) && !m[8] && !m[9]) continue; // "I may call them"
      if (m[8] && (Number(m[8]) < 1 || Number(m[8]) > 31)) continue;
      if (m[9]) year = Number(m[9]);
    } else continue;
    out.push({ what: labelFor(raw.slice(0, m.index ?? 0)), date: m[0].trim(), raw, year });
  }
  return out;
}

function niceDate(d: string): string {
  return d.replace(new RegExp("\\b" + MONTH_RE, "gi"), (w) => {
    const i = MONTHS.indexOf(w.toLowerCase().slice(0, 3));
    return i >= 0 ? MONTH_NAMES[i] : w;
  });
}

// ---------------------------------------------------------------- names

const ROLE_ONLY = /^(?:the |my |our |a )?(?:landlord|landlady|property manager|manager|owner|company|business|boss|employer|store|shop|insurer|insurance company|contractor|him|her|them|he|she|they|it)$/i;
const COMPLAINT = /\b(?:wont|won't|will not|wouldn't|refus\w*|owe[sd]?|pay|paid|give|gave|keep\w*|kept|return\w*|didn't|did not|doesn't|does not|isn't|stole|charged|ignor\w*|my|me|i|i'm|we|was|were|is|are|has|have|had)\b/i;
/** How-I-asked words: a complaint on their own ("called them"), but legal inside a business name ("Contact Realty"). */
const HOW_ASKED = /\b(?:email\w*|call\w*|text\w*|asked|ask|sent|send|told|tell|wrote|write|contact\w*|tried|try)\b/i;
const HOW_ASKED_WORD = /^(?:email\w*|call\w*|text\w*|asked|ask|sent|send|told|tell|wrote|write|contact\w*|tried|try)$/i;
const FILLER_WORD = /^(?:them|him|her|it|they|back|twice|again|once|and|or|then|but|the|a|to)$/i;

/** A capitalised multi-word name ("Called Home Properties") with at least one real name word beside the how-I-asked word. */
function isBusinessNameWithAskWord(t: string): boolean {
  const words = t.replace(/[,.]/g, " ").split(" ").filter(Boolean);
  if (words.length < 2) return false;
  if (!words.every((w) => /^[A-Z0-9&]/.test(w))) return false;
  return words.some((w) => !HOW_ASKED_WORD.test(w) && !FILLER_WORD.test(w));
}
const NON_ANSWER = /^(?:yes|yep|yeah|y|no|nope|n|ok|okay|idk|i don'?t know|dunno|no idea|no clue|not sure|unsure|none|nothing|n\/a|na)[.!]?$/i;

/** True only for something that reads like a name, never a complaint sentence or a bare role. */
const BUSINESS_SUFFIX = /[A-Za-z0-9&.,'-]\s+(?:LLC|L\.L\.C\.|Inc\.?|Incorporated|Ltd\.?|LLP|PLLC|LP|Corp\.?|Corporation|Co\.?|Company|P\.?C\.?)$/i;
const HOW_ASKED_START = /^(?:emailed|called|texted|messaged|wrote|asked|told|phoned|contacted)\b/i;
export function isNameLike(text: string): boolean {
  const t = String(text ?? "").trim().replace(/\s+/g, " ");
  if (t.length < 2 || t.length > 80) return false;
  if (/[?!]/.test(t)) return false;
  // A name ending in a business form is a business name ("We Buy Houses LLC", "Law Offices of ... LLP").
  if (BUSINESS_SUFFIX.test(t) && t.split(" ").length <= 10 && !HOW_ASKED_START.test(t)) return true;
  if (t.length > 60 || t.split(" ").length > 6) return false;
  if (ROLE_ONLY.test(t)) return false;
  if (NON_ANSWER.test(t)) return false;
  // A hyphenated brand ("Pay-Less Shoes") is one word, not the verb "pay".
  if (COMPLAINT.test(t.replace(/\b[A-Za-z]+-[A-Za-z]+\b/g, "Brand"))) return false;
  if (HOW_ASKED.test(t) && !isBusinessNameWithAskWord(t)) return false;
  return /[a-z]/i.test(t);
}

// ---------------------------------------------------------------- extraction

export const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "Washington, D.C.", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const CATEGORY_RULES: [string, RegExp][] = [
  ["deposit", /\bdeposit\b/i],
  ["wages", /\b(wages?|paycheck|pay ?check|overtime|unpaid hours|final check)\b/i],
  ["repair", /\b(repairs?|leak\w*|mold|no heat)\b/i],
  ["insurance", /\b(insurance|insurer|claim denied|adjuster)\b/i],
  ["credit", /\b(credit report|credit bureau|debt collector)\b/i],
  ["refund", /\b(refund|money back)\b/i],
];
const ROLE_RULES: [string, RegExp][] = [
  ["landlord", /\b(landlord|landlady|property manager|property management|leasing office)\b/i],
  ["employer", /\b(boss|employer)\b/i],
  ["insurer", /\b(insurer|insurance company)\b/i],
  ["contractor", /\b(contractor|builder|roofer|plumber|electrician)\b/i],
];

const STREET = "(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl|Parkway|Pkwy|Terrace|Ter|Circle|Cir|Highway|Hwy)";
/** number + street + type [+ unit], city, 2-letter state, zip. Nothing shorter counts. */
const ADDRESS_RE = new RegExp(
  "\\b\\d{1,6}\\s+[A-Z][\\w.'-]*(?:\\s+[A-Z][\\w.'-]*){0,4}\\s+" + STREET + "\\.?" +
  "(?:,?\\s+(?:Apt|Unit|Suite|Ste|#)\\.?\\s*[\\w-]+)?" +
  ",\\s+[A-Z][A-Za-z.' ]{1,30},\\s+([A-Z]{2})\\s+\\d{5}(?:-\\d{4})?\\b", "g");
/** The address must sit next to the other side, not the visitor's own place. */
const ADDRESS_THEIRS = /\b(?:landlord|company|manager|management|office|owner|contractor|employer|business|store|they(?:'re| are)? (?:at|located)|their address|mail(?:ing)? address|send (?:it|mail) to)\b/i;
const ADDRESS_MINE = /\b(?:moved out of|lived|living|live at|my (?:apartment|place|home|house|unit|old)|rented|renting|I was at|I'm at|I am at)\b/i;
const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean);
const ASKED_HOW = /\b(?:asked|emailed|texted|called|wrote|sent (?:them |him |her )?(?:a )?(?:letter|email|text|message)|requested|demanded)\b/i;
const FORWARDING = /\bforwarding address\b/i;
const DEDUCTIONS = /\b(?:deductions?|itemi[sz]ed|list of (?:charges|damages|repairs))\b/i;
const WANT = /^(?:I|we)\s+(?:want|would like|'d like|need)\b/i;

/** Deterministic pass over the free-text story. Never guesses: unknown stays absent. */
export function rulesExtract(story: string, ctx: ExtractCtx = {}): Facts {
  const t = String(story ?? "");
  const f: Facts = {};
  if (ctx.state) f.state = ctx.state;
  else {
    for (const [code, name] of Object.entries(STATE_NAMES)) {
      if (code !== "DC" && new RegExp("\\b" + name + "\\b", "i").test(t)) { f.state = code; break; }
    }
  }
  f.category = ctx.category ?? CATEGORY_RULES.find(([, re]) => re.test(t))?.[0] ?? null;
  const role = ROLE_RULES.find(([, re]) => re.test(t));
  if (role) f.counterparty_role = role[0];
  const named = t.match(/\b(?:landlord|company|property manager|employer|boss|contractor)(?:\s+is|,)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,4})/);
  if (named) f.counterparty = named[1].replace(/[.,]$/, "");
  const amounts = findAmounts(t, { bare: false });
  const distinct = [...new Set(amounts.map((a) => a.value))];
  if (distinct.length === 1) f.amount_usd = distinct[0];
  else if (distinct.length > 1) {
    const near = amounts.find((a) => /\b(deposit|owe[sd]?|owed|wages?|refund)\b/i.test(t.slice(Math.max(0, a.index - 25), a.end + 15)));
    if (near) f.amount_usd = near.value; // ambiguous with no anchor: left for the amount step
  }
  const dates = parseDates(t);
  if (dates.length) f.key_dates = dates;
  for (const m of t.matchAll(ADDRESS_RE)) {
    const before = t.slice(Math.max(0, (m.index ?? 0) - 60), m.index ?? 0);
    const sentenceStart = before.split(/[.!?]\s+/).pop() ?? "";
    if (STATE_NAMES[m[1]] && ADDRESS_THEIRS.test(sentenceStart) && !ADDRESS_MINE.test(sentenceStart)) { f.address = m[0]; break; }
  }
  // Sentences that already answer a later question, kept in the visitor's own words.
  for (const s of sentences(t)) {
    if (!f.asked && ASKED_HOW.test(s) && parseDates(s).some((d) => d.what === "asked")) f.asked = s;
    if (!f.forwarding && FORWARDING.test(s)) f.forwarding = s;
    if (!f.deductions && DEDUCTIONS.test(s)) f.deductions = s;
    if (!f.want && WANT.test(s)) f.want = s;
  }
  return f;
}

// ---------- unit 2 (Control 12-17): AI follow-ups through the ExtractPass seam ----------
// A cheap model reads the story and fills only the gaps the rules left. It may answer only with text
// that is already in the story: a counterparty must appear word for word in the story, an amount must
// be one findAmounts() found in it. Anything else is dropped. Known rules facts are never overwritten.
// No model output reaches the letter except through these checked fields and the facts paragraph.
export const EXTRACT_SYSTEM =
  "You read one visitor's story about a money or service problem. Reply with ONLY a JSON object with two keys: " +
  "\"counterparty\" (the business or person the visitor has the dispute with, copied exactly from the story, or null) and " +
  "\"amount_usd\" (the main dollar amount the visitor is owed, as a number copied from the story, or null). " +
  "Do not write a letter, legal rules, advice, or any other text. Do not invent names or numbers.";

export type ExtractModel = (system: string, user: string) => Promise<string>;

function jsonObject(raw: string): Record<string, unknown> | null {
  const m = String(raw ?? "").match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]) as unknown;
    return j && typeof j === "object" && !Array.isArray(j) ? (j as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Gap-filling ExtractPass: rules first, then the model's checked answers. Any failure returns the rules result. */
export function aiExtractPass(call: ExtractModel): ExtractPass {
  return async (text, ctx) => {
    const base = rulesExtract(text, ctx);
    let raw: string;
    try {
      raw = await call(EXTRACT_SYSTEM, `Category: ${ctx.category ?? "unknown"}\nState: ${ctx.state ?? "unknown"}\nStory:\n${text}`);
    } catch {
      return base;
    }
    const j = jsonObject(raw);
    if (!j) return base;
    const add: Facts = {};
    const who = typeof j.counterparty === "string" ? j.counterparty.trim() : "";
    if (who && String(text).toLowerCase().includes(who.toLowerCase())) add.counterparty = who;
    const amt = typeof j.amount_usd === "number" ? j.amount_usd : NaN;
    if (Number.isFinite(amt) && findAmounts(String(text), { bare: false }).some((a) => a.value === amt)) add.amount_usd = amt;
    return mergeFacts(base, add);
  };
}

/** Applied to any pass's output: a non-name counterparty is dropped, a non-finite amount too. */
export function guardFacts(f: Facts): Facts {
  const g: Facts = { ...f };
  if (g.counterparty != null && !isNameLike(g.counterparty)) g.counterparty = null;
  if (g.amount_usd != null && !(Number.isFinite(g.amount_usd) && g.amount_usd >= 0 && g.amount_usd <= MAX_USD)) g.amount_usd = null;
  if (g.key_dates) g.key_dates = g.key_dates.filter((k) => k && typeof k.date === "string" && (k.year === null || Number.isInteger(k.year)));
  return g;
}

/** Fill gaps in base from add; a known fact is never overwritten. key_dates merge by `what`. */
export function mergeFacts(base: Facts, add: Facts): Facts {
  const out: Facts = { ...base };
  for (const [k, v] of Object.entries(add) as [keyof Facts, unknown][]) {
    if (k === "key_dates") continue;
    if (v != null && (out[k] == null || out[k] === "")) (out as Record<string, unknown>)[k] = v;
  }
  if (add.key_dates?.length) {
    const have = [...(out.key_dates ?? [])];
    for (const d of add.key_dates) {
      const same = have.findIndex((h) => h.what === d.what && d.what !== "date");
      if (same < 0) have.push(d);
      else if (have[same].year == null && d.year != null) have[same] = d;
    }
    out.key_dates = have;
  }
  return out;
}

// ---------------------------------------------------------------- steps

const words = (s: string) => String(s ?? "").trim().split(/\s+/).filter(Boolean).length;
const dateWith = (f: Facts, what: string) => (f.key_dates ?? []).find((k) => k.what === what);
/** The move-out date: one labelled "moved out", else the story's only unlabelled date (never ask for what the story gave). */
const moveoutDate = (f: Facts) => dateWith(f, "moved out") ?? ((f.key_dates ?? []).filter((k) => k.what === "date").length === 1 ? dateWith(f, "date") : undefined);
const askedDated = (f: Facts) => !!f.asked && (!!dateWith(f, "asked") || parseDates(f.asked).length > 0);
const textStep = (id: "deductions" | "want" | "tried", prompt: string, more: string): StepDef => ({
  id, prompt: () => prompt, more: () => more,
  known: (f) => f[id] != null && f[id] !== "",
  thin: (a) => words(a) <= 2,
});

const COUNTERPARTY: StepDef = {
  id: "counterparty",
  prompt: (f) => (f.counterparty_role === "landlord"
    ? "What is your landlord's name, or the name of the company that manages the place?"
    : "Who is this with? Their name or the business name."),
  more: () => "I need a name to address the letter to. What is the person's or company's name?",
  known: (f) => !!f.counterparty && isNameLike(f.counterparty),
  thin: (_a, f) => !(f.counterparty && isNameLike(f.counterparty)),
};
/** "None", "no money", "nothing", "$0": a full answer that there is no amount at stake. */
const NO_MONEY = /^\s*(?:none|nothing|zero|\$?0|no money|no amount|not about (?:the )?money|n\/a)\b/i;
const AMOUNT: StepDef = {
  id: "amount",
  prompt: (f) => (f.category === "deposit" ? "How much was the deposit?" : "How much money is involved?"),
  more: () => "Roughly how much, in dollars? An estimate is fine.",
  known: (f) => f.amount_usd != null,
  thin: (a, f) => f.amount_usd == null && !NO_MONEY.test(a),
};

export const DEPOSIT_STEPS: StepDef[] = [
  COUNTERPARTY,
  {
    id: "address",
    prompt: (f) => `What is ${f.counterparty ? f.counterparty + "'s" : "their"} mailing address?`,
    more: () => "Can you add the street number, city and zip code?",
    known: (f) => !!f.address && /\d/.test(f.address),
    thin: (a) => !/\d/.test(a) || words(a) <= 2,
  },
  // ANSWERS-1219-P (1): the rental itself, asked once for every deposit letter.
  {
    id: "rental_address",
    prompt: () => "What is the address of the place you rented?",
    more: () => "Can you add the street number, city and zip code?",
    known: (f) => !!f.rental_address && /\d/.test(f.rental_address),
    thin: (a) => !/\d/.test(a) || words(a) <= 2,
  },
  {
    id: "moveout",
    prompt: (f) => {
      const d = moveoutDate(f);
      return d && d.year == null ? `You moved out in ${niceDate(d.date)}. What year was that?` : "When did you move out? A month and year is fine.";
    },
    more: () => "What month and year did you move out?",
    known: (f) => moveoutDate(f)?.year != null,
    thin: (_a, f) => moveoutDate(f)?.year == null,
  },
  AMOUNT,
  {
    id: "asked",
    prompt: () => "When did you ask for the deposit back, and how (email, text, letter, in person)?",
    more: () => "When did you ask, roughly? A month and year is fine.",
    known: (f) => askedDated(f),
    thin: (a, f) => words(a) <= 2 || !askedDated(f),
  },
  {
    id: "forwarding",
    prompt: () => "Did you give them a forwarding address in writing?",
    more: () => "Was that yes or no, and was it in writing?",
    known: (f) => !!f.forwarding,
    thin: (a) => words(a) === 0,
  },
  textStep("deductions", "Did they say why they kept any of it, or send a list of deductions?", "What did they say the deductions were for, if anything?"),
  textStep("want", "What do you want them to do?", "What exactly, and by when? For example, return the full deposit within 14 days."),
];

const STORY_STEP: StepDef = {
  id: "story",
  prompt: () => "What happened? Tell it in your own words.",
  more: () => "Can you say a bit more about what happened?",
  known: () => false,
  thin: (a) => words(a) <= 4,
};

const allDated = (f: Facts) => (f.key_dates ?? []).length > 0 && (f.key_dates ?? []).every((k) => k.year != null);
export const GENERIC_STEPS: StepDef[] = [
  COUNTERPARTY,
  AMOUNT,
  {
    id: "dates",
    prompt: (f) => {
      const d = (f.key_dates ?? []).find((k) => k.year == null);
      return d ? `What year was ${niceDate(d.date)}?` : "What are the key dates? A month and year is fine.";
    },
    more: () => "What month and year was that?",
    known: allDated,
    thin: (_a, f) => !allDated(f),
  },
  textStep("want", "What do you want them to do?", "What exactly, and by when?"),
  textStep("tried", "What have you already tried?", "Who did you contact, how, and roughly when?"),
];

// ---------------------------------------------------------------- FIRM-A2: deadline + next step

const DAY_MS = 86_400_000;
const isoOf = (d: Date) => d.toISOString().slice(0, 10);
const shownIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
};
/** The date offered: today + 14 days (UTC calendar day). */
export function deadlineOffer(today: Date = new Date()): { iso: string; shown: string } {
  const iso = isoOf(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) + 14 * DAY_MS));
  return { iso, shown: shownIso(iso) };
}
const ACCEPT = /^(?:yes|yep|yeah|y|ok|okay|sure|fine|that works|sounds good|good|that one|do that)[\s.!]*$/i;
const DECLINE = /^(?:no|nope|n|none|nothing|not sure|unsure|no idea|idk|i don'?t know|dunno|skip|n\/a|na|no deadline|no thanks|no next step)[\s.!]*$/i;

/** ISO date, null (declined) or undefined (unclear: one follow-up). A typed date must be a real day, today or later. */
export function resolveDeadline(text: string, today: Date = new Date()): string | null | undefined {
  const t = String(text ?? "").trim();
  if (ACCEPT.test(t)) return deadlineOffer(today).iso;
  if (DECLINE.test(t)) return null;
  const m = [...t.matchAll(dateRegex())][0];
  if (!m) return undefined;
  let y: number | null = null, mo: number, d: number;
  if (m[1]) { y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]); }
  else if (m[4]) { mo = Number(m[4]); d = Number(m[5]); if (m[6]) y = m[6].length === 2 ? 2000 + Number(m[6]) : Number(m[6]); }
  else if (m[7] && m[8]) { mo = MONTHS.indexOf(m[7].toLowerCase().slice(0, 3)) + 1; d = Number(m[8]); if (m[9]) y = Number(m[9]); }
  else return undefined; // a month with no day is not a deadline
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const at = (yy: number) => {
    const x = new Date(Date.UTC(yy, mo - 1, d));
    return x.getUTCMonth() === mo - 1 && x.getUTCDate() === d ? x : null;
  };
  let when = at(y ?? today.getUTCFullYear());
  if (when && y == null && when.getTime() < start) when = at(today.getUTCFullYear() + 1);
  if (!when || when.getTime() < start) return undefined;
  return isoOf(when);
}

export type NextOption = { label: string; short: string; match: RegExp };
const SMALL_CLAIMS: NextOption = { label: "Take them to small claims court", short: "small claims court", match: /\bsmall[\s-]*claims?\b|\bcourt\b/i };
/** Agencies only where that category's letter data (src/data/letters) names one: credit-card/consumer
 *  name the CFPB, consumer/hotel name ReportFraud.ftc.gov, employer names the state labor agency.
 *  The deposit and repair letters name none. No dollar limits: the repo has no sourced figures. */
const AGENCY: Record<string, NextOption> = {
  credit: { label: "File a complaint with the Consumer Financial Protection Bureau (CFPB)", short: "a complaint to the CFPB", match: /\bcfpb\b|consumer financial/i },
  refund: { label: "Report them to the FTC at ReportFraud.ftc.gov", short: "a report to the FTC at ReportFraud.ftc.gov", match: /\bftc\b|report ?fraud|federal trade/i },
  wages: { label: "File a wage complaint with your state labor agency", short: "a complaint to your state labor agency", match: /\blabor\b|wage[\s-]and[\s-]hour|labou?r (?:agency|department|board)/i },
};
export function nextStepOptions(category: string | null | undefined): NextOption[] {
  const a = category ? AGENCY[category] : undefined;
  return a ? [SMALL_CLAIMS, a] : [SMALL_CLAIMS];
}
/** The option's short text, the visitor's own step, null (declined) or undefined (a number with no option). */
export function resolveNextStep(text: string, category: string | null | undefined): string | null | undefined {
  const t = String(text ?? "").trim().replace(/\s+/g, " ");
  const opts = nextStepOptions(category);
  if (!t || DECLINE.test(t)) return null;
  // "yes" to a one-option list picks it; with several options it is unclear (one follow-up).
  if (ACCEPT.test(t)) return opts.length === 1 ? opts[0].short : undefined;
  // "I won't go to court" names an option only to refuse it: unclear, ask again.
  if (/\b(?:won'?t|will not|wouldn'?t|don'?t|do not|not|never|no)\b[^.]*\b(?:court|small[\s-]*claims?|cfpb|ftc|labou?r)\b/i.test(t)) return undefined;
  const num = t.match(/^#?(\d{1,2})[.)]?$/);
  if (num) return opts[Number(num[1]) - 1]?.short;
  const hit = opts.filter((o) => o.match.test(t));
  if (hit.length === 1) return hit[0].short;
  return t.slice(0, 200);
}

function closingSteps(category: string | null | undefined, opts: PlanOpts): StepDef[] {
  const today = opts.today ?? new Date();
  const options = nextStepOptions(category);
  return [
    {
      id: "deadline",
      prompt: () => `Give them until ${deadlineOffer(today).shown}? Say yes, or type another date.`,
      more: () => `What date should they have until? For example, ${deadlineOffer(today).shown}. Or say no.`,
      known: (f) => f.deadline !== undefined,
      thin: (_a, f) => f.deadline === undefined,
    },
    {
      id: "next_step",
      // DRV: one option per line (the chat bubble is whitespace-pre-wrap), so the numbered list reads as a list at 390 px.
      prompt: () => `If they don't, what will you do next?\n${options.map((o, i) => `${i + 1}. ${o.label}`).join("\n")}\nType a number, your own next step, or none.`,
      more: () => `Type ${options.length === 1 ? "1" : `a number from 1 to ${options.length}`}, your own next step, or none.`,
      known: (f) => f.next_step !== undefined,
      thin: (_a, f) => f.next_step === undefined,
    },
  ];
}

// IFDO-FORM-BUILDER-GO interim (Nick 12-14): the visitor, not the software, says which legal situation they are in.
// A yes picks the state-law letter; anything else gets the library letter. Asked once, never re-asked.
export const YES_ANSWER = /^\s*(?:yes|yep|yeah|y|correct|right|i was|i did|they did)\b/i;
const yesNoStep = (id: "ended" | "unfair", prompt: string): StepDef => ({
  id, prompt: () => prompt, more: () => prompt, known: () => false, thin: () => false,
});
export const ENDED_STEP = yesNoStep("ended", "Has the job ended (you were fired, laid off, or you quit)? Please answer yes or no.");
/** IFDO-IN-MAIL-1219: Indiana's 32-31-3-12 makes the landlord not liable until the tenant gives a written mailing address,
 *  so the Indiana letter always needs the visitor's own mailing address. Asked only in Indiana, when the forwarding answer gave none. */
export const IN_MAIL_STEP: StepDef = {
  id: "tenant_mail",
  prompt: () => "What mailing address should they send your deposit to? Your own address, with the street, city and zip code.",
  more: () => "Can you add the street number, city and zip code?",
  known: (f) => !!f.tenant_mail && /\d/.test(f.tenant_mail),
  thin: (a) => !/\d/.test(a) || words(a) <= 2,
};
export const UNFAIR_STEP = yesNoStep("unfair", "Do you believe keeping your money without a refund is unfair or deceptive? Please answer yes or no.");

/** Asked only where a state-law letter exists for that answer; elsewhere the library letter is used anyway. */
function yesNoFor(category: string | null | undefined, state: string | null | undefined): StepDef[] {
  if (!state) return [];
  if (category === "wages" && WAGE_CARDS[state]) return [ENDED_STEP];
  if (category === "refund" && REFUND_CARDS[state]) return [UNFAIR_STEP];
  if (category === "deposit" && state === "IN") return [IN_MAIL_STEP];
  return [];
}

export function stepsFor(category: string | null | undefined, opts: PlanOpts = {}, state?: string | null): StepDef[] {
  const extra = yesNoFor(category, state);
  return [STORY_STEP, ...(category === "deposit" ? DEPOSIT_STEPS : GENERIC_STEPS), ...extra, ...closingSteps(category, opts)];
}

// The WHOLE reply must be an all-clear: "No, the deposit was $2,400" starts with "no" but is a correction.
const ALL_CLEAR = "(?:yes|yep|yeah|y|ok|okay|correct|right|good|fine|all good|all correct|all right|(?:that|it|this)(?: is| was|'?s)? (?:all )?(?:correct|right|good|fine|accurate)|(?:that'?s|everything(?: is)?|everything'?s) (?:all )?(?:correct|right|good|fine|accurate)|looks (?:all )?(?:correct|accurate)|sounds (?:good|right|correct)|looks (?:good|right|fine)|that'?s (?:right|correct|all|it)|no|nope|none|nothing|no changes?|nothing to (?:fix|change)|thanks|thank you)";
const NOTHING_TO_FIX = new RegExp(`^${ALL_CLEAR}(?:[\\s,.!-]+${ALL_CLEAR})*[\\s.!]*$`, "i");

/** Next question: skip known answers, at most one `<step>_more` per step, then confirm, then submit. */
export const RECIPIENT_PROMPT = "A letter needs a named recipient. Who should it go to? A business name is fine.";
export const NO_NAME_LINE = "I can't write the letter without a name to send it to. If you find their name, start again and I'll pick it up from there.";

export function planNext(
  facts: Facts, answered: Answers, category: string | null | undefined, opts: PlanOpts = {},
): NextStep | "confirm" | "submit" | "no_name" {
  for (const s of stepsFor(category, opts, facts.state)) {
    const a = answered[s.id];
    if (a === undefined) {
      if (s.known(facts)) continue;
      return { step: s.id, prompt: s.prompt(facts), kind: "text" };
    }
    if (answered[s.id + "_more"] === undefined && s.thin(a, facts)) {
      return { step: s.id + "_more", prompt: s.more(facts), kind: "text" };
    }
  }
  // FIRM-A1 (2): a letter needs a named recipient. With none, ask once more; still none -> no letter.
  if (!(facts.counterparty && isNameLike(facts.counterparty))) {
    return answered.recipient === undefined ? { step: "recipient", prompt: RECIPIENT_PROMPT, kind: "text" } : "no_name";
  }
  const c = answered.confirm;
  if (c === undefined) return "confirm";
  if (!NOTHING_TO_FIX.test(c.trim()) && answered.confirm_more === undefined) {
    return { step: "confirm_more", prompt: "Thanks, noted. Anything else to fix?", kind: "text" };
  }
  return "submit";
}

const appendText = (old: string | null | undefined, t: string) => (old ? `${old}. ${t}` : t);

// Form fields that hold ONE typed value (an address, or the forwarding yes/no-or-address). A pasted
// chat answer (several sentences, a list, chat markup, a question, or a long block) is not a value
// for these fields: it is rejected at the API and never stored or printed in the letter.
export const SINGLE_VALUE_STEPS = new Set(["address", "rental_address", "tenant_mail", "forwarding"]);
const FIELD_MAX_CHARS = 200;
const FIELD_MAX_WORDS = 30;
const CHAT_MARKUP = /\n\s*\n|\*\*|`|<\/?[a-z]|\]\(|^\s*(?:[>#*\u2022-]|\d+[.)]\s)|\b(?:assistant|user|human|bot|claude)\s*:/i;
const SECOND_SENTENCE = /[!?]|\.\s+(?:I|You|We|They|It|The|This|That|Thanks|Here|Sure|Please)\b/;
/** True when text is a plausible single typed value for a single-value field (any other step: always true). */
export function isFieldValue(step: string, text: string): boolean {
  const base = step.replace(/_more$/, "");
  if (!SINGLE_VALUE_STEPS.has(base)) return true;
  const t = String(text ?? "").trim();
  if (!t) return false;
  if (t.length > FIELD_MAX_CHARS || words(t) > FIELD_MAX_WORDS || t.split(/\r?\n/).length > 3) return false;
  return !CHAT_MARKUP.test(t) && !SECOND_SENTENCE.test(t);
}

/** Folds one answer into the facts. Pure; Part B calls it once per turn. */
export function applyAnswer(facts: Facts, step: string, text: string, opts: PlanOpts = {}): Facts {
  const t = String(text ?? "").trim();
  const base = step.replace(/_more$/, "");
  let f: Facts = { ...facts, key_dates: facts.key_dates ? [...facts.key_dates] : undefined };
  // A pasted chat answer is never stored as an address-type field value.
  if (!isFieldValue(step, t)) return f;
  const yearOnly = (what: string | null) => {
    const y = t.match(/\b((?:19|20)\d{2})\b/);
    if (!y) return;
    f.key_dates = (f.key_dates ?? []).map((k) =>
      k.year == null && (what == null || k.what === what) ? { ...k, year: Number(y[1]), raw: `${k.raw} | ${t}` } : k);
  };
  const dated = (what: string) => {
    const ds = parseDates(t).map((d) => ({ ...d, what }));
    if (ds.length) f = mergeFacts(f, { key_dates: [ds[0]] });
    else yearOnly(what);
  };
  switch (base) {
    case "story":
      f = mergeFacts(f, guardFacts(rulesExtract(t, { state: f.state, category: f.category })));
      break;
    case "counterparty": case "recipient":
      if (isNameLike(t)) f.counterparty = t;
      break;
    case "address":
      f.address = step === base ? t : appendText(f.address, t);
      break;
    case "rental_address":
      f.rental_address = step === base ? t : appendText(f.rental_address, t);
      break;
    case "amount": {
      const v = parseAmount(t, { bare: true });
      if (v != null) f.amount_usd = v;
      break;
    }
    case "moveout":
      dated("moved out");
      break;
    case "asked":
      f.asked = appendText(f.asked, t);
      dated("asked");
      break;
    case "dates": {
      const ds = parseDates(t);
      if (ds.length) f = mergeFacts(f, { key_dates: ds });
      else yearOnly(null);
      break;
    }
    case "forwarding": case "tenant_mail": case "deductions": case "want": case "tried":
      f[base] = appendText(f[base], t);
      break;
    case "deadline": {
      const d = resolveDeadline(t, opts.today ?? new Date());
      f.deadline = d === undefined && step !== base ? null : d; // still unclear after the follow-up -> none
      break;
    }
    case "next_step": {
      const n = resolveNextStep(t, opts.category ?? f.category);
      f.next_step = n === undefined && step !== base ? null : n;
      break;
    }
    case "confirm": {
      // A correction re-reads only the amount; other fixes reach the letter as the visitor's words.
      const v = parseAmount(t, { bare: false });
      if (v != null) f.amount_usd = v;
      break;
    }
  }
  return f;
}

// ---------------------------------------------------------------- confirm

const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** One plain, correctable line: no ids, codes or all-caps. */
export function confirmLine(f: Facts): string {
  const parts: string[] = [];
  if (f.counterparty) parts.push(f.counterparty);
  else if (f.counterparty_role) parts.push(`your ${f.counterparty_role}`);
  if (f.state && STATE_NAMES[f.state]) parts.push(STATE_NAMES[f.state]);
  if (f.amount_usd != null) parts.push(f.category === "deposit" ? `a ${money(f.amount_usd)} deposit` : `${money(f.amount_usd)} at stake`);
  const dates = f.key_dates ?? [];
  const sameDay = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]/g, "").includes(b.toLowerCase().replace(/[^a-z0-9]/g, "")) || b.toLowerCase().replace(/[^a-z0-9]/g, "").includes(a.toLowerCase().replace(/[^a-z0-9]/g, ""));
  for (const d of dates) {
    // The same day is never listed twice (an unlabelled copy of a labelled date is dropped).
    if (d.what === "date" && dates.some((o) => o !== d && o.what !== "date" && sameDay(o.date, d.date))) continue;
    const shown = niceDate(d.date) + (d.year != null && !d.date.includes(String(d.year)) ? `${/\d$/.test(d.date) ? "," : ""} ${d.year}` : "");
    const on = /\d/.test(d.date.replace(/\b(19|20)\d{2}\b/, "")) ? "on" : "in";
    parts.push(d.what === "date" ? shown : `${d.what} ${on} ${shown}`);
  }
  // FIRM-A2: only what the visitor picked; a declined deadline or next step is left out.
  const tail: string[] = [];
  if (f.deadline) tail.push(`deadline ${shownIso(f.deadline)}`);
  if (f.next_step) tail.push(`next step: ${f.next_step}`);
  if (!parts.length && !tail.length) return "Before I write, is there anything you want to add or fix?";
  return `So far: ${[parts.join(", "), ...tail].filter(Boolean).join("; ")}. Fix anything that's wrong.`;
}
