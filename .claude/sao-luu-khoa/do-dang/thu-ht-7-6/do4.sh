ulimit -c 0
mount -t tmpfs tmpfs /run
ip netns add nhan; ip link set lo up
ip link add v0 type veth peer name v1
ip link set v1 netns nhan
ip addr add 10.0.0.1/24 dev v0; ip link set v0 up
ip -n nhan addr add 10.0.0.2/24 dev v1; ip -n nhan link set v1 up; ip -n nhan link set lo up
cd ~/ht-7-6; S=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-6
for p in gui bay dau; do gcc -O1 -Wall $S/$p.c -o $p || exit 1; done
NS=/run/netns/nhan; IP=10.0.0.2
xem() { ethtool -k v0 | grep -E '^(scatter-gather|tx-checksumming|tcp-segmentation-offload|generic-segmentation-offload):' | tr '\n' ' '; echo; }
ethtool -K v0 tx on sg on tso off gso off >/dev/null; ethtool -K v0 sg on >/dev/null
ip netns exec nhan ethtool -K v1 gro off >/dev/null
for c in tach cork more; do
  ip netns exec nhan tcpdump -Z root -i v1 -nn -l 'tcp dst port 8000' >/run/$c.txt 2>/run/td.err & T=$!
  sleep 0.7; ./dau $c $IP $NS; echo "dau $c -> $?"; sleep 0.7; kill -INT $T; wait $T
  sed 's/^[^ ]* IP //; s/, options \[[^]]*\]//' /run/$c.txt; cat /run/td.err
done
