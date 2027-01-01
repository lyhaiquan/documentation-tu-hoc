p=$(pgrep -f "bash cum-that.sh" | tail -1); R=/proc/$p/root/tmp/hw/log; ls -la $R | cut -c25-; tail -5 $R/*.console $R/*.err | cut -c1-300; pkill -f "unshare -Urnmpf.*cum-that"
