cat /proc/cmdline; grep -l "^rcu" /proc/[0-9]*/comm 2>/dev/null | while read f; do echo "$(dirname $f | cut -d/ -f3) $(cat $f)"; done | head -12
cat /sys/module/rcutree/parameters/use_softirq /sys/kernel/rcu_expedited /sys/kernel/rcu_normal 2>&1; grep -E "^ *RCU" /proc/softirqs | head -c 200; echo; echo nohz: $(cat /sys/devices/system/cpu/nohz_full 2>&1)
