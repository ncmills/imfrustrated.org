// IFDO unit 3 (NO-GATING 12-17): federal letters for the four federal cards (law-cards/federal.ts).
// Behind the flag IMF_FEDERAL_LETTERS=1 (off by default). Each letter quotes its card word for word and
// adds only the visitor's own story, the demand, and a signature line. No new law, no case, no advice.
import { FEDERAL_CARDS, type FederalCard } from "./law-cards/federal";

export type FederalPick = { card: FederalCard; demand: string };

const CREDIT_COLLECTOR = /\b(debt collect\w*|collection agency|collector|collections?)\b/i;
const CREDIT_REPORT = /\b(credit report|credit score|credit bureau|equifax|experian|transunion|reporting (?:me|my))\b/i;
const CARD_BILLING = /\b(billing error|charged (?:me )?(?:twice|wrong|too much)|wrong charge|statement|my card|credit card|charge)\b/i;
const AIRLINE = /\b(airline|airfare|flight|airport|baggage|checked bag|bag fee|carry-?on|seat fee|ticket)\b/i;

/** Which federal card fits the visitor's category and story, or null (then the state path runs). */
export function pickFederalCard(category: string | null, story: string): FederalPick | null {
  const t = String(story ?? "");
  if (category === "credit") {
    if (CREDIT_COLLECTOR.test(t)) return { card: FEDERAL_CARDS["FED-1692G"], demand: "Please send me written verification of this debt, including who the original creditor is and how much you say I owe, and stop collection until you do." };
    if (CREDIT_REPORT.test(t)) return { card: FEDERAL_CARDS["FED-1681I"], demand: "Please reinvestigate the item I dispute, correct or delete it if it is wrong, and send me the results in writing." };
    if (CARD_BILLING.test(t)) return { card: FEDERAL_CARDS["FED-1666"], demand: "Please correct the billing error, send me a corrected statement, and do not collect the disputed amount while it is open." };
    return null;
  }
  if (category === "refund" && AIRLINE.test(t)) {
    return { card: FEDERAL_CARDS["FED-260-4"], demand: "Please refund the fee I paid for the service you did not provide, without waiting for me to ask again." };
  }
  return null;
}

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + ".");

/** The letter text. `dateLine` is the visitor's local date, computed by the caller (compose.ts). */
export function federalLetter(pick: FederalPick, story: string, who: string, dateLine: string): string {
  const c = pick.card;
  const said = clip(String(story ?? "").replace(/\s+/g, " ").trim(), 600);
  const law = (q: string) => `The law says: “${q}.”`;
  const parts = [
    dateLine,
    `To: ${who}`,
    `Re: ${c.label} (${c.cite})`,
    `What happened: ${said}`,
    law(c.deadline_quote),
    ...(c.penalty_quote ? [law(c.penalty_quote)] : []),
    pick.demand,
    "Please reply in writing.",
    "Sincerely,\n[Your name]\n[Your phone or email]",
  ];
  return parts.join("\n\n");
}
