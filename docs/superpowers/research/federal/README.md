# Federal letter cards (IFDO unit 3, Control 12-17)

One set of cards for every state. Sources are the official federal text as fetched on 2026-12-17 from
Cornell LII (the US Code and CFR text). Snapshots are in `raw/`; each file starts with its URL and HTTP status.

| Card | Problem | Cite | Deadline quote | Penalty / second quote |
|------|---------|------|----------------|------------------------|
| FED-1692G | debt collector sent a collection notice | 15 U.S.C. § 1692g | 30 days to dispute | cease collection until verified |
| FED-1666 | credit card billing error | 15 U.S.C. § 1666 | acknowledge within 30 days | resolve within two billing cycles (no more than 90 days) before collecting |
| FED-1681I | credit report error | 15 U.S.C. § 1681i | 30-day reinvestigation | reasonable reinvestigation |
| FED-260-4 | airline fee for a service not provided | 14 CFR § 260.4 | prompt and automatic refund | none |

Gate: `python3 ~/ops/ctl-in/ifdo-redesign/verify3.py <cards.json>` must print `failures 0`. The site test
`tests/imf-chat/federal-cards.test.ts` repeats the quote check against `raw/`, so a card cannot drift from its source.
Re-check: monthly, as for the state cards (`~/ops/bin/ifdo-recheck.py`).
