mkdir -p ~/ht-7-x5 && cp /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5/*.c ~/ht-7-x5/ && cd ~/ht-7-x5 || exit 1
for f in ket dem scale mep; do gcc -O1 -Wall $f.c -o $f || echo FAIL $f; done
./dem; ./scale; ./mep
unshare -Urn sh -c 'ip link set lo up; ./ket; strace -f -e trace=epoll_ctl,epoll_wait,read ./ket 2>&1 | grep -E "epoll|read\(4" | head'
