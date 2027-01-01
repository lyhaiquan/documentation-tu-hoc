#!/bin/bash
# chay.sh [-k thuong|kasan] [-t giây] [-m MB] [-c số CPU] [-d MB đĩa] THƯ_MỤC
# Khởi động máy ảo, chép THƯ_MỤC vào /lab, chạy /lab/chay.sh bằng root rồi tắt máy. In toàn bộ console.
. "$(dirname "$0")/moi.sh"; K=thuong T=60 M=512 C=2 D=0
while getopts k:t:m:c:d: o; do case $o in k) K=$OPTARG;; t) T=$OPTARG;; m) M=$OPTARG;; c) C=$OPTARG;; d) D=$OPTARG;; esac; done; shift $((OPTIND-1))
W=$(mktemp -d $HT/chay.XXXX); trap 'rm -rf "$W"' EXIT; R=$W/r; mkdir -p $R/{bin,proc,sys,dev,tmp,lab,etc,root}
cp $G/usr/bin/busybox $R/bin/; cp -r "$1"/. $R/lab/
cat > $R/init <<'I'
#!/bin/busybox sh
/bin/busybox --install -s /bin; export PATH=/bin HOME=/root
mount -t proc p /proc; mount -t sysfs s /sys; mount -t devtmpfs d /dev 2>/dev/null; mkdir -p /dev/shm
mount -t cgroup2 c /sys/fs/cgroup; mount -t debugfs d /sys/kernel/debug; mount -t tracefs t /sys/kernel/tracing 2>/dev/null
echo root:x:0:0::/root:/bin/sh > /etc/passwd; echo hocvien:x:1000:1000::/:/bin/sh >> /etc/passwd
hostname may-ao; dmesg -n ${LOGLV:-8}; cd /lab; echo "=== BAT DAU"
sh ./chay.sh 2>&1; echo "=== KET THUC mã $?"; sync; poweroff -f
I
chmod +x $R/init; (cd $R && find . | cpio -o -H newc --quiet | gzip -1) > $W/i.gz
X=(); [ $D -gt 0 ] && { truncate -s ${D}M $W/dia; X=(-drive file=$W/dia,format=raw,if=virtio); }
timeout $T qemu-system-x86_64 -L $G/usr/share/seabios -L $G/usr/share/qemu -accel tcg,thread=multi -cpu max -smp $C -m $M -nic none -display none -serial stdio -monitor none -no-reboot \
 -kernel $HT/dung-$K/arch/x86/boot/bzImage -initrd $W/i.gz -append "console=ttyS0 quiet loglevel=4 panic=-1 ${THEM:-}" "${X[@]}" </dev/null | tr -d '\r'
r=${PIPESTATUS[0]}; [ $r = 124 ] && echo "=== QUÁ GIỜ $T s"; exit 0
