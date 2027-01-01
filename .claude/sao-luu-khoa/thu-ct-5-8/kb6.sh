. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base
thu "cụm lành"
echo "== phá: xóa route tới pod của node-1 trên node-0"
p n0 ip route del 10.200.1.0/24
p n0 ip route get 10.200.1.2
thu "node-0 mất route (server còn route)"
p n0 ip route get 10.200.1.2
echo "== phá thêm: server cũng mất route đó"
p ip route del 10.200.1.0/24
p n0 ip route get 10.200.1.2
thu "mất route cả node-0 lẫn server"
echo "-- thử thêm 3 lượt NodePort"; for l in 1 2 3; do echo "node-0: $(dem $IP0:$NP) | node-1: $(dem $IP1:$NP)"; done
ip route replace 10.200.1.0/24 via $IP1; n0 ip route replace 10.200.1.0/24 via $IP1; sleep 2
thu "đặt lại route"
