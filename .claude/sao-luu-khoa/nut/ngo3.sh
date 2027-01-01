cd /mnt/d/Temp/claude/s/808512082245/scratchpad/nut; pkill -9 -f "unshare -Urnmpf.*cum-that"; sleep 1; ls -la ~/k8s-lab/node.ext4 | cut -c30-; (timeout 60 bash cum-that.sh thu1.sh > /tmp/thu1.log 2>&1 &) ; sleep 35
p=$(pgrep -f "bash cum-that.sh" | tail -1); R=/proc/$p/root/tmp/hw/log; for f in $R/*.console $R/*.err; do echo "-- ${f##*/}"; tail -n 8 $f | cut -c1-250; done
nsenter -t $p -U -n --preserve-credentials bash -c 'ip -br a; for i in 20 21; do ping -c1 -W1 192.168.50.$i | sed -n 2p; curl -s --max-time 4 -d "uptime; tail -n 3 /var/log/*.log; ip -br a" http://192.168.50.$i:99/cgi-bin/x; done'
ps -eo etimes,time,args | grep -E "dung-node|qemu-sys|thu1" | grep -v grep | cut -c1-110; cat /tmp/thu1.log
