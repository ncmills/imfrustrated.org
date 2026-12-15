// IFDO law cards: refunds, ONLY in states whose consumer-protection act requires a written demand before a
// consumer may sue (Nick 12-14: "Notice-law states only"). The letter is that demand. deadline_days = the
// statute's waiting period, used as the letter's response date. Quotes matched word for word against the
// official page fetched 2026-12-14. California's CLRA notice (Civ. Code 1782) is left out on purpose: it must
// name the exact Section 1770 violation, which a template cannot pick safely.
import type { DepositCard } from "./deposit";

export const REFUND_CARDS: Record<string, DepositCard> = {
  "MA": {
    "state": "MA",
    "status": "OK",
    "cite": "M.G.L. c. 93A, § 9",
    "official_url": "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXV/Chapter93A/Section9",
    "deadline_days": 30,
    "deadline_quote": "At least thirty days prior to the filing of any such action, a written demand for relief, identifying the claimant and reasonably describing the unfair or deceptive act or practice relied upon and the injury suffered, shall be mailed or delivered to any prospective respondent.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "ME": {
    "state": "ME",
    "status": "OK",
    "cite": "5 M.R.S. § 213",
    "official_url": "https://legislature.maine.gov/legis/statutes/5/title5sec213.html",
    "deadline_days": 30,
    "deadline_quote": "At least 30 days prior to the filing of an action for damages, a written demand for relief, identifying the claimant and reasonably describing the unfair and deceptive act or practice relied upon and the injuries suffered, must be mailed or delivered to any prospective respondent at the respondent's last known address.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "TX": {
    "state": "TX",
    "status": "OK",
    "cite": "Tex. Bus. & Com. Code § 17.505",
    "official_url": "https://tcss.legis.texas.gov/Docs/BC/htm/BC.17.htm",
    "deadline_days": 60,
    "deadline_quote": "As a prerequisite to filing a suit seeking damages under Subdivision (1) of Subsection (b) of Section 17.50 of this subchapter against any person, a consumer shall give written notice to the person at least 60 days before filing the suit advising the person in reasonable detail of the consumer's specific complaint and the amount of economic damages, damages for mental anguish, and expenses, including attorneys' fees, if any, reasonably incurred by the consumer in asserting the claim against the defendant.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  }
};
