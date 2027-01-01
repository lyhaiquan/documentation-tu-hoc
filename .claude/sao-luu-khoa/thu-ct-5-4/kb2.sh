source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
echo "== 1. KCM và scheduler bật trước API server (leader-elect mặc định: bật)"
sed -i '/leader-elect/d' co/kcm co/sched
bat etcd
t=$(ms); bat kcm; bat sched
sleep 30
for c in kcm sched; do echo "-- $c sau 30s: $(song $c), log $(wc -l < log/$c.log) dòng"; grep -nE '^[EF][0-9]{4}' log/$c.log | head -3 | cut -c1-240; done
chay "cat co/kcm | grep -c ."
echo "-- bật API server lúc t=$(giay $t)s"
bat api && echo "API sẵn sàng lúc t=$(giay $t)s"
for i in $(seq 60); do n=$(kubectl -n kube-system get lease -o name 2>/dev/null | grep -cE 'kube-(controller-manager|scheduler)$'); [ $n = 2 ] && break; sleep .5; done
echo "hai Lease có lúc t=$(giay $t)s"
chay "kubectl -n kube-system get lease"
for c in kcm sched; do echo "-- $c: $(song $c)"; grep -nE 'leaderelection|acquired lease|became leader' log/$c.log | tail -n 2 | cut -c1-220; done

echo "== 2. KCM, scheduler khi API server không bao giờ lên: chờ 90s"
goc; sed -i '/leader-elect/d' co/kcm co/sched; bat kcm; bat sched; sleep 90
for c in kcm sched; do echo "-- $c sau 90s: $(song $c)"; grep -E '^[EF][0-9]{4}|^Error' log/$c.log | tail -n 2 | cut -c1-260; done
