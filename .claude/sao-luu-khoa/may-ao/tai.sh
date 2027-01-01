set -e
mkdir -p ~/ht-p8/{deb,goc,nguon}; cd ~/ht-p8/deb
P="qemu-system-x86 busybox-static flex bison bc libelf-dev cpio pahole"
rm -f *.deb; mkdir -p ../apt/lists/partial ../apt/cache/archives/partial
A="-o Dir::State::lists=$HOME/ht-p8/apt/lists -o Dir::Cache=$HOME/ht-p8/apt/cache -o Debug::NoLocking=1"
apt-get $A update 2>&1 | grep -E "^(E|W|Err)" | head -5 || true
apt-get $A install --no-install-recommends --print-uris -y $P 2>/dev/null | grep "^'" | tr -d "'" > ds.txt
awk '{print $1, $2}' ds.txt | xargs -P 6 -n 2 sh -c 'curl -fsS -o "$1" "$0"'
# doi chieu ma bam voi danh sach cua apt (da ky)
awk '{split($4,a,":"); print tolower(a[1]), a[2], $2}' ds.txt | while read k h f; do
  case $k in sha256) c=$(sha256sum "$f");; sha512) c=$(sha512sum "$f");; sha1) c=$(sha1sum "$f");; *) c=$(md5sum "$f");; esac
  [ "${c%% *}" = "$h" ] || { echo "SAI MA BAM $f"; exit 1; }; done
echo "goi: $(ls *.deb | wc -l), ma bam khop"
for f in *.deb; do dpkg -x "$f" ../goc; done
cd ../nguon
curl -fsS -O https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.6.87.tar.xz
curl -fsS https://cdn.kernel.org/pub/linux/kernel/v6.x/sha256sums.asc | grep ' linux-6.6.87.tar.xz$' | sha256sum -c -
tar xf linux-6.6.87.tar.xz && rm linux-6.6.87.tar.xz
du -sh ~/ht-p8; ls ~/ht-p8/goc/usr/bin | tr '\n' ' '; gcc --version | head -1; dpkg -l | grep -cE "^ii +(libssl-dev|libelf-dev)"
