#!/usr/bin/env python3
# Final gate: every '...'-separated segment of every quote must appear, in order, in that state's official text fetched today.
import json, glob, os, re, html, sys
RAW = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/raw')
def clean(s):
    s = html.unescape(s or '')
    for a,b in (('’',"'"),('‘',"'"),('“','"'),('”','"'),(' ',' '),('–','-'),('—','-'),('­','')):
        s = s.replace(a,b)
    s = re.sub(r'-\n(?=[a-z])', '', s)
    return re.sub(r'\s+',' ',s).strip().lower()
cards = json.load(open(sys.argv[1]))
bad = 0
for st, c in cards.items():
    full = clean(' '.join(open(p).read().split('\n\n',1)[-1] for p in sorted(glob.glob(f'{RAW}/{st}-*.txt'))))
    for k in ('deadline_quote','penalty_quote'):
        q = c.get(k)
        if not q: continue
        pos = 0
        for seg in [x.strip() for x in q.split('...') if x.strip()]:
            i = full.find(clean(seg), pos)
            if i < 0:
                print('FAIL', st, k, seg[:60]); bad += 1; break
            pos = i + len(clean(seg))
print('cards', len(cards), 'failures', bad)
sys.exit(1 if bad else 0)
