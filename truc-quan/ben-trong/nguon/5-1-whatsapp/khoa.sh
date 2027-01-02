cd "$(dirname "$0")"; o=$(mktemp); gcc -O2 -pthread luong.c -o $o && $o khoa; rm -f $o
