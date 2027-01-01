cd /mnt/d/Temp/claude/s/808512082245/scratchpad/nut
cat > /tmp/kb0.sh <<'K'
cat log/qemu-*.err; tail -n 5 log/*.console; ip -br a; pgrep -af qemu | cut -c1-80
K
NODE=0 CP=0 timeout -k 3 -s KILL 60 bash cum-that.sh /tmp/kb0.sh; pkill -9 -f "unshare -Urnmpf.*cum-that"
