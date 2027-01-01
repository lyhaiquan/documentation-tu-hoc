. $(dirname $0)/../lib7.sh
# hai node, mỗi node một pod; router ở giữa có thể nối hai mạng khác nhau
for n in n0 n1 r p0 p1; do ip netns add $n; ip netns exec $n sysctl -qw net.ipv6.conf.all.disable_ipv6=1 net.ipv6.conf.default.disable_ipv6=1; ip -n $n link set lo up; done
nt(){ ip link add $2 netns $1 type veth peer name $4 netns $3; ip -n $1 link set $2 up; ip -n $3 link set $4 up; }
nt n0 eth0 r r1; nt n1 eth0 r r2
nt p0 eth0 n0 vp; nt p1 eth0 n1 vp
for i in 0 1; do ip -n n$i addr add 10.200.$i.1/24 dev vp; ip -n p$i addr add 10.200.$i.5/24 dev eth0; ip -n p$i route add default via 10.200.$i.1; ip netns exec n$i sysctl -qw net.ipv4.ip_forward=1; done
ip netns exec r sysctl -qw net.ipv4.ip_forward=1
xoa(){ ip -n p0 route flush cache; for i in 0 1; do for d in vx tl ge; do ip -n n$i link del $d 2>/dev/null; done; ip -n n$i route flush 10.200.$((1-i)).0/24 2>/dev/null; ip -n n$i addr flush dev eth0; ip -n p$i link set eth0 mtu 1500; ip -n n$i link set vp mtu 1500; done; ip -n r addr flush dev r1; ip -n r addr flush dev r2; ip -n r link del cau 2>/dev/null; }
cung(){ ip -n r link add cau type bridge; ip -n r link set cau up; ip -n r link set r1 master cau; ip -n r link set r2 master cau; ip -n n0 addr add 192.168.50.20/24 dev eth0; ip -n n1 addr add 192.168.50.21/24 dev eth0; A=192.168.50.20; B=192.168.50.21; }
khac(){ ip -n r addr add 192.168.50.1/24 dev r1; ip -n r addr add 192.168.60.1/24 dev r2; ip -n n0 addr add 192.168.50.20/24 dev eth0; ip -n n1 addr add 192.168.60.21/24 dev eth0; ip -n n0 route add default via 192.168.50.1; ip -n n1 route add default via 192.168.60.1; A=192.168.50.20; B=192.168.60.21; }
thang(){ ip -n n0 route add 10.200.1.0/24 via $B; ip -n n1 route add 10.200.0.0/24 via $A; }
bocvx(){ ip -n n0 link add vx type vxlan id 1 local $A remote $B dstport 4789 dev eth0; ip -n n1 link add vx type vxlan id 1 local $B remote $A dstport 4789 dev eth0; for i in 0 1; do ip -n n$i addr add 10.200.$i.0/32 dev vx; ip -n n$i link set vx up; ip -n n$i route add 10.200.$((1-i)).0/24 via 10.200.$((1-i)).0 dev vx onlink; done; }
bocip(){ ip -n n0 link add tl type ipip local $A remote $B; ip -n n1 link add tl type ipip local $B remote $A; for i in 0 1; do ip -n n$i link set tl up; ip -n n$i route add 10.200.$((1-i)).0/24 dev tl; done; }
goi(){ ip netns exec p0 ping -c1 -W1 10.200.1.5 >/dev/null; ip netns exec n0 timeout 2 tcpdump -Z root -lni eth0 -e -s 200 -c 2 not arp > td 2>e & sleep 1; ip netns exec p0 ping -c1 -W1 -s 56 10.200.1.5 | grep -E "ttl|loss"; sleep .4; grep -hE "IP|error" td e | sed -E 's/^[0-9:.]+ //; s/([0-9a-f]{2}:){5}[0-9a-f]{2}( .Unknown.)? > ([0-9a-f]{2}:){5}[0-9a-f]{2}( .Unknown.)?, //'; }
lon(){ for m in $*; do printf "gói IP %s byte, cấm cắt: " $m; ip netns exec p0 ping -M do -c1 -W1 -s $((m-28)) 10.200.1.5 2>&1 | grep -oE "ttl=[0-9]+|100% packet loss|[Mm]essage too long.*|Frag needed.*" | head -1; done; }
echo "== 1 cùng mạng, định tuyến thẳng"; cung; thang; p ip -n n0 route; goi; lon 1500
ip netns exec p1 python3 -c "
import socket;s=socket.socket();s.setsockopt(1,2,1);s.bind(('',8080));s.listen();c,a=s.accept();print('pod nhận thấy khách là',a[0])" & sleep .4; ip netns exec p0 python3 -c "import socket;socket.create_connection(('10.200.1.5',8080),2)"; sleep .3; pkill python3
xoa; echo "== 2 cùng mạng, VXLAN"; cung; bocvx; p ip -n n0 route; ip -n n0 -d link show vx | grep -oE "mtu [0-9]+|vxlan id [0-9]+" ; goi; lon 1500 1451 1450
xoa; echo "== 3 cùng mạng, IPIP"; cung; bocip; p ip -n n0 route; ip -n n0 link show tl | grep -oE "mtu [0-9]+"; goi; lon 1500 1481 1480
xoa; echo "== 4 khác mạng, route thẳng tới node kia"; khac; p ip -n n0 route add 10.200.1.0/24 via $B
echo "-- bỏ qua, gửi cho router"; ip -n n0 route add 10.200.1.0/24 via 192.168.50.1; ip -n n1 route add 10.200.0.0/24 via 192.168.60.1; ip netns exec p0 ping -c1 -W1 10.200.1.5 | grep -E "From|loss|ttl"
echo "-- dạy router (việc của BGP)"; ip -n r route add 10.200.0.0/24 via $A; ip -n r route add 10.200.1.0/24 via $B; p ip -n r route; goi; ip -n r route flush 10.200.0.0/24; ip -n r route flush 10.200.1.0/24
ip -n n0 route flush 10.200.1.0/24; ip -n n1 route flush 10.200.0.0/24
echo "== 5 khác mạng, VXLAN"; bocvx; goi
echo "== 6 các card trên đường"; for x in "p0 eth0" "n0 vp" "n0 vx" "n0 eth0" "n1 eth0" "n1 vx" "n1 vp" "p1 eth0"; do set -- $x; a[$((i++))]=1; ip netns exec $1 cat /sys/class/net/$2/statistics/rx_packets > /dev/null; done
for x in "p0 eth0" "n0 vp" "n0 vx" "n0 eth0" "n1 eth0" "n1 vx" "n1 vp" "p1 eth0"; do set -- $x; ( ip netns exec $1 tcpdump -Z root -Uni $2 -c 1 -e icmp or udp port 4789 2>/dev/null | grep -oE "length [0-9]+" | head -1 | sed "s/^/$1 $2 /" ) & done; sleep .8; ip netns exec p0 ping -c1 -W1 -s 1000 10.200.1.5 >/dev/null; sleep .5; pkill tcpdump; sleep .3
