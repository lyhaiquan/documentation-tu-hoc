#!/bin/bash
# mod.sh [-k thuong|kasan] THƯ_MỤC : dựng module ngoài cây cho kernel của máy ảo
. "$(dirname "$0")/moi.sh"; K=thuong; [ "$1" = -k ] && { K=$2; shift 2; }
make -C $HT/dung-$K M="$(cd "$1" && pwd)" "$HC" "$HL" modules
