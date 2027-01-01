. "$(dirname "$0")/moi.sh"; qemu-system-x86_64 --version | head -1; ldd $G/usr/bin/qemu-system-x86_64 | grep "not found"; ldd $G/usr/bin/pahole | grep "not found"
ls $G/usr/share/seabios $G/usr/share/qemu | grep -E "bios-256k|linuxboot_dma|kvmvapic"
tail -1 $HT/dung-*/nhat-ky.txt; cat /tmp/x 2>/dev/null; grep -E "^CONFIG_(DEBUG_INFO_BTF|KASAN|KPROBE_EVENTS|CFS_BANDWIDTH|MEMCG|FUNCTION_GRAPH_TRACER|MODULE_UNLOAD|PROVE_LOCKING|BLK_DEV_THROTTLING)=" $HT/dung-*/.config | sed 's/.*dung-//' | tr '\n' ' '; free -m | sed -n 2p
