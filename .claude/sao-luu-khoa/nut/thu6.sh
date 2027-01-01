cd /mnt/d/Temp/claude/s/808512082245/scratchpad/nut
(timeout -s KILL 130 bash cum-that.sh $1 > /tmp/kq-nut.log 2>&1; echo XONG >> /tmp/kq-nut.log; pkill -9 -f "unshare -Urnmpf.*cum-that") &
for i in $(seq ${2:-115}); do grep -q XONG /tmp/kq-nut.log 2>/dev/null && [ $i -gt 3 ] && break; sleep 1; done; cat /tmp/kq-nut.log
