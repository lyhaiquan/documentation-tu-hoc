#!/bin/bash
# gọi tay plugin bridge + host-local trong namespace riêng (không root, không cụm)
if [ -z "$TRONG" ]; then TRONG=1 exec unshare -Urnm bash "$0"; fi
mount -t tmpfs t /run; mkdir -p /run/netns /run/cni-bin; mount --bind $HOME/k8s-lab/cni /run/cni-bin; ip link set lo up; cd /run
export CNI_PATH=/run/cni-bin PATH=$PATH:/usr/sbin
cau(){ cat <<J
{ "cniVersion": "$1", "name": "mang-thu", "type": "bridge", "bridge": "cni0",
  "isGateway": true, "ipMasq": false,
  "ipam": { "type": "host-local", "subnet": "$2", "dataDir": "/run/ipam",
            "routes": [{ "dst": "0.0.0.0/0" }] } }
J
}
goi(){ # goi LỆNH id netns conf-json
  echo "$4" | CNI_COMMAND=$1 CNI_CONTAINERID=$2 CNI_NETNS=$3 CNI_IFNAME=eth0 /run/cni-bin/bridge > /run/ra; m=$?; [ -s /run/ra ] && { cat /run/ra; echo; }; echo "-> mã thoát $m"; }
C=$(cau 1.0.0 10.200.0.0/29)
echo "== VERSION"; echo '{"cniVersion":"1.1.0"}' | CNI_COMMAND=VERSION /run/cni-bin/bridge; echo
echo "== cấu hình"; echo "$C" | tee conf.json
echo "== trước ADD"; ip -br link
ip netns add pod1
echo '$ echo "$CONF" | CNI_COMMAND=ADD CNI_CONTAINERID=pod1 CNI_NETNS=/run/netns/pod1 CNI_IFNAME=eth0 CNI_PATH=/run/cni-bin /run/cni-bin/bridge'
goi ADD pod1 /run/netns/pod1 "$C"; R=$(cat /run/ra)
echo "== sau ADD"; echo '$ ip -br link'; ip -br link; echo '$ ip -br addr show cni0'; ip -br addr show cni0
echo '$ ip -n pod1 -br addr'; ip -n pod1 -br addr; echo '$ ip -n pod1 route'; ip -n pod1 route
echo '$ ip route'; ip route
echo '$ ls /run/ipam/mang-thu'; ls /run/ipam/mang-thu
echo '$ head /run/ipam/mang-thu/10.200.0.2 /run/ipam/mang-thu/last_reserved_ip.0'; for f in 10.200.0.2 last_reserved_ip.0; do echo "==> $f <=="; cat ipam/mang-thu/$f; echo; done
echo "== CHECK"; P=$(python3 -c 'import json,sys;c=json.loads(sys.argv[1]);c["prevResult"]=json.loads(sys.argv[2]);print(json.dumps(c))' "$C" "$R")
goi CHECK pod1 /run/netns/pod1 "$P"
ip -n pod1 addr flush dev eth0; echo '$ ip -n pod1 addr flush dev eth0   rồi CHECK lại'; goi CHECK pod1 /run/netns/pod1 "$P"
echo "== ADD trùng"; goi ADD pod1 /run/netns/pod1 "$C"; ls ipam/mang-thu
echo "== host-local cấp trùng"; echo "$C" | CNI_COMMAND=ADD CNI_CONTAINERID=pod1 CNI_NETNS=/run/netns/pod1 CNI_IFNAME=eth0 /run/cni-bin/host-local; m=$?; echo; echo "-> mã thoát $m"
echo "== DEL hai lần"; echo '$ DEL pod1'; goi DEL pod1 /run/netns/pod1 "$P"; ls ipam/mang-thu; ip -br link; echo '$ DEL pod1 lần nữa'; goi DEL pod1 /run/netns/pod1 "$P"
echo "== xoay vòng"; ip netns add pod2; goi ADD pod2 /run/netns/pod2 "$C" | grep -E '"address"|mã'
echo "== đầy: /29"
for i in 3 4 5 6 7; do ip netns add pod$i; echo "\$ ADD pod$i"; goi ADD pod$i /run/netns/pod$i "$C" > o; grep -q '"address"' o && { grep '"address"' o; tail -n1 o; } || cat o; [ $i = 7 ] && { echo '$ ip -n pod7 -br link   # ADD đã lỗi'; ip -n pod7 -br link; echo '$ DEL pod7'; goi DEL pod7 /run/netns/pod7 "$C"; echo '$ ip -n pod7 -br link   # sau DEL'; ip -n pod7 -br link; }; done
echo '$ ls /run/ipam/mang-thu'; ls ipam/mang-thu
echo '$ ip -br link'; ip -br link; echo '$ ip -n pod7 -br link'; ip -n pod7 -br link
echo "== netns mất mà không DEL"; ip netns del pod2; sleep 1; echo '$ ip netns del pod2 ; ls /run/ipam/mang-thu'; ls ipam/mang-thu; ip -br link | grep -c veth
ip netns add pod8; echo '$ ADD pod8'; goi ADD pod8 /run/netns/pod8 "$C"; goi DEL pod8 /run/netns/pod8 "$C" >/dev/null
echo "== DEL khi netns đã mất"; echo '$ DEL pod2 (CNI_NETNS rỗng)'; goi DEL pod2 "" "$C"; ls ipam/mang-thu
ip netns add pod9; echo '$ ADD pod9'; goi ADD pod9 /run/netns/pod9 "$C" | grep -E '"address"|mã'; echo '$ ls /run/ipam/mang-thu'; ls ipam/mang-thu
echo "== STATUS, GC (cniVersion 1.1.0)"
C1=$(cau 1.1.0 10.200.0.0/29)
echo '$ STATUS'; echo "$C1" | CNI_COMMAND=STATUS /run/cni-bin/bridge; m=$?; echo; echo "-> mã thoát $m"
echo '$ STATUS host-local'; echo "$C1" | CNI_COMMAND=STATUS /run/cni-bin/host-local; echo "-> mã thoát $?"
ls ipam/mang-thu
G=$(python3 -c 'import json,sys;c=json.loads(sys.argv[1]);c["cni.dev/valid-attachments"]=[{"containerID":"pod3","ifname":"eth0"}];print(json.dumps(c))' "$C1")
echo '$ GC, valid-attachments = [pod3/eth0]'; echo "$G" | CNI_COMMAND=GC /run/cni-bin/bridge; echo "-> mã thoát $?"; echo '$ ls /run/ipam/mang-thu'; ls ipam/mang-thu; ip -br link
echo "== lỗi vào"; echo '$ thiếu CNI_CONTAINERID'; echo "$C" | CNI_COMMAND=ADD CNI_NETNS=/run/netns/pod1 CNI_IFNAME=eth0 /run/cni-bin/bridge; m=$?; echo; echo "-> mã thoát $m"
echo "== strace ADD"; ip netns add st; rm -rf ipam
echo "$C" | CNI_COMMAND=ADD CNI_CONTAINERID=st CNI_NETNS=/run/netns/st CNI_IFNAME=eth0 strace -f -qq -e trace=execve,setns,flock,sendto,openat -o st.log /run/cni-bin/bridge >/dev/null; grep -E 'execve|setns|flock|RTM_|ipam/|ip_forward|/proc/sys' st.log | grep -v ENOENT | cut -c1-220 | head -80
