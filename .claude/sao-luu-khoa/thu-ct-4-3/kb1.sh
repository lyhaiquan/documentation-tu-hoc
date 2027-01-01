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
echo "== mvcc"
etcdctl put /thu/a mot; etcdctl put /thu/a hai
etcdctl get /thu/a -w json; echo
etcdctl put /thu/a ba
echo "-- rev 2"; etcdctl get /thu/a --rev=2
echo "-- hien tai"; etcdctl get /thu/a
echo "rev truoc del-khong-co: $(rev)"; etcdctl del /khong/co; echo "rev sau: $(rev)"
echo "== txn"
M=$(etcdctl get /thu/a -w json | python3 -c 'import json,sys;print(json.load(sys.stdin)["kvs"][0]["mod_revision"])'); echo mod=$M
printf 'mod("/thu/a") = "%s"\n\nput /thu/a bon\nput /thu/b bon\n\nget /thu/a\n\n' $M | etcdctl txn
printf 'mod("/thu/a") = "%s"\n\nput /thu/a nam\n\nget /thu/a\n\n' $M | etcdctl txn
etcdctl get /thu/ --prefix -w json; echo
echo "== compact-bien"
etcdctl del /thu/b
for k in 1 2 3; do etcdctl put /thu/a v$k >/dev/null; done
R=$(rev); C=$((R-1)); echo rev=$R compact=$C
etcdctl compact $C
echo "-- get tai moc"; etcdctl get /thu/a --rev=$C
echo "-- get moc-1"; etcdctl get /thu/a --rev=$((C-1))
echo "-- watch tu rev 2"; timeout 3 etcdctl watch /thu/a --rev=2; echo "ma=$?"
echo "== lon"
python3 -c 'print("a"*1600000,end="")' > to.bin
etcdctl put /to < to.bin; echo ma=$?
python3 -c 'print("a"*2000000,end="")' > to2.bin
etcdctl put /to < to2.bin 2>&1 | cut -c1-300; echo
echo "== day"
etcdctl defrag >/dev/null; hep
python3 -c 'print("a"*1000000,end="")' > mb.bin
for i in $(seq 40); do if ! etcdctl put /rac < mb.bin >o.txt 2>&1; then echo "lan $i:"; tail -1 o.txt; break; fi; done
hep
echo "== bang-day"; etcdctl endpoint status -w table
echo "-- put nho"; etcdctl put /thu/c x 2>&1 | tail -1
echo "-- get"; etcdctl get /thu/a
echo "-- alarm"; etcdctl alarm list
echo "-- del"; etcdctl del /thu/a
echo "-- txn-khi-day"; printf 'mod("/rac") > "0"\n\nput /thu/c 1\n\n\n' | etcdctl txn 2>&1 | tail -1
echo "== disarm-som"
etcdctl alarm disarm; etcdctl alarm list; echo "list sau disarm: (tren)"; etcdctl put /thu/c x 2>&1 | tail -1; etcdctl put /thu/c x 2>&1 | tail -1; etcdctl alarm list; hep
echo "== compact"
etcdctl compact $(rev) --physical; hep
echo "-- put sau compact"; etcdctl put /thu/c y 2>&1 | tail -1
echo "== defrag"
etcdctl defrag; hep
echo "-- put sau defrag, chua disarm"; etcdctl put /thu/c y 2>&1 | tail -1; etcdctl alarm list
echo "== disarm"
etcdctl alarm disarm; echo "-- list:"; etcdctl alarm list; etcdctl put /thu/c y; hep
echo "== bang-sau"; etcdctl endpoint status -w table
echo "== snapshot"
etcdctl snapshot save /tmp/sao-luu.db 2>&1 | grep -v '"level"'; ls -l /tmp/sao-luu.db | awk '{print $5, $9}'
