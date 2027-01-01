import fitz,re
S='D:/documentation-tu-hoc/sach/'
d=fitz.open(S+'Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).pdf')
print(len(d))
for l,t,p in d.get_toc():
    if re.search('(?i)inject|web|firewall|author|access|input|SQL|request forg',t): print(l,t,p)
for i in range(len(d)):
    x=d[i].get_text()
    if re.search(r'SQL injection|SSRF|confused deputy|[Cc]onfused [Dd]eputy|prepared statement',x): print('NS',i+1,re.findall(r'SQL injection|SSRF|confused deputy|prepared statement',x)[:3])
for f,pgs in [('Container Security 2nd Ed (Liz Rice).pdf',[32,218,219,250,251])]:
    d=fitz.open(S+f)
    for p in pgs: print('=====',f,p); print(d[p-1].get_text()[:1500])
