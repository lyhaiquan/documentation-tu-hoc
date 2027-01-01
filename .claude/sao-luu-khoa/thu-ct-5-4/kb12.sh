source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
sed -i '/leader-elect/d' co/kcm co/sched; cp co/kcm co/sched $B/
grep -E 'use-service-account|cluster-signing|service-account-private' co/kcm | sed "s#$HOME/##"
nen; sleep 20
openssl genrsa -out sa2.key 2048 2>/dev/null
lai; doi api --service-account-signing-key-file $HOME/sa2.key; bat api; bat kcm; bat sched
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2
sleep 75
echo "KCM: $(song kcm)"
echo "số dòng log: $(wc -l < log/kcm.log), số dòng E: $(grep -c '^E' log/kcm.log), dòng có Unauthorized: $(grep -c Unauthorized log/kcm.log)"
grep -E 'Successfully acquired lease' log/kcm.log | cut -c1-200
grep '^E' log/kcm.log | head -n 6 | cut -c1-330
echo ---; grep '^E' log/kcm.log | sed -E 's/^E[0-9]+ [0-9:.]+ +[0-9]+ ([a-z_0-9]+\.go:[0-9]+)\] (.{0,60}).*/\1 \2/' | sort | uniq -c | sort -rn | head -n 8
chay "kubectl get deploy,rs,pod"
chay "kubectl get events --field-selector involvedObject.name=web"
