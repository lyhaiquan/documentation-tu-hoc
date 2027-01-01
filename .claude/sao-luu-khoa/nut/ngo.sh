ps -eo pid,etimes,args | grep -E "cum-that|dung-node|dung-dia|qemu-sys|kubectl|kube-|etcd|curl|bat " | grep -v grep | cut -c1-150
p=$(pgrep -f "qemu-system.*node-0" | head -1); [ -n "$p" ] && { R=/proc/$p/root/tmp/hw/log; ls -la $R | cut -c25-; tail -5 $R/*.console $R/*.err | cut -c1-300; tail -3 $R/api.log | cut -c1-300; }
