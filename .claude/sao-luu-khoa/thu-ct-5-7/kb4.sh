[ -n "$TRONG" ] || TRONG=1 exec unshare -Urnm bash "$0"
mount -t tmpfs t /run; mkdir -p /run/netns
p(){ echo "\$ $*"; "$@" 2>&1; }
ip netns add n; ip link add d0 type veth peer name eth0 netns n; ip link set d0 up
r(){ ip -n n "$@"; }
r link set lo up; r link set eth0 up; r addr add 192.168.50.20/24 dev eth0; r route add default via 192.168.50.1
q(){ echo "\$ ip $*"; r "$@" 2>&1; }
echo "== khớp tiền tố dài nhất"
q route add blackhole 10.200.0.0/16
q route add 10.200.1.0/24 via 192.168.50.21
q route add 10.200.1.9 via 192.168.50.22
q route show
for a in 10.200.1.5 10.200.1.9 10.200.2.5 8.8.8.8; do q route get $a; done
echo "== ip rule và bảng local"
q rule show
echo '$ ip route show table local | head -4'; r route show table local | head -4
echo "== nexthop không phải hàng xóm"
q route add 10.200.3.0/24 via 192.168.60.21
q route add 10.200.3.0/24 via 192.168.60.21 dev eth0 onlink
q route get 10.200.3.5
echo "== trùng route"
q route add 10.200.1.0/24 via 192.168.50.99
q route replace 10.200.1.0/24 via 192.168.50.99 proto 200
q route show exact 10.200.1.0/24
q route show proto 200
echo "== rp_filter: gói vào card này, đường về đi card kia"
ip netns add a; ip netns add b
for i in 1 2; do ip link add x$i netns a type veth peer name y$i netns b; ip -n a link set x$i up; ip -n b link set y$i up; ip -n a addr add 10.0.$i.1/24 dev x$i; ip -n b addr add 10.0.$i.2/24 dev y$i; done
ip -n a link set lo up; ip -n b link set lo up; ip -n a addr add 10.9.9.9/32 dev lo
# a gửi từ 10.9.9.9 qua x1; b trả lời 10.9.9.9 qua card y2
ip -n a route add 10.0.2.0/24 dev x2 2>/dev/null; ip -n b route add 10.9.9.9 via 10.0.2.1 dev y2
thu(){ echo "\$ ping -c2 -W1 -I 10.9.9.9 10.0.1.2   # trong a"; ip netns exec a ping -c2 -W1 -I 10.9.9.9 10.0.1.2 2>&1 | tail -n 2; }
for v in 0 2 1; do
  ip netns exec b sh -c "for f in /proc/sys/net/ipv4/conf/*/rp_filter; do echo $v > \$f; done"
  echo "-- rp_filter=$v trên b"; thu
  ip netns exec b nstat -az TcpExtIPReversePathFilter | tail -n 1
done
