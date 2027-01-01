# WAL fsync tren dia that (o ao cua WSL2), etcd 1 thanh vien
if [ -z "$TRONG" ]; then
  exec 9>/tmp/k8s-lab-0.lock; flock -w 900 9 || exit 9
  TRONG=1 exec unshare -Urnmpf --mount-proc --kill-child bash "$0"
fi
ip link set lo up; export PATH=$HOME/k8s-lab/bin:$PATH
D=$HOME/ct-4-3; mkdir -p $D
etcd --data-dir $D/e --listen-client-urls http://127.0.0.1:2379 --advertise-client-urls http://127.0.0.1:2379 >/dev/null 2>&1 & P=$!
for i in $(seq 50); do etcdctl endpoint health >/dev/null 2>&1 && break; sleep .2; done
for i in $(seq 500); do etcdctl put /k$((i%20)) gia-tri-$i >/dev/null; done
python3 -c 'import urllib.request;print("".join(l for l in urllib.request.urlopen("http://127.0.0.1:2379/metrics").read().decode().splitlines(True) if l.startswith("etcd_disk_wal_fsync_duration_seconds")))'
kill $P; wait $P 2>/dev/null; rm -rf $D; ls -d $D 2>/dev/null || echo "da xoa thu muc thu"
