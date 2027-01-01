. $(dirname $0)/lib6.sh
D=$(cd $(dirname $0); pwd); for f in noi do; do /usr/bin/env LD_LIBRARY_PATH= gcc -static -O1 -Wall $D/$f.c -o $f || exit 1; gui node-0 $f /lab/$f; nut node-0 "chmod +x /lab/$f"; done
n0 'ip addr add 10.200.9.5/32 dev lo; mkdir -p /w; echo "xin chao tu pod" > /w/index.html; busybox httpd -p 10.200.9.5:8080 -h /w; ip route add 10.96.0.0/16 dev lo; curl -sS -m 2 http://10.96.0.7/ 2>&1'
echo "== nạp"; n0 '/lab/noi 10000'
echo "== gọi IP ảo"; n0 'strace -f -e trace=connect curl -s http://10.96.0.7/ 2>&1 | grep -E "htons\(80\)|xin"'
echo "== trên dây"; n0 '(timeout 4 tcpdump -Z root -lni lo -c 3 tcp 2>/dev/null > /tmp/d &); sleep 1.5; curl -s http://10.96.0.7/ >/dev/null; sleep 1; cut -d" " -f2-9 /tmp/d; echo "conntrack nói gì về 10.96.0.7:"; conntrack -L 2>/dev/null | grep -c 10.96.0.7; nft list ruleset | grep -c 10.96'
echo "== tốc độ (chỉ để so với nhau)"; n0 'for i in 1 2; do /lab/do 10.200.9.5 300 2>&1; /lab/do 10.96.0.1 300; /lab/do 10.96.39.16 300; done'
sed -n 's/^ *//p' /dev/null; n0 'ls /sys/fs/cgroup | head -3'
