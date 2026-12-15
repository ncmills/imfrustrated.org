# Phase 2: copy exact statute sentences from official text files

Raw official statute text (downloaded today from each state's legislature site) is at
/mnt/user-data/uploads/ops/ctl-out/ifdo-redesign/raw/<XX>-0.txt (and -1.txt if present). First line is the URL.
Research notes (cite guesses) are at /home/claude/work/lawcards/deposit/<XX>.json.

For each state assigned, Read the raw file and find, for RESIDENTIAL SECURITY DEPOSIT return:
- deadline_quote: the complete sentence(s) saying how many days the landlord has to return the deposit and/or send an itemized list.
  It must name the number of days (or "one month" etc.) and who must do what. Whole sentences only.
- penalty_quote: the complete sentence saying what the landlord owes if it wrongly keeps the deposit (e.g. twice the amount), or null.
- cite: the section that holds the deadline sentence, exactly as the page labels it (e.g. "Conn. Gen. Stat. § 47a-21"); penalty_cite likewise.

Rules: copy CHARACTER FOR CHARACTER from the file (use the Read tool output; do not retype from memory, do not fix typos,
do not add or drop words). If the sentence is long you may cut its START or END, or skip a middle part, ONLY by writing "..."
at the cut; every piece between "..." must be an exact copy and appear in the file in that order. Keep cuts rare and never
change the meaning (never cut an exception that shortens or extends the deadline). If the file does not contain the deposit
deadline, write status "NOT_IN_FILE". Do not use the web.

Write /home/claude/work/lawcards/phase2/<XX>.json:
{"state":"XX","status":"OK"|"NOT_IN_FILE","cite":"...","deadline_quote":"...","penalty_cite":"..."|null,"penalty_quote":"..."|null,"notes":"..."}
Reply with one line per state.
