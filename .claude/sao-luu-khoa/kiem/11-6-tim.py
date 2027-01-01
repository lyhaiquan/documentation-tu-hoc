import sys,re
from pypdf import PdfReader
rx=re.compile(r'preStop|terminationGracePeriod|SIGTERM|[Gg]raceful(ly)? (shut|terminat|clos)|Shutdown\(|half-close|GOAWAY|lifecycle hook')
for f in ["Kubernetes Up and Running - 3rd Ed 2022 (Early Release).pdf","Cloud Native DevOps with Kubernetes (Arundel, Domingus).pdf","HTTP The Definitive Guide (Gourley, Totty).pdf","High Performance Browser Networking (Ilya Grigorik).pdf","Cloud Native Go 1st Ed 2021 (Matthew Titmus).pdf","Network Programming with Go (Adam Woodbeck).pdf","The Linux Programming Interface (Kerrisk).pdf"]:
    r=PdfReader(f); hits=[]
    for i,p in enumerate(r.pages):
        if 'Linux Programming' in f and not (431<=i+1<=600): continue
        t=p.extract_text() or ''
        m=sorted(set(x.group(0) for x in rx.finditer(t)))
        if m: hits.append((i+1,m))
    print('##',f,hits[:40],flush=True)
