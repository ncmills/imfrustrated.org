// What the letter chat covers, DERIVED from the law-card data (Control 12-17, unit 1: counts are never typed).
// A state counts only when its card has status "OK", the same test compose.ts uses to decide whether a
// custom letter is written. Every other problem type gets the library template instead.
import { DEPOSIT_CARDS, type DepositCard } from "./law-cards/deposit";
import { WAGE_CARDS } from "./law-cards/wages";
import { REFUND_CARDS } from "./law-cards/refunds";
import { STATE_NAMES } from "./intake";

export type CoverageRow = {
  key: "deposit" | "wages" | "refund";
  label: string;
  /** Plain-English line for the visitor: what the letter does for this problem type. */
  what: string;
  /** State codes with a verified card (status OK), sorted by name. */
  codes: string[];
};

type CardMap = Record<string, DepositCard>;

function okCodes(cards: CardMap): string[] {
  return Object.entries(cards)
    .filter(([, c]) => c.status === "OK")
    .map(([code]) => code)
    .sort((a, b) => stateName(a).localeCompare(stateName(b)));
}

export function stateName(code: string): string {
  return STATE_NAMES[code] ?? code;
}

export function coverageRows(): CoverageRow[] {
  return [
    {
      key: "deposit",
      label: "Security deposit back from a landlord",
      what: "A letter that cites your state's deposit rules and sets the deadline.",
      codes: okCodes(DEPOSIT_CARDS),
    },
    {
      key: "wages",
      label: "Final paycheck or unpaid wages",
      what: "A letter that cites your state's final-pay rules and asks for the money by a date.",
      codes: okCodes(WAGE_CARDS),
    },
    {
      key: "refund",
      label: "Refund for a purchase or service",
      what: "A written demand, which your state's consumer law requires before you can sue. Only in these states.",
      codes: okCodes(REFUND_CARDS),
    },
  ];
}

/** Problem types that get the matching library letter, not a letter written from your answers. */
export const LIBRARY_ONLY_LINE =
  "Credit reports, repairs, insurance and other problems: the chat gives you the closest letter from our library, with its statute already cited, and does not write a new one for your state.";
