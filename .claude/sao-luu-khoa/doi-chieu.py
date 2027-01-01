# python doi-chieu.py 4-2 : mỗi dòng của khối "đo trên" phải có trong thu-ct-<id>/*.txt|log
import sys,re,glob,os
S=os.path.dirname(os.path.abspath(__file__)); i=sys.argv[1]
c=lambda s:re.sub(r'\s+',' ',s).strip()
K=c(' '.join(open(f,encoding='utf-8',errors='ignore').read() for f in glob.glob(f'{S}/thu-ct-{i}/*.txt') if not re.search(r'html|ct-',os.path.basename(f))))
t=re.sub(r'\[\[|\]\]','',open(f'{S}/bai/ct-{i}.txt',encoding='utf-8').read()); n=0; x=0
for m in re.finditer(r'```text ([^\n]*)\n(.*?)```',t,re.S):
    if 'đo' not in m[1]: print('· không phải số đo:',m[1]); continue
    for d in m[2].split('\n'):
        ps=[c(p) for p in re.split('…',d) if len(c(p))>3]
        for p in ps:
            n+=1; q=re.sub(r'\s+#.*','',p)
            if p not in K and q not in K and q.lstrip('$ ') not in K: x+=1; print('KHÔNG THẤY:',p[:170])
print(i,'dòng:',n,'không thấy:',x)
