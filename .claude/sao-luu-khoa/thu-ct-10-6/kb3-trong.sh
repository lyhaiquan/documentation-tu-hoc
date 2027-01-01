cd $(dirname $0); ip link set lo up; ip addr add 10.32.0.1/24 dev lo
printf 'nameserver 10.32.0.10\n' > /tmp/rc-$$; mount --bind /tmp/rc-$$ /etc/resolv.conf
cat > /tmp/dns-$$.py <<'P'
import socket,struct
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.bind(('10.32.0.1',5301))
im=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); im.bind(('10.32.0.1',5302))   # nhận mà không trả lời
while 1:
    d,a=s.recvfrom(512); i=12
    while d[i]: i+=d[i]+1
    q=d[12:i+5]; t=struct.unpack('>H',d[i+1:i+3])[0]
    r=d[:2]+b'\x81\x80'+struct.pack('>HHHH',1,1 if t==1 else 0,0,0)+q+(b'\xc0\x0c'+struct.pack('>HHIH',1,1,5,4)+bytes([10,32,0,53]) if t==1 else b'')
    s.sendto(r,a)
P
python3 /tmp/dns-$$.py & D=$!; sleep .5
nft add table ip t; nft 'add chain ip t o { type nat hook output priority -100; }'
do1(){ python3 - <<'P'
import subprocess,time,collections,concurrent.futures as c
def h(_):
    t=time.time(); r=subprocess.run(['getent','ahostsv4','web'],capture_output=True).returncode; return (round((time.time()-t)/5)*5, 'được' if r==0 else 'lỗi')
with c.ThreadPoolExecutor(60) as p: k=collections.Counter(p.map(h,range(60)))
for (g,r),n in sorted(k.items()): print(f'khoảng {g} giây, {r}: {n}')
P
}
echo "== hai bản DNS đều sống"; nft add rule ip t o ip daddr 10.32.0.10 udp dport 53 dnat to 10.32.0.1:5301; do1
echo "== một trong hai bản im lặng"; nft flush chain ip t o; nft add rule ip t o ip daddr 10.32.0.10 udp dport 53 dnat to 10.32.0.1:numgen random mod 2 map { 0 : 5301, 1 : 5302 }; nft list chain ip t o | grep dnat; do1
kill $D
