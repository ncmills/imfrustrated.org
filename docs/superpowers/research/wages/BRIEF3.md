# Find official statute URLs (no quotes needed)

Topic is given in your task: either DEPOSIT (residential security deposit: landlord's deadline to return it / itemize, and penalty)
or WAGES (final paycheck when an employee quits or is fired: deadline to pay, and penalty/waiting-time damages).

For each state assigned, find the OFFICIAL page(s) holding the statute text: the state legislature's site or the state's official
code publisher (not Justia, FindLaw, Cornell LII, Nolo, law firms, blogs; you may use those only to learn the section number).
Prefer a URL that serves the section text as plain HTML or PDF (a program will download it with curl, with no JavaScript).
Examples that work: azleg.gov/ars/33/01321.htm, statutes.capitol.texas.gov/Docs/PR/htm/PR.92.htm, revisor.mo.gov/main/OneSection.aspx?section=535.300.
Use WebFetch on your candidate URL to confirm it shows the section's text. If the state has NO statute on the topic, say so.
For WAGES, if the state has no final-pay statute but only a general payday law, give that law and say so in notes.

Write /home/claude/work/lawcards/urls/<TOPIC>-<XX>.json:
{"state":"XX","topic":"DEPOSIT|WAGES","sections":[{"cite":"...","url":"...","what":"deadline|penalty|both"}],"no_statute":false,"notes":"..."}
Do not copy statute text. Reply one line per state.
