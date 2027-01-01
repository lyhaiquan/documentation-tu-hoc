source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
sed -i '/leader-elect/d' co/kcm co/sched; cp co/kcm co/sched $B/
nen; sleep 15
openssl genrsa -out sa2.key 2048 2>/dev/null
lai; doi api --service-account-signing-key-file $HOME/sa2.key; bat api; bat sched
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2
for n in 1 2 3 4 5; do
  : >log/kcm.log; bat kcm; P=$(cat log/kcm.pid)
  for i in $(seq 45); do kill -0 $P 2>/dev/null || break; sleep 1; done
  echo "== lần $n: $(song kcm) (đợi tối đa 45 s), số dòng E $(grep -c '^E' log/kcm.log)"
  grep -E 'Successfully acquired lease|Error building controllers' log/kcm.log | cut -c1-220
  grep '^E' log/kcm.log | grep -v manifest | head -n 3 | cut -c1-300
  [ "$(song kcm)" = sống ] && { kubectl get deploy web --no-headers; tat kcm; sleep 2; }
done
