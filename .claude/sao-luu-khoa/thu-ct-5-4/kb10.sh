source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
K=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/kiem-sau-bat.sh
cho(){ for i in $(seq 60); do kubectl get ns kiem-cum >/dev/null 2>&1 || return; sleep .5; done; }
nen
openssl genrsa -out sa2.key 2048 2>/dev/null
sed -i '/leader-elect/d' co/kcm co/sched; tat kcm; tat sched; bat kcm; bat sched; sleep 20
echo "== 1. cụm lành"; chay "bash $K" | sed 's#^\$ .*#$ bash kiem-sau-bat.sh#'; cho
echo "== 2. khóa ký token không cặp"; lai; doi api --service-account-signing-key-file $HOME/sa2.key; bat api; bat kcm; bat sched; sleep 20
chay "bash $K" | sed 's#^\$ .*#$ bash kiem-sau-bat.sh#'
cho
echo "== 3. API server thiếu dải Service ngay từ lần bật đầu"; lai; cp $B/* co/; tat etcd; rm -rf $HOME/etcd-data; sed -i '/service-cluster-ip-range/d' co/api; sed -i '/leader-elect/d' co/kcm co/sched; nen; sleep 20
chay "bash $K" | sed 's#^\$ .*#$ bash kiem-sau-bat.sh#'
