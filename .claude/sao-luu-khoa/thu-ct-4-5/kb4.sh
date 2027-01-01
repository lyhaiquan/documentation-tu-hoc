M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-5
cp $M/giu3.py .
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
chay(){ while IFS= read -r d; do [ -z "$d" ] && continue; echo "\$ $d"; eval "$d" 2>&1; done; }
chay < $M/lam-lai.sh
