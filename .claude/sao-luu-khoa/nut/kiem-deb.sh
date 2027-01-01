set -e; L=$HOME/k8s-lab; cd $L/tai/deb
python3 - $L <<'P'
import sys,glob,hashlib,os,subprocess,urllib.parse
L=sys.argv[1]; want={}
for f in glob.glob(L+'/apt/lists/*Packages*'):
    r=subprocess.run(['/usr/lib/apt/apt-helper','cat-file',f],capture_output=True,text=True).stdout
    fn=None
    for d in r.split('\n'):
        if d.startswith('Filename: '): fn=os.path.basename(d[10:])
        elif d.startswith('SHA256: '): sh=d[8:]; want.setdefault(fn,set()).add(sh) if fn else None
        elif not d: fn=None
ok=0
for d in open('ds.txt'):
    u,f=d.split()[:2]; b=os.path.basename(urllib.parse.unquote(u)); h=hashlib.sha256(open(f,'rb').read()).hexdigest()
    if h not in want.get(b,()): sys.exit('SAI/THIEU MA BAM '+f)
    ok+=1
print('sha256 khop',ok,'goi')
P
mkdir -p $L/goc; for f in *.deb; do dpkg -x "$f" $L/goc; done; rm *.deb
ls -la $L/goc/boot $L/goc/usr/lib/modules | cut -c42-; du -sh $L | cut -f1
KC=$(ls $L/goc/boot/config-*); grep -E "CONFIG_(VIRTIO_BLK|VIRTIO_PCI|EXT4_FS|OVERLAY_FS|BRIDGE|BRIDGE_NETFILTER|VETH|NF_TABLES|NFT_MASQ|NFT_NAT|NFT_FIB_INET|NFT_NUMGEN|SERIAL_8250_CONSOLE|TMPFS|DEVTMPFS|NET_9P|9P_FS|CGROUPS)=" $KC | tr '\n' ' '
for m in bridge br_netfilter nft_masq nft_nat nft_numgen nft_fib_inet nft_ct veth overlay; do find $L/goc -name "$m.ko*" | head -1 | sed "s#.*/kernel/##"; done
