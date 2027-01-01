import re,glob,os,urllib.parse as u,html,collections
fs=sorted(glob.glob('bai/*.html'))+['index.html']
ds=open('DAN-KHOA.md',encoding='utf8').read()
cnt={int(a):int(b) for a,b in re.findall(r'## Phần (\d+)\..*?\((\d+) bài\)',ds)}
bad=collections.Counter(); web=collections.Counter(); keys=[]
for f in fs:
    t=open(f,encoding='utf8').read(); d=os.path.dirname(f)
    for h in re.findall(r'href="([^"]+)"',t)+re.findall(r'src="([^"]+)"',t):
        h=html.unescape(h)
        if h.startswith(('http:','https:')): web[(f,h)]+=1; continue
        if h.startswith(('#','data:','javascript','mailto')) or '${' in h: continue
        p=u.unquote(h.split('#')[0].split('?')[0]).replace('file:///','')
        if p and not os.path.exists(os.path.join(d,p)): bad[(f,h[:110])]+=1
    for a,b in re.findall(r'bài (\d+)\.(\d+)',t):
        if not(int(a) in cnt and 1<=int(b)<=cnt[int(a)]): print('REF',f,a,b)
    if re.search(r'AKIA[0-9A-Z]{16}|sk_live_|sk-ant-|ghp_[A-Za-z0-9]{20}|BEGIN [A-Z ]*PRIVATE KEY|lyhaiquan|@gmail',t): keys.append(f)
print(len(fs),sum(cnt.values())); print('hỏng',len(bad),list(bad)[:8]); print('web',list(web)[:8]); print('khóa/riêng tư',keys)
