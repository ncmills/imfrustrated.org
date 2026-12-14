#!/usr/bin/env python3
# Fetch each card's official pages and save plain text. Then check quotes word-for-word (whitespace/quote-normalized).
import json, glob, os, re, subprocess, sys, hashlib, html
SRC = os.path.expanduser('~/work/ifdo-redesign-wt/docs/superpowers/research/deposit')
OUT = os.path.expanduser('~/ops/ctl-out/ifdo-redesign/raw')
os.makedirs(OUT, exist_ok=True)
def fetch(url, dest):
    r = subprocess.run(['curl','-s','-L','-m','40','-A','Mozilla/5.0 (Macintosh) IFDO-verify','-o',dest,'-w','%{http_code} %{content_type}',url],capture_output=True,text=True)
    return r.stdout
def to_text(path, ctype):
    data = open(path,'rb').read()
    if data[:4] == b'%PDF' or 'pdf' in ctype:
        try:
            import pypdf
            from io import BytesIO
            rd = pypdf.PdfReader(BytesIO(data))
            return '\n'.join((p.extract_text() or '') for p in rd.pages)
        except Exception as e:
            r = subprocess.run(['/usr/bin/textutil','-convert','txt','-stdout',path],capture_output=True,text=True)
            return r.stdout or f'PDF_FAIL {e}'
    r = subprocess.run(['/opt/homebrew/bin/pandoc','-f','html','-t','plain','--wrap=none',path],capture_output=True,text=True)
    return r.stdout
def norm(s):
    s = html.unescape(s or '')
    s = s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('§','§').replace(' ',' ').replace('–','-').replace('—','-')
    return re.sub(r'\s+',' ',s).strip().lower()
rep = {}
for f in sorted(glob.glob(SRC+'/*.json')):
    c = json.load(open(f)); st = c['state']
    urls = []
    for k in ('official_url','penalty_url'):
        u = c.get(k)
        if u and u not in urls: urls.append(u)
    texts = []
    for i,u in enumerate(urls):
        dest = f'{OUT}/{st}-{i}.bin'
        code = fetch(u, dest)
        t = to_text(dest, code) if os.path.exists(dest) else ''
        open(f'{OUT}/{st}-{i}.txt','w').write(f'URL: {u}\nHTTP: {code}\n\n'+t)
        texts.append(t)
    allt = norm(' '.join(texts))
    def ok(q): return bool(q) and norm(q) in allt
    rep[st] = {'urls':len(urls),'chars':[len(t) for t in texts],'dq':ok(c.get('deadline_quote')),'pq':ok(c.get('penalty_quote')),'has_dq':bool(c.get('deadline_quote')),'has_pq':bool(c.get('penalty_quote'))}
    print(st, rep[st], flush=True)
json.dump(rep, open(OUT+'/../fetch-report.json','w'), indent=1)
