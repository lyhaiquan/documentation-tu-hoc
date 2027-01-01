. $(dirname $0)/../lib7.sh
# khách và node trong hai netns; N Service, pod thật là 10.200.0.5:8080
ip netns add k; ip link add vk type veth peer name eth0 netns k; ip addr add 10.200.0.1/24 dev vk; ip link set vk up; ip -n k addr add 10.200.0.9/24 dev eth0; ip -n k link set eth0 up; ip -n k link set lo up; ip -n k route add default via 10.200.0.1
ip addr add 10.200.9.5/32 dev lo; sysctl -qw net.ipv4.ip_forward=1
python3 -c "
import socket
s=socket.socket();s.setsockopt(1,2,1);s.bind(('10.200.9.5',8080));s.listen(500)
while 1:
  c,a=s.accept();c.close()" & sleep .4
cat > do.py <<'P'
import socket,time,sys
def lan(ip):
    r=[]
    for i in range(int(sys.argv[2])):
        s=socket.socket(); s.settimeout(3); t=time.perf_counter(); s.connect((ip,80)); r.append(time.perf_counter()-t); s.close()
    r.sort(); return r[len(r)//2]*1e6
n=int(sys.argv[1]); f=lambda i:f"10.{96+(i>>16)}.{(i>>8)&255}.{i&255}"
lan(f(1)); print("  Service đầu %6.0f µs   giữa %6.0f µs   cuối %6.0f µs"%(lan(f(1)),lan(f(n//2)),lan(f(n))))
P
gen(){ python3 - $1 $2 <<'P'
import sys
n=int(sys.argv[2]); f=lambda i:f"10.{96+(i>>16)}.{(i>>8)&255}.{i&255}"
if sys.argv[1]=='doc':   # iptables-restore, mỗi Service một luật như KUBE-SERVICES
    print("*nat\n:KUBE-SERVICES - [0:0]\n:KUBE-SEP - [0:0]\n-A PREROUTING -j KUBE-SERVICES"); 
    for i in range(1,n+1): print(f"-A KUBE-SERVICES -d {f(i)}/32 -p tcp -m tcp --dport 80 -j KUBE-SEP")
    print("-A KUBE-SEP -p tcp -j DNAT --to-destination 10.200.9.5:8080\nCOMMIT")
else:
    print("table ip t {\n map dich { type ipv4_addr . inet_service : verdict; }\n chain sep { meta l4proto tcp dnat to 10.200.9.5:8080; }\n chain pre { type nat hook prerouting priority -100; ip daddr . tcp dport vmap @dich\n }\n}",file=open("r0","w"))
    for j in range(0,n,2000): print("add element ip t dich {"+", ".join(f"{f(i)} . 80 : goto sep" for i in range(j+1,min(n,j+2000)+1))+"}",file=open(f"rr{j:05d}","w"))
P
}
ms(){ a=$(date +%s%N); "$@"; echo "  nạp luật $(( ($(date +%s%N)-a)/1000000 )) ms"; }
nap(){ nft -f r0; for q in rr*; do nft -f $q; done; }
IP=iptables-legacy; $IP -t nat -L >/dev/null 2>e1 || { IP=iptables-nft; echo "legacy không chạy: $(head -1 e1)"; }; $IP --version
for n in 10 1000 10000; do echo "== $n Service"; gen doc $n > r; echo "iptables, dò từng luật"; ms $IP-restore < r; ip netns exec k python3 do.py $n 600; $IP -t nat -F; $IP -t nat -X
rm -f rr*; gen bang $n; echo "nftables, tra bảng"; ms nap; ip netns exec k python3 do.py $n 600; nft delete table ip t; done
echo "== đổi một Service khi có 10000"; gen doc 10000 > r; $IP-restore < r; echo "iptables: thêm một luật, kiểu nạp lại cả bảng"; $IP-save -t nat > cu; ms $IP-restore < cu; $IP -t nat -F; $IP -t nat -X; rm -f rr*; gen bang 10000; nap; echo "nftables: thêm một phần tử"; ms nft add element ip t dich '{ 10.96.200.1 . 80 : goto sep }'
