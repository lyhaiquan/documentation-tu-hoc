set -e
ulimit -c 0
D=~/ht-7-6; mkdir -p $D; cd $D
gcc -O1 -Wall /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-6/gui.c -o gui
[ -f f200 ] || head -c 209715200 /dev/urandom > f200
cat f200 >/dev/null; sync
for un in "" -u; do for pin in "" "-g 2 -r 4"; do echo "== ${un:-tcp} ${pin:-khong ghim}"
  for lan in 1 2 3; do for c in rw4k rw64k rw1m mmap sendfile splice; do ./gui $c f200 -n 5 $un $pin; done; done; done; done
echo "== tcp MSG_TRUNC ghim"; for lan in 1 2 3; do for c in rw64k sendfile splice; do ./gui $c f200 -n 5 -t -g 2 -r 4; done; done
