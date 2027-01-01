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
for cau in macdinh tso-off sg-off; do
  ethtool -K v0 tx on sg on tso on gso on >/dev/null
  [ $cau = tso-off ] && ethtool -K v0 tso off gso off >/dev/null
  [ $cau = sg-off ] && ethtool -K v0 sg off >/dev/null
  echo "=== $cau"; xem
  ./bay sendfile ghi $IP $NS
  for lan in 1 2 3; do for c in rw64k sendfile; do ./gui $c f200 -n 3 -g 2 -r 4 -h $IP -N $NS; done; done
done
echo "=== tx off"; ethtool -K v0 tx on sg on tso on gso on >/dev/null; ethtool -K v0 tx off 2>&1; xem; ./bay sendfile ghi $IP $NS
ethtool -K v0 tx on sg on tso off gso off >/dev/null; ethtool -K v0 sg on >/dev/null
ip netns exec nhan ethtool -K v1 gro off >/dev/null
for c in tach cork more; do
  ip netns exec nhan tcpdump -Z root -i v1 -nn -w /run/$c.pcap 'tcp dst port 8000' 2>/run/td.err & T=$!
  sleep 0.7; ./dau $c $IP $NS; sleep 0.5; kill -INT $T; wait $T
  echo "== $c"; tcpdump -nn -r /run/$c.pcap 2>/dev/null | grep -v 'length 0' | sed 's/^[^ ]* IP //; s/, options \[[^]]*\]//'
done
cat /run/td.err
