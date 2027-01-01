D=$(cd $(dirname $0); pwd); . $D/../lib7.sh
ip addr add 10.32.0.10/32 dev lo
echo 'hosts: files dns' > ns.conf; mount --bind ns.conf /etc/nsswitch.conf
dat(){ printf "$1" > rc; }; dat 'nameserver 10.32.0.10\n'; umount /etc/resolv.conf 2>/dev/null; R=$(readlink -f /etc/resolv.conf); mkdir -p $(dirname $R); touch $R; mount --bind rc $R
K='search shop.svc.cluster.local svc.cluster.local cluster.local\nnameserver 10.32.0.10\n'
hoi(){ python3 $D/dns.py 10.32.0.10 $2 > log & x=$!; sleep .4; python3 -c "
import socket,time;t=time.time()
try: r=sorted({i[4][0] for i in socket.getaddrinfo('$1',80,type=socket.SOCK_STREAM)})
except Exception as e: r=e
print('kết quả:',r,' mất %.0f ms'%((time.time()-t)*1000))"; kill $x; wait $x 2>/dev/null; cat log; echo "tổng $(wc -l < log) câu hỏi"; }
echo "== 1 ndots:5, tên ngoài"; dat "${K}options ndots:5\n"; p cat /etc/resolv.conf; hoi api.example.com
echo "== 2 thêm dấu chấm cuối"; hoi api.example.com.
echo "== 3 ndots:2"; dat "${K}options ndots:2\n"; hoi api.example.com; echo "-- kho.shop với ndots:2"; hoi kho.shop
echo "== 4 tên trong cụm, ndots:5"; dat "${K}options ndots:5\n"; for t in kho kho.shop kho.shop.svc kho.shop.svc.cluster.local kho.shop.svc.cluster.local.; do echo "-- $t"; hoi $t; done
echo "== 5 một gói trả lời rơi"; hoi kho AAAA
echo "== 6 rơi, có timeout:1"; dat "${K}options ndots:5 timeout:1 attempts:3\n"; hoi kho AAAA
echo "== 7 single-request-reopen"; dat "${K}options ndots:5 single-request-reopen\n"; hoi kho
echo "== 8 ndots:1 với tên ngắn của cụm"; dat "${K}options ndots:1\n"; hoi kho; echo "-- kho.shop"; hoi kho.shop
