#!/usr/bin/env python3
# Fetch every section URL in ~/ops/ctl-in/ifdo-redesign/urls/*.json to plain text in ~/ops/ctl-out/ifdo-redesign/raw2/<TOPIC>-<XX>-<i>.txt
import json, glob, os, subprocess, sys
sys.path.insert(0, os.path.expanduser('~/ops/ctl-in/ifdo-redesign'))
from fetch_raw import fetch, to_text  # noqa (fetch_raw's main loop is guarded below by __name__? no) 
OUT = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/raw2'); os.makedirs(OUT, exist_ok=True)
for f in sorted(glob.glob(os.path.expanduser('~/ops/ctl-in/ifdo-redesign/urls/*.json'))):
    d = json.load(open(f)); name = os.path.basename(f)[:-5]
    seen = []
    for s in d.get('sections') or []:
        u = s.get('url')
        if u and u not in seen: seen.append(u)
    for i, u in enumerate(seen):
        dest = f'{OUT}/{name}-{i}.bin'
        code = fetch(u, dest)
        t = to_text(dest, code) if os.path.exists(dest) else ''
        open(f'{OUT}/{name}-{i}.txt', 'w').write(f'URL: {u}\nHTTP: {code}\n\n' + t)
        print(name, i, code.split()[0] if code else '-', len(t), flush=True)
