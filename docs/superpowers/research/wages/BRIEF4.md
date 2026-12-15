# Copy exact statute sentences from downloaded official text

Files: /mnt/user-data/uploads/ops/ctl-out/ifdo-redesign/raw2/<TOPIC>-<XX>-<i>.txt (first line = URL). Research notes with the
expected sections: /home/claude/work/lawcards/urls/<TOPIC>-<XX>.json.

TOPIC DEPOSIT: residential security deposit — the landlord's deadline to return it / send itemized deductions, and the penalty.
TOPIC WAGES: final paycheck — the employer's deadline to pay final wages when the employee is fired/discharged and when they quit,
and the penalty (waiting-time wages, liquidated/double/treble damages, interest).

For each state assigned, Read its raw file(s) and produce:
- deadline_quote: complete sentence(s) stating the deadline (must contain the time, e.g. "within 72 hours", "next regular payday").
  For WAGES include both the fired and the quit rule if the file has both (use "..." between them).
- deadline_url: the URL (first line) of the file you took it from; cite: the section exactly as that page labels it, in a
  normal citation style (e.g. "Cal. Lab. Code § 201", "RCW 49.48.010").
- penalty_quote / penalty_url / penalty_cite: the complete sentence giving what the employer/landlord owes for violating it, or null.
Copy CHARACTER FOR CHARACTER from the Read output. You may cut the start/end of a sentence or skip a middle part only by writing
"..." at the cut; each piece must appear exactly, in order. Never cut an exception or condition that changes the deadline.
If the file is empty, an error page, a JavaScript stub, or does not contain the rule, set status "NOT_IN_FILE".
Also set status "NOT_IN_FILE" if the text looks like an old/repealed version or a summary (not the statute itself).

Write /home/claude/work/lawcards/quotes/<TOPIC>-<XX>.json:
{"state":"XX","topic":"...","status":"OK"|"NOT_IN_FILE","cite":"...","deadline_url":"...","deadline_quote":"...",
 "penalty_cite":null,"penalty_url":null,"penalty_quote":null,"notes":"..."}
Reply one line per state. Do not use the web.

Extra rules:
- Raw files are at /mnt/user-data/uploads/ops/ctl-out/ifdo-redesign/raw2/ (some are whole chapters or titles; use Grep to find the section, then Read around it).
- If the file's URL is NOT a state legislature / official code site (e.g. a labor-department summary or guidance page, a "DLSE" compilation, or a dated old-year version), set status "NOT_IN_FILE" and say why in notes.
