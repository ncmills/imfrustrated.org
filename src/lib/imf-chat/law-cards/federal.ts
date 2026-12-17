// IFDO unit 3 (Control 12-17): federal law cards. One card per problem type, the same for every state.
// Every quote below is copied word for word from the official federal text snapshot in
// docs/superpowers/research/federal/raw/ (fetched 2026-12-17 from Cornell LII). The gate is
// tests/imf-chat/federal-cards.test.ts (same check as the mini's verify3.py). Re-check monthly.
export type FederalCard = {
  id: string;
  label: string;
  cite: string;
  official_url: string;
  penalty_url: string | null;
  /** Days the statute gives the other side to act (the letter's response date), or null when none is stated. */
  deadline_days: number | null;
  /** The main duty and its time limit. */
  deadline_quote: string;
  /** The second rule the letter relies on, or null. */
  penalty_quote: string | null;
  verified_at: string;
  status: "OK";
};

const VERIFIED = "2026-12-17";

export const FEDERAL_CARDS: Record<string, FederalCard> = {
  "FED-1692G": {
    id: "FED-1692G",
    label: "Debt collector: written validation notice",
    cite: "15 U.S.C. § 1692g",
    official_url: "https://www.law.cornell.edu/uscode/text/15/1692g",
    penalty_url: "https://www.law.cornell.edu/uscode/text/15/1692g",
    deadline_days: 30,
    deadline_quote: "within thirty days after receipt of the notice, disputes the validity of the debt, or any portion thereof, the debt will be assumed to be valid by the debt collector",
    penalty_quote: "the debt collector shall cease collection of the debt, or any disputed portion thereof, until the debt collector obtains verification of the debt or a copy of a judgment",
    verified_at: VERIFIED,
    status: "OK",
  },
  "FED-1666": {
    id: "FED-1666",
    label: "Credit card billing error",
    cite: "15 U.S.C. § 1666",
    official_url: "https://www.law.cornell.edu/uscode/text/15/1666",
    penalty_url: "https://www.law.cornell.edu/uscode/text/15/1666",
    deadline_days: 30,
    deadline_quote: "not later than thirty days after the receipt of the notice, send a written acknowledgment thereof to the obligor",
    penalty_quote: "not later than two complete billing cycles of the creditor (in no event later than ninety days) after the receipt of the notice and prior to taking any action to collect the amount",
    verified_at: VERIFIED,
    status: "OK",
  },
  "FED-1681I": {
    id: "FED-1681I",
    label: "Credit report error: dispute with the credit bureau",
    cite: "15 U.S.C. § 1681i",
    official_url: "https://www.law.cornell.edu/uscode/text/15/1681i",
    penalty_url: "https://www.law.cornell.edu/uscode/text/15/1681i",
    deadline_days: 30,
    deadline_quote: "before the end of the 30-day period beginning on the date on which the agency receives the notice of the dispute from the consumer or reseller",
    penalty_quote: "conduct a reasonable reinvestigation to determine whether the disputed information is inaccurate",
    verified_at: VERIFIED,
    status: "OK",
  },
  "FED-260-4": {
    id: "FED-260-4",
    label: "Airline fee for a service not provided",
    cite: "14 CFR § 260.4",
    official_url: "https://www.law.cornell.edu/cfr/text/14/260.4",
    penalty_url: null,
    deadline_days: null,
    deadline_quote: "a prompt and automatic refund to a consumer for any fees it collected from the consumer for ancillary services if the service was not provided through no fault of the consumer",
    penalty_quote: null,
    verified_at: VERIFIED,
    status: "OK",
  },
};
