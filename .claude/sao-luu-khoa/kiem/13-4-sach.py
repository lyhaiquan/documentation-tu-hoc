import fitz,json,os,glob
t=json.load(open('nguon-giao-an/toc.json',encoding='utf-8'))
def find(k):
    p=t[k]['path']; b=os.path.basename(p)
    for r in ('sach',):
        for q in (os.path.join(r,p), os.path.join(r,b)):
            if os.path.exists(q): return q
    g=glob.glob('**/'+glob.escape(b),recursive=True)
    return g[0] if g else None
for k in ('OBS','CNGO','DDIA'):
    print(k,find(k))
d=fitz.open(find('OBS'))
for p in range(36,330):
    n=d[p-1].get_text().lower().count('cardinality')
    if n>1: print('OBS',p,n)
for p in (101,102,103,253,254,270):
    print('---',p); print(d[p-1].get_text()[:3000])
c=fitz.open(find('CNGO'))
for p in range(385,412):
    if 'Cardinality' in c[p-1].get_text(): print('CNGO',p,c[p-1].get_text()[:1800])
