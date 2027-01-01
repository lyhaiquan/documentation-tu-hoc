[ -d "$HOME/ht-p8" ] && rm -rf -- "$HOME/ht-p8"; ls -d ~/ht-* 2>/dev/null || echo "sạch"; df -h ~ | tail -1 | awk '{print $3}'
