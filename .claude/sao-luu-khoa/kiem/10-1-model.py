def wait(rps,S,c=8):
    a=rps*S/1000
    if a>=c: return None
    s=0;t=1
    for i in range(c): s+=t; t*=a/(i+1)
    last=t/(1-a/c)
    C=last/(s+last)
    return C*S/(c-a)
for rps in [0,500,1000,1500,1800,2000,2100,2200,3000,4000,4300]:
    r=[]
    for base,S in [(21.8,1.8),(24.6,3.6)]:
        w=wait(rps,S); r.append(None if w is None else (round(base+w,2), round(rps*S/8000*100)))
    print(rps,r, r[1] and round((r[1][0]/r[0][0]-1)*100))
