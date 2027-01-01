export PATH=$HOME/k8s-lab/bin:$HOME/k8s-lab/usr/sbin:/usr/sbin:/usr/bin:/bin; cd $(dirname $0)
command -v nft >/dev/null || { N=$(find $HOME -maxdepth 6 -name nft -type f 2>/dev/null | head -1); export PATH=$(dirname $N):$PATH; export LD_LIBRARY_PATH=$(dirname $(find $HOME -maxdepth 8 -name 'libnftables.so*' 2>/dev/null | head -1)); }
unshare -Urnm bash kb3-trong.sh
