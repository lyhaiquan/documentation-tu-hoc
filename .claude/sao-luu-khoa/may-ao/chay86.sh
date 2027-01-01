D=/mnt/d/Temp/claude/s/808512082245/scratchpad; W=~/ht-p8/lam-soat86; rm -rf $W; mkdir -p $W/m $W/thi/st
python3 - $D/bai/ht-8-6.txt $W <<'P'
import re,sys
s=open(sys.argv[1],encoding='utf-8').read(); W=sys.argv[2]
for m in re.finditer(r'^```\S*[ \t]+(\S+)[^\n]*\n(.*?)^```',s,re.S|re.M):
    n=m[1]; 
    if n in('kho86.c','xem86.c','Makefile','khach.c','dogia.c','nap.c','thi.sh'): open(f'{W}/{"m" if n in("kho86.c","xem86.c","Makefile") else "thi"}/{n}','w').write(re.sub(r'\[\[|\]\]','',m[2]) if 'c' else m[2]); print(n,end=' ')
P
bash $D/may-ao/mod.sh $W/m 2>&1 | grep -iE "error|warn|LD \[M\]" | sed 's#/home/[^ ]*/##'
cd $W/thi; for f in khach dogia nap; do gcc -static -O1 -Wall $f.c -o $f || echo HONG $f; done; nm khach > khach.sym; cp ../m/*.ko .
cp $(which strace) st/; ldd $(which strace) | grep -oE '/[^ ]+' | xargs -I{} cp {} st/; cp thi.sh chay.sh
timeout 280 bash $D/may-ao/chay.sh -t 270 . > $W/log.txt 2>&1; wc -l $W/log.txt; grep -nE "not found|No such|rror|BUG|Oops|QUÁ GIỜ|KET THUC|Invalid|quá 10|tổng" $W/log.txt | head -50; cp $W/log.txt $D/thu-ht-8-6/soat.log; rm -rf $W
