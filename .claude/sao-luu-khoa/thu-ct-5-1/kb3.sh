# Không cần cụm, không cần root: route cụ thể hơn thắng
unshare -Urn bash -c '
ip link set lo up
ip link add eth0 type dummy; ip addr add 192.168.50.20/24 dev eth0; ip link set eth0 up
ip route add default via 192.168.50.1
ip route add 10.200.1.0/24 via 192.168.50.21
echo "== trước"; ip route get 10.200.1.2
ip link add vpn0 type dummy; ip link set vpn0 up
ip route add 10.200.1.0/25 dev vpn0
echo "== sau khi VPN thêm 10.200.1.0/25"; ip route get 10.200.1.2; ip route get 10.200.1.200
'
