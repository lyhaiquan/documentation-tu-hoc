export L=$HOME/k8s-lab; mkdir -p $L/tai/deb2; cd $L/tai/deb2
awk '{print $1, $2}' ../deb/ds.txt | xargs -P 8 -n 2 sh -c 'curl -fsS -o "$1" "$0"'
cp ../deb/ds.txt . ; ls *.deb | wc -l
sed -n '/^python3 - /,/^P$/p' /mnt/d/Temp/claude/s/808512082245/scratchpad/nut/kiem-deb.sh > k.sh; bash k.sh > kq.txt 2>&1; echo "mã $?" >> kq.txt; tr '\r' ' ' < kq.txt
rm -rf $L/goc2; mkdir $L/goc2; for f in *.deb; do dpkg -x "$f" $L/goc2; done
diff -rq --no-dereference $L/goc $L/goc2 | head -5; echo "so xong"; rm -rf $L/goc2; cd ..; rm -r deb2; du -sh $L/* | sed "s#$HOME#~#"
