#!/usr/bin/env python3
# Expand each matched quote fragment to its full enclosing sentence in the official text. Print for review.
import json, glob, os, re, html, sys
SRC = os.path.expanduser('~/work/ifdo-redesign-wt/docs/superpowers/research/deposit')
RAW = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/raw')
OUT = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/expanded.json')
def clean(s):
    s = html.unescape(s or '')
    for a,b in (('’',"'"),('‘',"'"),('“','"'),('”','"'),(' ',' '),('–','-'),('—','-'),('­','')):
        s = s.replace(a,b)
    s = re.sub(r'-\n(?=[a-z])', '', s)  # pdf hyphen breaks
    return re.sub(r'\s+',' ',s).strip()
def sentence(text, frag):
    i = text.lower().find(clean(frag).lower())
    if i < 0: return None
    j = i + len(clean(frag))
    # start: after previous '. ' / ': ' boundary or a subsection marker like ' (b) ' / ' B. '
    starts = [m.end() for m in re.finditer(r'(?:[.;]\s+|\s\(\w{1,4}\)\s+|\s[A-Z0-9]{1,3}\.\s+)', text[max(0,i-1500):i])]
    s0 = (max(0,i-1500) + starts[-1]) if starts else max(0, i-400)
    m = re.search(r'\.(?=\s|$)', text[j-1:j+1500])
    e = (j-1 + m.end()) if m else min(len(text), j+400)
    return text[s0:e].strip()
res = {}
for f in sorted(glob.glob(SRC+'/*.json')):
    c = json.load(open(f)); st = c['state']
    texts = [clean(open(p).read().split('\n\n',1)[-1]) for p in sorted(glob.glob(f'{RAW}/{st}-*.txt'))]
    full = ' '.join(texts)
    out = {}
    for k in ('deadline_quote','penalty_quote'):
        q = c.get(k)
        out[k] = sentence(full, q) if q else None
    if out['deadline_quote'] or out['penalty_quote']:
        res[st] = out
        print(f"== {st} {c['cite']}\n D: {out['deadline_quote']}\n P: {out['penalty_quote']}\n")
json.dump(res, open(OUT,'w'), indent=1)
