import fitz,re
S='D:/documentation-tu-hoc/sach/'
d=fitz.open(S+'Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).pdf')
print(d.get_toc()[:40])
for i in range(len(d)):
    x=d[i].get_text()
    m=re.findall(r'(?i)SQL|injection attack|confused deputy|cross-site request|firewall',x)
    if len(m)>2 or re.search(r'(?i)SQL|confused deputy',x): print(i+1,len(m),sorted(set(m))[:4],x[:80].replace('\n',' '))
def show(f,p,n=900):
    d=fitz.open(S+f); print('=====',f[:30],p); print(d[p-1].get_text()[:n])
show('HTTP The Definitive Guide (Gourley, Totty).pdf',81)
show('HTTP The Definitive Guide (Gourley, Totty).pdf',146,600)
show('Container Security 2nd Ed (Liz Rice).pdf',195,600)
show('The Linux Programming Interface (Kerrisk).pdf',828,700)
show('Microservices Patterns (Chris Richardson).pdf',483,700)
show('Microservices Patterns (Chris Richardson).pdf',486,1500)
