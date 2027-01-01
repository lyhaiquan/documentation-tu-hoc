import fitz,sys
sys.stdout.reconfigure(encoding='utf-8')
D='D:/Temp/claude/s/808512082245/scratchpad/'
jobs={'ostep':('sach/Operating Systems - Three Easy Pieces.pdf',241,264),'lkd':('sach/Linux Kernel Development 3rd Ed (Robert Love).pdf',350,353),'sp':('sach/Systems Performance 2nd Ed (Brendan Gregg).pdf',344,349),'sp2':('sach/Systems Performance 2nd Ed (Brendan Gregg).pdf',367,370)}
for k,(f,a,b) in jobs.items():
    d=fitz.open(f)
    with open(D+k+'.txt','w',encoding='utf-8') as o:
        for p in range(a,b+1): o.write(f'\n=====PAGE {p}=====\n'+d[p-1].get_text())
    print(k,'ok')
