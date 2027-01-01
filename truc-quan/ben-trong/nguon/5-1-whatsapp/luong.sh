cd "$(dirname "$0")"; o=$(mktemp); gcc -O2 -pthread luong.c -o $o && $o; rm -f $o
