# etcd riêng, không cần cụm
if [ -z "$TRONG" ]; then
  exec 9>/tmp/k8s-lab-0.lock; flock -w 900 9 || exit 9
  TRONG=1 exec unshare -Urnmpf --mount-proc --kill-child bash "$0"
fi
ip link set lo up; mount -t tmpfs t /tmp; cd /tmp
export PATH=$HOME/k8s-lab/bin:$PATH COLUMNS=200
export ETCDCTL_ENDPOINTS=127.0.0.1:2379
etcd --data-dir /tmp/e1 --quota-backend-bytes 16777216 --listen-client-urls http://127.0.0.1:2379 --advertise-client-urls http://127.0.0.1:2379 >e.log 2>&1 &
for i in $(seq 50); do etcdctl endpoint health >/dev/null 2>&1 && break; sleep .2; done
hep(){ etcdctl endpoint status -w json | python3 -c 'import json,sys;s=json.load(sys.stdin)[0]["Status"];print("dbSize=%d dbSizeInUse=%d quota=%d revision=%d errors=%s"%(s["dbSize"],s["dbSizeInUse"],s.get("dbSizeQuota",0),s["header"]["revision"],s.get("errors","-")))'; }
rev(){ etcdctl get x -w json | python3 -c 'import json,sys;print(json.load(sys.stdin)["header"]["revision"])'; }
echo "== bang"; etcdctl endpoint status -w table
hep(){ etcdctl endpoint status -w json | python3 -c 'import json,sys;s=json.load(sys.stdin)[0]["Status"];print("dbSize=%d dbSizeInUse=%d quota=%d revision=%d errors=%s"%(s["dbSize"],s["dbSizeInUse"],s.get("dbSizeQuota",0),s["header"]["revision"],s.get("errors","-")))'; }
rev(){ etcdctl get x -w json | python3 -c 'import json,sys;print(json.load(sys.stdin)["header"]["revision"])'; }
python3 -c 'print("a"*1000000,end="")' > mb.bin
ghi(){ etcdctl put "$@" 2>&1 | tail -1; }
echo "== day-mot-khoa (ghi de lien tuc khoa /rac)"
for i in $(seq 40); do if ! etcdctl put /rac < mb.bin >o.txt 2>&1; then echo "lan ghi thu $i: $(tail -1 o.txt)"; break; fi; done
hep; etcdctl alarm list
echo "== compact, chua disarm"
etcdctl compact $(rev) --physical; hep; echo "-- put"; ghi /thu/c x
echo "== defrag, chua disarm"
etcdctl defrag; hep; echo "-- put"; ghi /thu/c x; echo "-- alarm"; etcdctl alarm list
echo "== disarm"
etcdctl alarm disarm; echo "-- put"; ghi /thu/c x; hep
echo "== disarm khi chua don"
for i in $(seq 40); do etcdctl put /rac < mb.bin >o.txt 2>&1 || break; done; hep
etcdctl alarm disarm; echo "-- put nho"; ghi /thu/c x; echo "-- put 1MB"; etcdctl put /rac < mb.bin 2>&1 | tail -1; etcdctl alarm list; echo "-- put nho"; ghi /thu/c x
