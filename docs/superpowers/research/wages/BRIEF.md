# Law card brief: residential SECURITY DEPOSIT return (tenant asking landlord for deposit back)

For EACH state assigned to you, write one JSON file at /home/claude/work/lawcards/deposit/<XX>.json (XX = two-letter code, uppercase).

SOURCE RULE (strict): every field must come from the state's OFFICIAL statute text: the state legislature's own website
(e.g. leginfo.legislature.ca.gov, statutes.capitol.texas.gov, nysenate.gov/legislation, ilga.gov, malegislature.gov, etc.)
or the state's official code publisher. Cornell LII state pages, Justia, FindLaw, Nolo, law-firm blogs, AI summaries are NOT allowed
as the source (you may use them only to find the section number, then go to the official site).
If you cannot reach official text, set "status":"UNVERIFIED" and explain in "notes". Never guess. Never fill from memory.

JSON fields:
{
 "state": "XX",
 "status": "OK" | "UNVERIFIED" | "NO_STATUTE",
 "cite": "short legal cite, e.g. Cal. Civ. Code § 1950.5",
 "official_url": "exact URL of the official page holding the deadline text",
 "deadline_days": number or null,          // days the landlord has to return deposit or send itemized list
 "deadline_trigger": "e.g. after the tenant vacates / after termination of tenancy and delivery of possession",
 "deadline_quote": "EXACT sentence(s) from the official page, copied character for character, that state the deadline (max 60 words)",
 "itemization_required": true|false|null,
 "forwarding_address_needed": true|false|null, // does the statute say tenant must give a forwarding address
 "penalty_cite": "cite of the penalty section, may be same",
 "penalty_url": "official URL for the penalty text (may be same as official_url)",
 "penalty_summary": "one plain sentence, e.g. landlord who withholds in bad faith may owe up to twice the deposit",
 "penalty_quote": "EXACT text from the official page stating the penalty (max 60 words), or null if none",
 "notes": "anything odd: multiple deadlines, deadline differs if deductions, local ordinances, etc."
}

Quotes MUST be exact copies of the official page text. A program will download the official_url / penalty_url and reject the card
if the quote is not found word-for-word on that page. So copy, do not paraphrase. Prefer shorter exact quotes over longer ones.
Do not write any other files. When done, reply with one line per state: XX status cite.
