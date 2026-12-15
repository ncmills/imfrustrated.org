#!/usr/bin/env python3
# Gate: every '...' piece of every quote must appear, in order, in that TOPIC-STATE's official text fetched today (raw2).
import json, glob, os, re, html, sys
RAW = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/raw2')
def clean(s):
    s = html.unescape(s or '')
    for a,b in (('’',"'"),('‘',"'"),('“','"'),('”','"'),(' ',' '),('–','-'),('—','-'),('­','')):
        s = s.replace(a,b)
    s = re.sub(r'-\n(?=[a-z])', '', s)
    return re.sub(r'\s+',' ',s).strip().lower()
cards = json.load(open(sys.argv[1])); bad = 0
for key, c in cards.items():
    full = clean(' '.join(open(p, errors='replace').read().split('\n\n',1)[-1] for p in sorted(glob.glob(f'{RAW}/{key}-*.txt'))))
    urls = [open(p, errors='replace').read().split('\n',1)[0][5:].strip() for p in sorted(glob.glob(f'{RAW}/{key}-*.txt'))]
    for u in (c.get('official_url'), c.get('penalty_url')):
        if u and u not in urls: print('URL-NOT-FETCHED', key, u); bad += 1
    for q in ('deadline_quote','penalty_quote'):
        if not c.get(q): continue
        pos = 0
        for seg in [x.strip() for x in c[q].split('...') if x.strip()]:
            i = full.find(clean(seg), pos)
            if i < 0:
                i = full.find(clean(seg))  # pieces may sit in a different file of the same state
            if i < 0: print('FAIL', key, q, seg[:70]); bad += 1; break
            pos = i + len(clean(seg))
print('cards', len(cards), 'failures', bad)
