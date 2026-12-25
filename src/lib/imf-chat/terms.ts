// Job 109: one start date for the new letter-chat terms (no 30-day promise, five facts counted).
// null = not set: every page reads as before and nothing is recorded. Set it to an ISO instant that is
// LATER than the release. Never move it into the past.
export const NEW_TERMS_FROM: string | null = "2026-12-26T05:00:00Z";

export const termsDate = (from: string | null): string =>
  from
    ? new Date(from).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" })
    : "[start date]";

/** True when the instant `at` falls under the new terms. No date, or a bad one, is always false. */
export const underNewTerms = (at: number, from: string | null = NEW_TERMS_FROM): boolean =>
  !!from && at >= Date.parse(from);
