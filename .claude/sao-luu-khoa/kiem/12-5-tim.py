import fitz,re,sys
for f,pat in [("Cloud Native DevOps with Kubernetes (Arundel, Domingus).pdf",r"(?i)autoscal"),
 ("Kubernetes Up and Running - 3rd Ed 2022 (Early Release).pdf",r"(?i)autoscal"),
 ("Systems Performance 2nd Ed (Brendan Gregg).pdf",r"(?i)auto ?scaling|cold cache|cold, warm"),
 ("Designing Data-Intensive Applications (Kleppmann).pdf",r"(?i)elastic|autoscal"),
 ("System Design Interview Vol 1 2nd Ed (Alex Xu).pdf",r"(?i)autoscal|auto-scal")]:
    d=fitz.open(f); hit=[]
    for i,p in enumerate(d):
        n=len(re.findall(pat,p.get_text()))
        if n: hit.append((i+1,n))
    print(f[:30],hit)
