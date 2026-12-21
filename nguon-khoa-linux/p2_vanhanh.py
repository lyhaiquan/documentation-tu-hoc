# -*- coding: utf-8 -*-
# Phần 2: Vận hành hệ thống — How Linux Works 3rd Ed (HLW, Brian Ward 2021). Trang = trang PDF.
# HLW ch.2 (lệnh cơ bản) đã thay bằng Phần 1; ch.13–15 (môi trường người dùng, desktop, công cụ phát triển) để tra.
SYSTEMD_EXEC = ('systemd.exec: tuỳ chọn cô lập và giới hạn cho unit', 'https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html')
TIMERS = ('ArchWiki: systemd/Timers', 'https://wiki.archlinux.org/title/Systemd/Timers')
NFT = ('nftables quick reference', 'https://wiki.nftables.org/wiki-nftables/index.php/Quick_reference-nftables_in_10_minutes')
CLOUDIMG = ('Ubuntu cloud images', 'https://cloud-images.ubuntu.com/')

PART = dict(
    so=2, ten='Vận hành hệ thống', sach=['HLW'],
    gioi_thieu='Phần 1 dạy dùng một máy Linux; Phần 2 dạy hiểu và dựng chính cái máy đó, đi theo đúng thứ tự máy khởi động lên: phần cứng và thiết bị → đĩa và hệ thống file → kernel khởi động → systemd dựng không gian người dùng → cấu hình hệ thống (log, người dùng, thời gian, tác vụ định kỳ) → tiến trình và tài nguyên (cgroup) → mạng từ địa chỉ tới tường lửa → dịch vụ mạng và SSH → chia sẻ file → tự động hoá và build từ mã nguồn → máy ảo và container. Cấu trúc tương ứng với RH124/RH134 của Red Hat (quản trị hệ thống I và II), nhưng thay vì bài lab rời rạc, cả phần là một máy chủ được dựng dần.',
    dau_vao='Xong Phần 1. Máy thật chạy Linux có KVM (`ls /dev/kvm`, `egrep -c "vmx|svm" /proc/cpuinfo` > 0) và ~8 GB RAM. Cài `qemu-kvm libvirt-daemon-system virtinst cloud-image-utils`. Một dịch vụ HTTP nhỏ để chạy trên máy chủ: dùng bất kỳ chương trình nào bạn có (Go, Python…); nếu chưa có, viết `notes` — GET/POST `/notes` lưu file JSON trong `/srv/data` — bằng ngôn ngữ bạn quen (gợi ý Go, vì Phần 5 sẽ đo nó).',
    du_an=dict(
        ten='homelab — máy chủ srv1 dựng lại được bằng một lệnh',
        mo_ta='Repo `homelab` gồm `NHATKY.md` (mọi lệnh đã chạy và lý do), `dung-may.sh` (tạo máy ảo phía host và cấu hình phía máy, lớn dần qua các bài) và `kiem-tra.sh` (kiểm từng điều kiện). Máy ảo srv1 có đĩa dữ liệu trên LVM, dịch vụ `notes` chạy dưới systemd với giới hạn cgroup, log bền, sao lưu theo timer sang máy thứ hai `cli`, mạng riêng có NAT và tường lửa, SSH đã cứng hoá, chia sẻ NFS, và bản container chạy bằng Podman Quadlet.',
        dat=['Xoá hẳn srv1 (`virsh undefine --remove-all-storage`) rồi chạy `dung-may.sh`: không cần làm gì bằng tay, và `kiem-tra.sh` đạt mọi mục.',
             '`dung-may.sh` chạy lần thứ hai trên máy đã dựng không thay đổi gì (idempotent) và sạch shellcheck.',
             'NHATKY.md đủ để một người khác hiểu vì sao từng cấu hình tồn tại.']),
)

LESSONS = [
 dict(id='2.1', gio='4', t='Toàn cảnh hệ Linux; thiết bị, sysfs, udev — khởi động dự án srv1',
  noi='Phần 1 kết thúc ở vai trò người dùng máy. Bây giờ đi xuống dưới: một hệ Linux có những tầng nào, và tầng thấp nhất người dùng chạm tới được — thiết bị — được kernel trình bày ra sao.',
  mt=['Mô tả ba tầng phần cứng, kernel, không gian người dùng và bốn việc chính của kernel.', 'Lần từ một file thiết bị trong /dev tới đường dẫn của nó trong /sys và quy tắc udev đã tạo ra nó.', 'Dựng máy ảo srv1 từ cloud image bằng virt-install và cloud-init.'],
  doc=[('HLW', 'Ch.1: The Big Picture', 25, 34), ('HLW', 'Ch.3: Devices', 71, 92)],
  kt=[('Các tầng của hệ thống', [
        ('Một hệ Linux có ba tầng: phần cứng, kernel (chạy ở chế độ kernel, toàn quyền), và tiến trình người dùng (chế độ người dùng, bị giới hạn).', 'HLW 26'),
        ('Bộ nhớ chính là nơi mọi trạng thái của hệ thống nằm; CPU chỉ là bộ thao tác trên bộ nhớ.', 'HLW 28'),
        ('Kernel lo bốn việc: quản lý tiến trình (chuyển ngữ cảnh), bộ nhớ (bộ nhớ ảo, MMU), trình điều khiển thiết bị, và system call cùng hỗ trợ.', 'HLW 28'),
        ('Không gian người dùng cũng có các tầng: dịch vụ cơ bản, dịch vụ tiện ích, ứng dụng; người dùng là thực thể có quyền, root vượt mọi giới hạn trong không gian người dùng.', 'HLW 32; HLW 33')]),
      ('File thiết bị', [
        ('Thiết bị hiện ra dưới /dev: thiết bị khối (b), thiết bị ký tự (c), ống (p), socket (s); số major/minor nhận diện trình điều khiển.', 'HLW 72'),
        ('/sys/devices trình bày cấu trúc thật của phần cứng; mỗi thiết bị có một đường dẫn sysfs; `udevadm info` cho biết đường dẫn đó.', 'HLW 73'),
        ('`dd` chép theo khối giữa thiết bị và file.', 'HLW 74')]),
      ('Đặt tên và udev', [
        ('Tên thiết bị: /dev/sd* (SCSI/SATA/USB), /dev/nvme*, /dev/vd* (virtio), /dev/sr*, /dev/tty*, /dev/null...', 'HLW 75'),
        ('Kernel tạo file thiết bị qua devtmpfs; udevd nhận sự kiện từ kernel, chạy quy tắc trong /lib/udev/rules.d và /etc/udev/rules.d để đặt quyền, tên, liên kết bền như /dev/disk/by-uuid.', 'HLW 80; HLW 81; HLW 82'),
        ('`udevadm monitor` xem sự kiện trực tiếp khi cắm/gỡ thiết bị.', 'HLW 84'),
        ('Hệ con SCSI của kernel: SATA và USB đều đi qua lớp SCSI nên mang tên sd*.', 'HLW 86')])],
  hd=['`uname -a`, `cat /proc/meminfo | head -3`, `ps -eo pid,comm | head` để thấy kernel và không gian người dùng.', '`ls -l /dev/sda /dev/null /dev/tty0` (hoặc vda) và đọc chữ cái đầu của quyền.', '`udevadm info --query=all --name=/dev/sda | head -30`.', '`ls -l /dev/disk/by-uuid /dev/disk/by-id`.', '`udevadm monitor --udev --property` và cắm một USB.'],
  lab=dict(ten='Khởi động repo homelab và dựng srv1',
           buoc=['Tạo repo `homelab` với NHATKY.md, dung-may.sh, kiem-tra.sh (để trống, có shebang và `set -euo pipefail`).', 'Tải Ubuntu Server 24.04 cloud image (.img). Viết `user-data` (người dùng của bạn, khoá SSH công khai, `package_update: true`) và tạo `seed.iso` bằng `cloud-localds`.', 'Tạo đĩa từ ảnh gốc: `qemu-img create -f qcow2 -F qcow2 -b <ảnh> srv1.qcow2 20G`.', 'Viết hàm `tao_may` trong dung-may.sh: `virt-install --name srv1 --memory 2048 --vcpus 2 --import --disk srv1.qcow2 --disk seed.iso,device=cdrom --disk size=5 --disk size=5 --disk size=5 --os-variant ubuntu24.04 --network network=default --graphics none --noautoconsole`.', 'SSH vào srv1. Chạy `lsblk`, `ls -l /dev/vd*`, `udevadm info --name=/dev/vdb`; ghi đường dẫn sysfs của vdb vào NHATKY.', 'Từ host: `virsh attach-disk srv1 <file> vdf --persistent` trong lúc srv1 chạy `udevadm monitor`; ghi lại các sự kiện.']),
  dat=['`ssh srv1 lsblk` hiện 1 đĩa hệ thống và 3 đĩa trống 5 GB.', 'NHATKY.md giải thích được vì sao trong fstab không nên dùng tên /dev/vdb (tên phụ thuộc thứ tự phát hiện; dùng UUID hoặc LABEL).'],
  hoi=[('Vì sao chương trình người dùng không thể đọc thẳng bộ nhớ của tiến trình khác?', 'Mỗi tiến trình có không gian địa chỉ ảo riêng do kernel và MMU quản lý; truy cập ra ngoài sinh lỗi trang và bị kernel chặn.'),
       ('/dev và /sys khác nhau thế nào?', '/dev chứa file thiết bị để chương trình đọc/ghi; /sys là cây thuộc tính và cấu trúc thiết bị mà kernel trình bày, dùng để xem và cấu hình.'),
       ('Ai tạo symlink /dev/disk/by-uuid/...?', 'udevd, theo quy tắc udev, sau khi đọc UUID của hệ thống file trên thiết bị.')],
  tk=[CLOUDIMG],
  sau='Đã thấy đĩa trong /dev; bài sau biến các đĩa trống đó thành chỗ chứa dữ liệu thật: phân vùng, hệ thống file, mount và fstab.'),

 dict(id='2.2', gio='3', t='Đĩa: phân vùng, hệ thống file, mount và fstab',
  noi='Bài 2.1 cho srv1 ba đĩa trống. Mọi dữ liệu của dịch vụ cuối cùng sẽ nằm trên một hệ thống file được mount từ một phân vùng; bài này dựng chuỗi đó và làm nó bền qua khởi động.',
  mt=['Đọc và tạo bảng phân vùng MBR/GPT bằng parted/fdisk.', 'Tạo, mount, remount hệ thống file; giải thích bộ đệm và tuỳ chọn mount.', 'Viết dòng fstab đúng (UUID, nofail) và kiểm, sửa hệ thống file.'],
  doc=[('HLW', 'Ch.4.1–4.2: Partitioning Disk Devices; Filesystems', 93, 119)],
  kt=[('Phân vùng', [
        ('Đĩa → bảng phân vùng → phân vùng → hệ thống file; đọc bằng `parted -l` hoặc `fdisk -l`.', 'HLW 96'),
        ('Hai loại bảng: MBR (cũ, giới hạn 2 TiB và 4 phân vùng chính) và GPT (hiện đại).', 'HLW 96'),
        ('Sửa bảng phân vùng: fdisk chỉ ghi khi thoát, parted ghi ngay; sau đó kernel phải đọc lại bảng.', 'HLW 99; HLW 100'),
        ('Hình học đĩa và căn lề; SSD đọc theo trang nên phân vùng phải căn lề đúng (bắt đầu ở 1 MiB).', 'HLW 102; HLW 104')]),
      ('Hệ thống file', [
        ('Các loại: ext4, xfs, btrfs, vfat, tmpfs...; tạo bằng `mkfs.<loại>`.', 'HLW 105; HLW 106'),
        ('`mount -t loại thiết_bị điểm_mount`; nên mount theo UUID (`blkid`) vì tên thiết bị có thể đổi.', 'HLW 107; HLW 109'),
        ('Kernel đệm ghi trong bộ nhớ; `sync` và umount đẩy xuống đĩa.', 'HLW 110'),
        ('Tuỳ chọn mount (ro, noexec, nosuid, noatime...), remount, /etc/fstab và các lựa chọn khác (thư mục /etc/fstab.d, unit .mount của systemd).', 'HLW 110; HLW 111; HLW 112; HLW 113'),
        ('`df` xem dung lượng, `du` xem thư mục; `fsck` kiểm và sửa; hệ thống file đặc biệt: proc, sysfs, tmpfs, squashfs, overlay.', 'HLW 113; HLW 115; HLW 117')])],
  hd=['`sudo parted -l`, `lsblk -f`, `blkid`.', '`sudo parted /dev/vdb print` (chưa có bảng).', '`findmnt -t ext4,tmpfs`; `cat /proc/mounts | head`.', '`mount | grep " / "` và đọc tuỳ chọn của root.', '`df -hT; df -i`.'],
  lab=dict(ten='Đĩa dữ liệu /srv/data cho srv1',
           buoc=['Trên /dev/vdb: `parted -s /dev/vdb mklabel gpt mkpart data ext4 1MiB 100%`, `mkfs.ext4 -L data /dev/vdb1`.', 'Tạo /srv/data, thêm dòng fstab theo UUID với tuỳ chọn `defaults,nofail`, `findmnt --verify`, `mount -a`.', 'Khởi động lại và xác nhận đã mount.', 'Đưa các bước vào dung-may.sh (phía máy) sao cho chạy lần hai không làm gì: kiểm `blkid /dev/vdb1` trước khi mkfs.', 'kiem-tra.sh: `findmnt /srv/data` phải thành công.']),
  dat=['Khởi động lại srv1 hai lần, /srv/data luôn được mount.', 'Chạy dung-may.sh lần hai không định dạng lại đĩa (dữ liệu thử vẫn còn).'],
  hoi=[('Nếu đĩa phụ hỏng và dòng fstab của nó không có nofail thì sao?', 'systemd chờ thiết bị hết thời gian rồi đưa máy vào emergency mode, máy không khởi động bình thường.'),
       ('Vì sao mkfs trong script phải được bảo vệ bằng kiểm tra?', 'Chạy lại script sẽ xoá sạch dữ liệu nếu định dạng lại một phân vùng đã có hệ thống file.')],
  sau='Đĩa đơn giản thì cứng nhắc: muốn nới dung lượng phải dừng và chép lại. Bài sau học LVM để nới khi đang chạy, swap, và nhìn vào bên trong một hệ thống file.'),

 dict(id='2.3', gio='3–4', t='Swap, LVM và bên trong một hệ thống file',
  noi='Bài 2.2 gắn /srv/data trên một phân vùng cố định. Khi dịch vụ lớn lên, cần LVM để gộp nhiều đĩa và nới khi đang chạy; đồng thời cần hiểu inode để giải thích những lỗi kiểu “còn chỗ mà báo đầy”.',
  mt=['Tạo swap bằng phân vùng hoặc file và quyết định dung lượng swap.', 'Dựng PV, VG, LV và nới một LV đang mount.', 'Giải thích inode, số liên kết, cấp phát khối, và vì sao có thể hết inode trước khi hết chỗ.'],
  doc=[('HLW', 'Ch.4.3–4.6: Swap Space; Logical Volume Manager; Inside a Traditional Filesystem', 118, 140)],
  kt=[('Swap', [
        ('Swap mở rộng bộ nhớ bằng đĩa; tạo bằng mkswap/swapon trên phân vùng hoặc file.', 'HLW 118; HLW 119'),
        ('Lượng swap cần phụ thuộc mục đích; máy chủ thường dùng ít, swap chủ yếu để kernel đẩy trang ít dùng ra.', 'HLW 119')]),
      ('LVM', [
        ('LVM thêm một tầng giữa đĩa và hệ thống file: physical volume (PV) → volume group (VG) → logical volume (LV).', 'HLW 120'),
        ('Lệnh: pvcreate/pvs, vgcreate/vgextend/vgs, lvcreate/lvextend/lvs; `lvextend -r` nới cả hệ thống file.', 'HLW 121'),
        ('Bên dưới, LVM dùng device mapper của kernel: mỗi LV là một ánh xạ khối /dev/dm-N.', 'HLW 131')]),
      ('Bên trong hệ thống file', [
        ('Hệ thống file truyền thống gồm khối dữ liệu và inode; thư mục chỉ là bảng tên → số inode.', 'HLW 135'),
        ('Inode giữ siêu dữ liệu (quyền, chủ, kích thước, con trỏ khối); số liên kết đếm số tên trỏ tới nó.', 'HLW 137'),
        ('Cấp phát khối dùng bitmap; số inode cố định lúc mkfs nên có thể hết inode trong khi còn khối.', 'HLW 138'),
        ('Công cụ không gian người dùng thấy hệ thống file qua system call, không thấy inode trực tiếp.', 'HLW 139')])],
  hd=['`swapon --show; free -h`.', '`sudo pvs; sudo vgs; sudo lvs` (cloud image có thể chưa dùng LVM).', '`ls -i /etc/hostname; stat /etc/hostname`.', '`touch a; ln a b; stat -c %h a`.', '`sudo dmsetup ls` sau khi tạo LV.'],
  lab=dict(ten='Chuyển /srv/data sang LVM, nới khi đang ghi, và thử hết inode',
           buoc=['`pvcreate /dev/vdc /dev/vdd`, `vgcreate vg0 /dev/vdc /dev/vdd`, `lvcreate -L 3G -n data vg0`, `mkfs.ext4 /dev/vg0/data`.', 'Dừng dịch vụ (nếu có), rsync dữ liệu từ /srv/data cũ sang LV mới, đổi fstab sang UUID mới; giữ /dev/vdb1 làm vùng thử.', 'Chạy vòng lặp ghi file vào /srv/data trong một tmux; cùng lúc `vgextend vg0 /dev/vde` và `lvextend -r -L +3G vg0/data`. Vòng lặp không được lỗi.', 'Tạo swapfile 1 GB (`fallocate`, `chmod 600`, `mkswap`, fstab).', 'Thử hết inode: LV 100 MB, `mkfs.ext4 -N 1000`, sinh 2.000 file rỗng, ghi `df -h` và `df -i` vào NHATKY.', 'Cập nhật dung-may.sh và kiem-tra.sh (`lvs vg0/data`, swap đang bật).']),
  dat=['`df -h /srv/data` ~6 GB, vòng lặp ghi không gián đoạn.', 'NHATKY giải thích được lỗi “No space left on device” khi `df -h` vẫn còn chỗ.'],
  hoi=[('`rm` một file log lớn mà df không giảm. Vì sao và tìm thế nào?', 'Một tiến trình vẫn mở file nên inode chưa được giải phóng; tìm bằng `lsof +L1` rồi khởi động lại tiến trình đó.'),
       ('Thu nhỏ LV ext4 có làm được khi đang mount không?', 'Không: ext4 chỉ thu nhỏ được khi umount (và phải thu hệ thống file trước LV); xfs không thu nhỏ được.')],
  sau='Dữ liệu đã có chỗ an toàn. Giờ quay về thời điểm bật máy: làm sao kernel tìm được đĩa gốc và chạy lên — và cứu máy khi bước đó hỏng.'),

 dict(id='2.4', gio='3', t='Kernel khởi động thế nào: GRUB, tham số kernel, initramfs — cứu máy không lên',
  noi='Bài 2.2 đã cảnh báo: một dòng fstab sai có thể làm máy không lên. Để sửa được, phải hiểu những gì xảy ra trước khi có shell: firmware, bootloader, kernel và tham số của nó.',
  mt=['Kể trình tự từ firmware (BIOS/UEFI) tới lúc kernel chạy init.', 'Đọc thông báo khởi động; sửa tham số kernel tạm thời và vĩnh viễn.', 'Dùng GRUB và chế độ khẩn cấp để cứu một máy không khởi động.'],
  doc=[('HLW', 'Ch.5: How the Linux Kernel Boots', 141, 160)],
  kt=[('Trình tự khởi động', [
        ('Firmware nạp bootloader; bootloader nạp kernel và initramfs vào bộ nhớ, truyền tham số; kernel khởi tạo rồi chạy init.', 'HLW 141'),
        ('Xem thông báo khởi động bằng `journalctl -k` hoặc `dmesg`.', 'HLW 142'),
        ('Kernel khởi tạo theo thứ tự: CPU, bộ nhớ, bus và thiết bị, hệ thống file gốc, rồi không gian người dùng.', 'HLW 143')]),
      ('Tham số kernel', [
        ('Tham số trong /proc/cmdline: `root=`, `ro`, `quiet`, `splash`, `init=`, `systemd.unit=`...; tham số kernel không hiểu được chuyển cho init.', 'HLW 144')]),
      ('Bootloader và GRUB', [
        ('Bootloader phải đọc được hệ thống file và tìm kernel; GRUB là phổ biến nhất.', 'HLW 145; HLW 147'),
        ('Menu GRUB: `e` để sửa mục, dòng `linux` chứa tham số; dòng lệnh GRUB (`c`) để khám phá thiết bị.', 'HLW 149; HLW 151'),
        ('Cấu hình sinh từ /etc/default/grub và /etc/grub.d bằng update-grub/grub-mkconfig; không sửa grub.cfg trực tiếp.', 'HLW 154'),
        ('UEFI Secure Boot, chainload hệ điều hành khác, chi tiết MBR/UEFI boot.', 'HLW 155; HLW 156; HLW 157')])],
  hd=['`cat /proc/cmdline`.', '`journalctl -k -b | head -60`, đánh dấu dòng nhận diện đĩa và dòng mount root.', '`systemd-analyze` (thời gian firmware, loader, kernel, userspace).', '`ls /boot; lsinitramfs /boot/initrd.img-$(uname -r) | head`.', '`grep -v "^#" /etc/default/grub`.'],
  lab=dict(ten='Phá rồi cứu srv1',
           buoc=['Sửa /etc/default/grub: bỏ `quiet`, thêm `systemd.show_status=1`, `GRUB_TIMEOUT=5`, `GRUB_TIMEOUT_STYLE=menu`; `update-grub`; khởi động lại qua `virsh console srv1` và xem thông báo.', 'Cố ý ghi sai UUID của /srv/data trong fstab và bỏ `nofail`; khởi động lại, quan sát emergency mode.', 'Đăng nhập emergency shell, `systemctl --failed`, `journalctl -xb`, sửa fstab (`mount -o remount,rw /`), khởi động lại.', 'Lần hai: tại menu GRUB nhấn `e`, thêm `systemd.unit=rescue.target` vào dòng linux để vào chế độ cứu.', 'Ghi cả hai cách cứu vào NHATKY. kiem-tra.sh: `systemctl --failed` không có unit nào.']),
  dat=['Cứu được máy bằng cả hai cách mà không cần dựng lại.', 'Giải thích được dòng nào trong journal cho thấy mount thất bại.'],
  hoi=[('Initramfs để làm gì, khi nào không cần?', 'Chứa driver và công cụ để kernel mount được root (vd driver đĩa là module, root trên LVM/mã hoá); nếu mọi driver cần thiết dựng sẵn trong kernel thì có thể không cần.'),
       ('Sửa tham số tại menu GRUB có còn sau khởi động lại không?', 'Không, chỉ cho lần khởi động đó; muốn vĩnh viễn sửa /etc/default/grub rồi update-grub.')],
  sau='Kernel đã chạy init. Bài sau là phần lớn nhất của khởi động: systemd dựng toàn bộ không gian người dùng thế nào, và cách bạn đưa dịch vụ của mình vào đó.'),

 dict(id='2.5', gio='4', t='Không gian người dùng khởi động: systemd, unit, phụ thuộc — đưa dịch vụ lên',
  noi='Bài 2.4 dừng ở chỗ kernel chạy PID 1. PID 1 là systemd: nó quản lý mọi dịch vụ, mount, timer và cả cgroup. Viết đúng một unit là cách chuẩn để chạy dịch vụ của bạn.',
  mt=['Giải thích unit, loại unit, target và đồ thị phụ thuộc của systemd.', 'Viết unit service với phụ thuộc, khởi động lại và cô lập đúng.', 'Phân tích khởi động bằng systemd-analyze; biết SysV init, tắt máy, initramfs, chế độ cứu.'],
  doc=[('HLW', 'Ch.6: How User Space Starts', 161, 190)],
  kt=[('init và systemd', [
        ('init là tiến trình đầu tiên trong không gian người dùng; hầu hết bản phân phối dùng systemd.', 'HLW 162; HLW 163'),
        ('systemd quản lý unit theo loại: service, target, socket, mount, timer, path, slice...', 'HLW 164'),
        ('Khởi động là đi qua đồ thị phụ thuộc tới một target mặc định (multi-user.target, graphical.target).', 'HLW 164')]),
      ('Cấu hình và vận hành', [
        ('Unit hệ thống trong /lib/systemd/system, của bạn trong /etc/systemd/system (ưu tiên hơn); drop-in `*.d/override.conf` để sửa một phần.', 'HLW 165'),
        ('`systemctl status/start/stop/enable/daemon-reload`, `systemctl list-units`, job.', 'HLW 168'),
        ('systemd theo dõi tiến trình qua cgroup, nên biết chính xác tiến trình nào thuộc dịch vụ nào.', 'HLW 169')]),
      ('Phụ thuộc', [
        ('Requires (cứng), Wants (mềm), Requisite, Conflicts; thứ tự là chuyện riêng: Before/After.', 'HLW 172'),
        ('Kích hoạt theo nhu cầu: socket activation, khởi động song song.', 'HLW 175'),
        ('Thành phần phụ: journald, udevd, logind, networkd, resolved, timesyncd...', 'HLW 180')]),
      ('SysV, tắt máy, initramfs, cứu hộ', [
        ('Runlevel và link farm /etc/rc*.d của SysV init; systemd vẫn tương thích.', 'HLW 180; HLW 181; HLW 183'),
        ('Tắt máy: systemctl poweroff/reboot, kernel đồng bộ đĩa và gỡ mount.', 'HLW 186'),
        ('initramfs mount root tạm thời rồi chuyển sang root thật; emergency/rescue target khi khởi động hỏng.', 'HLW 187; HLW 188')])],
  hd=['`ps -p 1 -o comm`; `systemctl get-default`.', '`systemctl list-dependencies multi-user.target | head -30`.', '`systemctl cat ssh.service`; `systemctl show ssh -p Requires,Wants,After`.', '`systemd-analyze blame | head`; `systemd-analyze critical-chain`.', '`systemd-cgls | head -40`.'],
  lab=dict(ten='Dịch vụ notes dưới systemd',
           buoc=['Build/cài dịch vụ vào /opt/notes; tạo người dùng hệ thống `useradd --system --no-create-home --shell /usr/sbin/nologin notes`; chown /srv/data.', 'Viết /etc/systemd/system/notes.service: `User=notes`, `RequiresMountsFor=/srv/data`, `After=network-online.target`, `Wants=network-online.target`, `Restart=on-failure`, `RestartSec=2`.', '`systemctl daemon-reload && systemctl enable --now notes`; `kill -9` tiến trình chính, xem nó lên lại; xem `systemctl status`.', 'Chạy `systemd-analyze security notes.service`, ghi điểm. Thêm `NoNewPrivileges=yes`, `ProtectSystem=strict`, `ReadWritePaths=/srv/data`, `ProtectHome=yes`, `PrivateTmp=yes`, `PrivateDevices=yes`; ghi điểm mới.', 'Đưa unit vào repo; dung-may.sh cài nó; kiem-tra.sh `curl -fsS localhost:8080/notes`.']),
  dat=['Dịch vụ tự lên sau khởi động lại và sau kill -9.', 'Điểm `systemd-analyze security` giảm ít nhất 3 bậc (vd từ UNSAFE xuống MEDIUM).'],
  hoi=[('Chỉ có Requires=b mà không After=b thì có vấn đề gì?', 'Hai unit có thể khởi động song song: a có thể chạy trước khi b sẵn sàng; Requires chỉ nói về việc kéo theo và cùng dừng, không nói thứ tự.'),
       ('Vì sao nên sửa unit của gói bằng drop-in thay vì sửa file trong /lib?', 'File trong /lib bị gói ghi đè khi cập nhật; drop-in trong /etc tồn tại và chỉ đè phần cần đổi.')],
  tk=[SYSTEMD_EXEC],
  sau='Dịch vụ đã chạy. Một máy chủ chạy lâu còn cần những việc “nhà”: log giữ được, đồng hồ đúng, sao lưu định kỳ, người dùng có quyền đúng. Đó là bài sau.'),

 dict(id='2.6', gio='4', t='Cấu hình hệ thống: log, /etc, người dùng, thời gian, cron và timer, PAM',
  noi='Dịch vụ đã lên ở 2.5; bài này lo phần vận hành dài hạn quanh nó: đọc log, quản lý người dùng và nhóm, đồng hồ, tác vụ định kỳ, và cơ chế xác thực PAM.',
  mt=['Truy vấn journald và làm log bền; hiểu syslog.', 'Quản lý người dùng, nhóm và sudo an toàn.', 'Đặt thời gian và NTP; lập lịch bằng cron, at và timer; hiểu cấu hình PAM.'],
  doc=[('HLW', 'Ch.7: System Configuration: Logging, System Time, Batch Jobs, and Users', 191, 222)],
  kt=[('Log', [
        ('Hai hệ: journald (nhị phân, có trường) và syslog (văn bản, rsyslogd); `journalctl -u`, `-p`, `--since`, `-f`, `-o json`.', 'HLW 192'),
        ('Journal bền khi có /var/log/journal; giới hạn kích thước trong journald.conf.', 'HLW 192')]),
      ('/etc và người dùng', [
        ('/etc chứa cấu hình hệ thống; cấu hình hiện đại thường chia thư mục *.d.', 'HLW 200'),
        ('/etc/passwd (tài khoản), /etc/shadow (mật khẩu băm, chỉ root đọc), /etc/group; người dùng đặc biệt (root, daemon, nobody).', 'HLW 201; HLW 202; HLW 203'),
        ('Thao tác bằng useradd/usermod/passwd/vipw; nhóm bằng groupadd, gpasswd.', 'HLW 203; HLW 204')]),
      ('Thời gian', [
        ('Kernel giữ đồng hồ hệ thống, RTC phần cứng thường đặt theo UTC; múi giờ trong /etc/localtime.', 'HLW 205; HLW 206'),
        ('Đồng bộ mạng bằng NTP (chronyd, systemd-timesyncd).', 'HLW 206')]),
      ('Tác vụ định kỳ và một lần', [
        ('cron: crontab người dùng và /etc/crontab, /etc/cron.d.', 'HLW 207; HLW 209'),
        ('Timer unit: OnCalendar, Persistent; chạy cả dưới người dùng thường.', 'HLW 209; HLW 212'),
        ('`at` cho tác vụ một lần.', 'HLW 211')]),
      ('Truy cập người dùng và PAM', [
        ('UID thực, UID hiệu lực, UID lưu; setuid; xác thực khác với phân quyền.', 'HLW 213'),
        ('PAM: chuỗi module (auth, account, password, session) trong /etc/pam.d với control flag required/requisite/sufficient.', 'HLW 216; HLW 217; HLW 220; HLW 221')])],
  hd=['`journalctl -b -p warning`; `journalctl -u ssh --since today -o short-iso`.', '`getent passwd notes`; `sudo grep notes /etc/shadow`.', '`timedatectl; chronyc tracking` (hoặc `timedatectl timesync-status`).', '`systemctl list-timers`.', '`cat /etc/pam.d/sshd`, đối chiếu với HLW tr.217.'],
  lab=dict(ten='Log bền, sao lưu theo timer, người dùng deploy',
           buoc=['Bật journal bền: `mkdir -p /var/log/journal`, drop-in `/etc/systemd/journald.conf.d/size.conf` với `SystemMaxUse=200M`; khởi động lại journald, kiểm sau reboot còn log của lần trước (`journalctl -b -1`).', 'Cho dịch vụ ghi log dạng JSON (mỗi yêu cầu một dòng có method, path, status, thời gian) và lọc `journalctl -u notes -o cat | jq \'select(.status>=400)\'`.', 'Viết backup-notes.service (Type=oneshot) + backup-notes.timer (`OnCalendar=*-*-* 02:00`, `Persistent=true`): nén /srv/data vào /var/backups/notes-$(date +%F).tar.zst, giữ 7 bản mới nhất.', 'Tạo người dùng deploy chỉ được chạy `systemctl restart notes` bằng sudo (file /etc/sudoers.d/deploy, kiểm `visudo -c`).', 'Chạy thử timer ngay: `systemctl start backup-notes.service`. Đưa hết vào dung-may.sh.']),
  dat=['`systemctl list-timers` có backup-notes; một bản sao lưu đã tồn tại.', '`sudo -u deploy sudo systemctl restart notes` chạy được, `sudo -u deploy sudo ls /root` bị từ chối.'],
  hoi=[('Máy tắt lúc 02:00, bật lúc 08:00: cron và timer Persistent=true khác nhau thế nào?', 'cron bỏ lỡ lần chạy đó; timer có Persistent chạy bù ngay khi máy lên.'),
       ('Vì sao nên sửa sudoers bằng visudo hoặc kiểm bằng `visudo -c`?', 'Một lỗi cú pháp trong sudoers làm sudo ngừng hoạt động hoàn toàn, có thể tự khoá mình ngoài quyền root.')],
  tk=[TIMERS],
  sau='Máy chủ đã tự chăm sóc được. Câu hỏi tiếp theo khi vận hành: dịch vụ đang làm gì, tốn bao nhiêu tài nguyên, và làm sao giới hạn nó — tiến trình, công cụ giám sát và cgroup.'),

 dict(id='2.7', gio='4', t='Tiến trình và tài nguyên: lsof, strace, thread, giám sát, cgroup',
  noi='Phần 1 (bài 1.8) xem tiến trình từ bên ngoài bằng ps/top. Bài này nhìn vào bên trong: tiến trình đang mở gì, gọi system call nào, có bao nhiêu thread, tốn CPU/bộ nhớ/I/O ra sao — và giới hạn nó bằng cgroup, nền tảng của container ở bài 2.13.',
  mt=['Dùng lsof, strace, ltrace và /proc để mô tả hành vi tiến trình.', 'Đo CPU, tải, bộ nhớ, I/O bằng time, uptime, vmstat, iostat, pidstat.', 'Đặt và kiểm giới hạn cgroup v2 cho một dịch vụ.'],
  doc=[('HLW', 'Ch.8: A Closer Look at Processes and Resource Utilization', 223, 246)],
  kt=[('Theo dõi tiến trình', [
        ('lsof liệt kê file đang mở (gồm socket, thư viện, thư mục làm việc); đọc từng cột của nó.', 'HLW 224; HLW 225; HLW 226'),
        ('strace in mọi system call của tiến trình; ltrace in lời gọi thư viện.', 'HLW 226'),
        ('Thread chia sẻ bộ nhớ trong một tiến trình; `ps m`, `ps -L`, `top -H` để xem.', 'HLW 228; HLW 229')]),
      ('Đo tài nguyên', [
        ('CPU: thời gian người dùng và hệ thống (`time`), độ ưu tiên và nice.', 'HLW 230; HLW 231'),
        ('Load average là số tiến trình đang chạy hoặc sẵn sàng chạy (cộng chờ I/O trên Linux).', 'HLW 232'),
        ('Bộ nhớ: trang, lỗi trang nhỏ/lớn, /proc/meminfo; `vmstat` cho CPU và bộ nhớ theo thời gian.', 'HLW 234; HLW 236'),
        ('I/O: `iostat`, `iotop`; theo tiến trình: `pidstat`.', 'HLW 238; HLW 240')]),
      ('cgroup', [
        ('cgroup nhóm tiến trình để đo và giới hạn tài nguyên; Linux hiện đại dùng cgroup v2 (một cây duy nhất).', 'HLW 240; HLW 241'),
        ('Xem cgroup của tiến trình trong /proc/<pid>/cgroup và cây /sys/fs/cgroup.', 'HLW 243'),
        ('Tạo cgroup, chuyển tiến trình, đặt giới hạn qua file controller (memory.max, cpu.max, pids.max); xem dùng bao nhiêu qua memory.current, cpu.stat.', 'HLW 244; HLW 245')])],
  hd=['`sudo lsof -p $(pidof notes)`; `sudo lsof -i :8080`.', '`sudo strace -f -e trace=network -p $(pidof notes)` rồi gọi curl.', '`ps -L -p $(pidof notes) | wc -l`.', '`vmstat 1 5; iostat -x 1 3; pidstat -p $(pidof notes) 1 5` (gói sysstat).', '`cat /proc/$(pidof notes)/cgroup; ls /sys/fs/cgroup/system.slice/notes.service/`.'],
  lab=dict(ten='Đo và giới hạn notes',
           buoc=['Từ host chạy tải (`hey -n 5000 -c 50 http://<srv1>:8080/notes` hoặc `ab`); trong lúc đó `strace -c -f -p` 10 giây, ghi 5 system call nhiều nhất.', 'Thêm vào unit: `MemoryMax=150M`, `CPUQuota=50%`, `TasksMax=64`. `daemon-reload`, khởi động lại.', 'Trong lúc tải: `systemd-cgtop`, `cat .../cpu.stat .../memory.current`; xác nhận CPU không vượt 50%.', 'Thêm đường dẫn /hog cấp phát 300 MB rồi gọi nó; xem `journalctl -k | grep -i oom` và `systemctl status notes`.', 'Ghi số liệu trước/sau giới hạn vào NHATKY; đưa giới hạn vào unit trong repo.']),
  dat=['Bằng chứng OOM xảy ra trong cgroup của notes (dòng memory cgroup out of memory) và dịch vụ tự lên lại.', 'cpu.stat cho thấy nr_throttled > 0 khi tải nặng.'],
  hoi=[('Khi vượt MemoryMax, kernel giết tiến trình nào và vì sao tiến trình ngoài cgroup không bị ảnh hưởng?', 'OOM killer chỉ chọn nạn nhân trong cgroup vượt giới hạn; giới hạn được tính và áp riêng cho cgroup đó.'),
       ('Load average cao nhưng CPU idle cao có thể vì sao?', 'Nhiều tiến trình ở trạng thái D chờ I/O (Linux tính cả chúng vào load).')],
  sau='Máy chủ đã được quan sát và giới hạn. Bước tiếp theo là nối nó vào mạng một cách có chủ đích: địa chỉ, tuyến, giao diện, và ai giữ cấu hình đó.'),

 dict(id='2.8', gio='3–4', t='Mạng (1): tầng mạng, địa chỉ, tuyến, giao diện, trình quản lý cấu hình, DNS',
  noi='Từ đầu Phần 2, srv1 dùng mạng NAT mặc định của libvirt mà bạn chưa nghĩ tới. Bài này mở hộp đen đó: các tầng mạng, địa chỉ và subnet, bảng tuyến, giao diện, và cấu hình bền.',
  mt=['Giải thích gói tin, các tầng, IPv4/IPv6, subnet, CIDR, tuyến và gateway.', 'Cấu hình giao diện và tuyến thủ công và bền (netplan/networkd/NetworkManager).', 'Giải thích thứ tự phân giải tên và localhost.'],
  doc=[('HLW', 'Ch.9.1–9.16: Network Basics tới Localhost', 247, 271)],
  kt=[('Nền tảng', [
        ('Mạng truyền gói; ngăn xếp gồm tầng ứng dụng, vận chuyển, Internet, vật lý/liên kết.', 'HLW 248; HLW 249'),
        ('Địa chỉ IPv4, subnet, mặt nạ và CIDR.', 'HLW 250; HLW 252; HLW 253'),
        ('Kernel có bảng tuyến (`ip route`); gateway mặc định cho mọi đích không khớp tuyến khác.', 'HLW 254; HLW 255'),
        ('IPv6: địa chỉ, link-local, cấu hình tự động.', 'HLW 255')]),
      ('Công cụ và giao diện', [
        ('ping, traceroute, host/dig; tầng vật lý Ethernet và địa chỉ MAC.', 'HLW 258; HLW 259'),
        ('Giao diện mạng của kernel (`ip link`, `ip addr`); cấu hình thủ công và thêm/xoá tuyến.', 'HLW 260; HLW 261; HLW 262')]),
      ('Cấu hình bền', [
        ('Cấu hình khi khởi động và các trình quản lý: NetworkManager, systemd-networkd, netplan (Ubuntu).', 'HLW 263; HLW 264; HLW 265')]),
      ('Phân giải tên', [
        ('/etc/hosts, /etc/resolv.conf, nsswitch.conf; systemd-resolved làm bộ đệm; localhost là giao diện lo.', 'HLW 267; HLW 269; HLW 271')])],
  hd=['`ip -br link; ip -br addr; ip route; ip -6 route`.', '`ping -c2 8.8.8.8; tracepath 1.1.1.1; dig kernel.org`.', '`ls /etc/netplan; cat /etc/netplan/*.yaml; networkctl status`.', '`resolvectl status; cat /etc/resolv.conf; grep hosts /etc/nsswitch.conf`.', '`sudo ip addr add 192.0.2.10/24 dev lo` rồi xoá.'],
  lab=dict(ten='Mạng lab riêng và máy thứ hai cli',
           buoc=['Trên host: định nghĩa mạng libvirt `lab` không NAT (`<network><name>lab</name><bridge name="virbr9"/></network>` không có `<ip>`), `virsh net-start/autostart lab`.', 'Tái dùng `tao_may` (tham số hoá tên) để tạo máy `cli`, chỉ có NIC trên `lab`.', 'Gắn srv1 thêm một NIC vào `lab`. Trên srv1: /etc/netplan/60-lab.yaml đặt 10.10.0.1/24 tĩnh; `netplan try`.', 'Trên cli (qua `virsh console`): 10.10.0.2/24, tuyến mặc định qua 10.10.0.1, DNS 1.1.1.1.', 'Thêm `10.10.0.1 srv1` vào /etc/hosts của cli; `getent hosts srv1`; `ping srv1`.', 'Đưa cả hai phía vào dung-may.sh.']),
  dat=['cli ping được srv1 qua mạng lab; `ip route` trên cli có default via 10.10.0.1.', 'Cấu hình còn nguyên sau khởi động lại cả hai máy.'],
  hoi=[('Vì sao `netplan try` an toàn hơn `netplan apply` khi đang SSH?', 'try tự quay lại cấu hình cũ sau 120 giây nếu bạn không xác nhận, nên lỡ cắt mất kết nối vẫn cứu được.'),
       ('Hiện tại cli có ra Internet được chưa? Vì sao?', 'Chưa: srv1 chưa chuyển tiếp gói và chưa NAT, nên gói từ 10.10.0.0/24 không có đường quay về — đó là bài sau.')],
  sau='cli đã nói chuyện được với srv1 nhưng chưa ra được Internet. Bài sau biến srv1 thành router có NAT và dựng tường lửa đúng nghĩa.'),

 dict(id='2.9', gio='4', t='Mạng (2): TCP/UDP, DHCP, router, NAT, tường lửa, ARP',
  noi='Bài 2.8 dừng ở chỗ cli không ra được Internet. Để giải quyết cần ba thứ của bài này: chuyển tiếp gói (router), NAT cho mạng riêng, và tường lửa để không mở toang máy chủ.',
  mt=['Giải thích cổng, kết nối TCP, UDP và cách DHCP cấp địa chỉ.', 'Cấu hình Linux thành router có NAT cho một mạng riêng.', 'Viết tường lửa nftables mặc định chặn; giải thích ARP/NDP.'],
  doc=[('HLW', 'Ch.9.17–9.27: Transport Layer tới Wireless', 271, 292)],
  kt=[('Tầng vận chuyển', [
        ('TCP: cổng, kết nối, bắt tay; /etc/services; UDP không kết nối.', 'HLW 271; HLW 272; HLW 274')]),
      ('DHCP và IPv6 tự cấu hình', [
        ('DHCP cấp địa chỉ, tuyến, DNS và thời hạn thuê; client và server trên Linux.', 'HLW 276; HLW 277'),
        ('IPv6 tự cấu hình bằng router advertisement.', 'HLW 277')]),
      ('Router và NAT', [
        ('Linux thành router khi bật `net.ipv4.ip_forward` và có giao diện trên nhiều mạng.', 'HLW 278'),
        ('Mạng riêng (10/8, 172.16/12, 192.168/16) cần NAT (IP masquerade) để ra Internet.', 'HLW 280'),
        ('Router gia đình chính là một máy Linux nhỏ.', 'HLW 282')]),
      ('Tường lửa', [
        ('Tường lửa trong kernel (netfilter) với bảng, chain, luật; iptables/nftables.', 'HLW 283'),
        ('Đặt luật và thứ tự; chiến lược: mặc định chặn, cho phép kết nối đã thiết lập, mở cổng cụ thể.', 'HLW 285; HLW 286')]),
      ('Liên kết', [
        ('ARP (IPv4) và NDP (IPv6) ánh xạ IP sang MAC; `ip neigh`.', 'HLW 288'),
        ('Ethernet không dây và bảo mật của nó.', 'HLW 290; HLW 292')])],
  hd=['`ss -tlnu`; `grep -w 22 /etc/services`.', '`sysctl net.ipv4.ip_forward`.', '`sudo nft list ruleset` (có thể trống).', '`ip neigh`.', '`sudo tcpdump -ni any arp` rồi ping một địa chỉ mới.'],
  lab=dict(ten='srv1 thành router có NAT và tường lửa',
           buoc=['`/etc/sysctl.d/90-router.conf`: `net.ipv4.ip_forward=1`; `sysctl --system`.', 'Viết /etc/nftables.conf: bảng `inet loc` chain input `policy drop` — cho phép `ct state established,related`, `iif lo`, ICMP, tcp 22, tcp 8080 chỉ từ 10.10.0.0/24; chain forward `policy drop` cho phép lab → ngoài và đã thiết lập quay về; bảng `ip nat` chain postrouting `masquerade` cho 10.10.0.0/24 ra giao diện mặc định.', '`nft -c -f /etc/nftables.conf` (kiểm), rồi `systemctl enable --now nftables` — giữ sẵn `virsh console` phòng khoá nhầm SSH.', 'Từ cli: `curl -I https://kernel.org` phải được; từ host: `nc -zv srv1 8080` phải bị chặn, `nc -zv srv1 22` mở.', 'kiem-tra.sh thêm hai kiểm tra cổng trên; dung-may.sh cài nftables.conf.']),
  dat=['cli ra Internet qua srv1; cổng 8080 chỉ mở cho mạng lab.', '`nft list ruleset` khớp file trong repo sau khởi động lại.'],
  hoi=[('Thiếu luật established,related thì srv1 có tự ra Internet được không?', 'Không: gói trả lời từ Internet sẽ rơi vào policy drop của input.'),
       ('Vì sao masquerade thay vì SNAT tới một IP cố định?', 'Masquerade dùng địa chỉ hiện tại của giao diện ra, phù hợp khi địa chỉ đó do DHCP cấp và có thể đổi.')],
  tk=[NFT],
  sau='Mạng và tường lửa xong. Bài sau đi lên tầng ứng dụng: dịch vụ mạng lắng nghe thế nào, khoá chặt SSH, và bộ công cụ chẩn đoán khi “không kết nối được”.'),

 dict(id='2.10', gio='3–4', t='Ứng dụng và dịch vụ mạng: SSH, công cụ chẩn đoán, RPC, socket',
  noi='Tường lửa ở 2.9 quyết định gói nào vào; bài này nói về thứ đứng sau cổng: tiến trình lắng nghe, SSH — cửa duy nhất vào máy chủ — và cách chẩn đoán có thứ tự.',
  mt=['Giải thích dịch vụ mạng lắng nghe và chấp nhận kết nối ra sao.', 'Cứng hoá sshd và dùng ssh client nâng cao (khoá, agent, chuyển tiếp cổng).', 'Chẩn đoán bằng lsof, tcpdump, netcat, nmap; hiểu socket mạng và Unix domain socket.'],
  doc=[('HLW', 'Ch.10: Network Applications and Services', 293, 314)],
  kt=[('Dịch vụ', [
        ('Dịch vụ là tiến trình lắng nghe một cổng; thử nói chuyện trực tiếp bằng `nc` hoặc `curl -v`.', 'HLW 294; HLW 295'),
        ('Máy chủ mạng: sshd, httpd, ntpd...; khởi động bởi systemd, có thể theo socket activation.', 'HLW 296')]),
      ('SSH', [
        ('SSH mã hoá, xác thực máy chủ bằng khoá máy, xác thực người dùng bằng mật khẩu hoặc khoá.', 'HLW 297'),
        ('sshd: khoá máy chủ, /etc/ssh/sshd_config, khởi động; fail2ban chặn dò mật khẩu.', 'HLW 298; HLW 300'),
        ('ssh client: known_hosts, khoá, agent, chuyển tiếp cổng.', 'HLW 301')]),
      ('Chẩn đoán', [
        ('lsof -i xem ai nghe cổng nào; tcpdump bắt gói; netcat mở kết nối thô; nmap quét cổng.', 'HLW 304; HLW 305; HLW 307; HLW 308')]),
      ('RPC, bảo mật, socket', [
        ('RPC; lỗ hổng thường gặp và nguồn tin bảo mật.', 'HLW 308; HLW 309; HLW 310'),
        ('Socket là giao diện lập trình của mạng (bài 3.13 sẽ viết); Unix domain socket nối hai tiến trình cùng máy qua một file, có kiểm quyền.', 'HLW 312; HLW 313')])],
  hd=['`ss -tlnp`; `sudo lsof -iTCP -sTCP:LISTEN`.', '`printf "GET /notes HTTP/1.0\\r\\n\\r\\n" | nc srv1 8080` từ cli.', '`ssh -v srv1 true 2>&1 | grep -i -E "auth|kex"`.', '`sudo tcpdump -ni any port 8080 -c 20` trong lúc curl.', '`nmap -sT srv1` từ host và từ cli; so sánh.'],
  lab=dict(ten='SSH cứng hoá, Unix socket và bài chẩn đoán 4 lỗi',
           buoc=['/etc/ssh/sshd_config.d/10-homelab.conf: `PasswordAuthentication no`, `PermitRootLogin no`, `AllowUsers <bạn> deploy backup`, `MaxAuthTries 3`. `sshd -t`, `systemctl reload ssh` trong khi giữ một phiên cũ.', 'Thử đăng nhập bằng mật khẩu và bằng root: phải bị từ chối.', 'Cho dịch vụ nghe thêm /run/notes/notes.sock (`RuntimeDirectory=notes` trong unit); `curl --unix-socket /run/notes/notes.sock http://x/notes`.', 'Viết `gay-loi.sh` chọn ngẫu nhiên 1 trong 4 lỗi trên cli/srv1: dừng notes, chặn 8080 trong nft, xoá tuyến mặc định trên cli, sai dòng hosts. Chạy nó mà không nhìn kết quả.', 'Tìm lỗi theo thứ tự: tiến trình lắng nghe (ss) → tường lửa (nft, tcpdump) → tuyến (ip route) → tên (getent). Lặp 4 lần, ghi các lệnh vào NHATKY.']),
  dat=['Cả 4 lần đều tìm ra lỗi trong dưới 5 phút bằng đúng thứ tự.', '`ssh root@srv1` và đăng nhập mật khẩu đều bị từ chối.'],
  hoi=[('Nghe trên 127.0.0.1:8080 và 0.0.0.0:8080 khác nhau thế nào?', '127.0.0.1 chỉ nhận kết nối từ chính máy; 0.0.0.0 nhận trên mọi giao diện, nên cli gọi được (nếu tường lửa cho).'),
       ('Lần đầu ssh tới máy mới thì cảnh báo; khi nào cảnh báo “REMOTE HOST IDENTIFICATION HAS CHANGED” xuất hiện?', 'Khi khoá máy chủ khác khoá đã lưu trong known_hosts: máy đã cài lại, hoặc có thể bị tấn công xen giữa.')],
  sau='Dịch vụ đã an toàn trên mạng. Còn lại câu hỏi dữ liệu: sao lưu nằm cùng máy thì vô nghĩa. Bài sau chuyển dữ liệu sang máy khác và chia sẻ thư mục giữa các máy.'),

 dict(id='2.11', gio='3', t='Truyền và chia sẻ file: rsync, Samba, SSHFS, NFS',
  noi='Timer sao lưu ở 2.6 ghi vào /var/backups — trên chính srv1. Bài này đưa bản sao lưu sang cli bằng rsync, và chia sẻ /srv/data giữa hai máy bằng NFS.',
  mt=['Dùng rsync qua SSH: dấu `/`, loại trừ, kiểm tra, giới hạn băng thông.', 'So sánh Samba, SSHFS, NFS về mục đích, hiệu năng và bảo mật.', 'Xuất và mount NFS bằng systemd automount.'],
  doc=[('HLW', 'Ch.12: Network File Transfer and Sharing', 339, 358)],
  kt=[('Sao chép', [
        ('Chép nhanh một lần: scp, hoặc một máy chủ HTTP tạm (`python3 -m http.server`).', 'HLW 340'),
        ('rsync: bắt đầu, sao chép y hệt (`-a --delete`), dấu `/` cuối, loại trừ, kiểm (`-n`, `--checksum`), nén, giới hạn băng thông.', 'HLW 341; HLW 342; HLW 343; HLW 344; HLW 345; HLW 346')]),
      ('Chia sẻ', [
        ('Chia sẻ file: cân nhắc cách dùng, hiệu năng và bảo mật.', 'HLW 347'),
        ('Samba: cấu hình máy chủ, kiểm soát truy cập, mật khẩu, chẩn đoán, client.', 'HLW 348; HLW 349; HLW 350; HLW 353'),
        ('SSHFS: mount thư mục từ xa qua SSH, đơn giản nhưng chậm.', 'HLW 355'),
        ('NFS: chia sẻ chuẩn giữa các máy Unix; lưu trữ đám mây và tình trạng chia sẻ file mạng hiện nay.', 'HLW 356; HLW 357')])],
  hd=['`rsync -av --dry-run /etc/ssh/ /tmp/thu/` và `/etc/ssh /tmp/thu/` (khác biệt dấu /).', '`rsync -a --exclude "*.log" ...`.', '`sshfs srv1:/srv/data /mnt/x` từ host (gói sshfs).', '`showmount -e srv1` sau khi xuất NFS.'],
  lab=dict(ten='Sao lưu ra máy khác và NFS automount',
           buoc=['Trên cli tạo người dùng `backup` và thư mục /backups/srv1.', 'Tạo cặp khoá riêng cho sao lưu trên srv1; trong authorized_keys của backup@cli giới hạn khoá: `command="rrsync /backups/srv1",restrict ssh-ed25519 ...`.', 'Mở rộng backup-notes.service: sau khi nén thì `rsync -a --delete /var/backups/ backup@cli:` bằng khoá đó.', 'Xuất /srv/data ro cho 10.10.0.0/24 (`/etc/exports`, `exportfs -ra`); mở NFS (tcp 2049) trong nft cho mạng lab.', 'Trên cli: unit `mnt-notes.mount` + `mnt-notes.automount` (Where=/mnt/notes, What=srv1:/srv/data); `ls /mnt/notes` tự mount.', 'kiem-tra.sh: bản sao lưu mới nhất trên cli không quá 1 ngày.']),
  dat=['Khoá sao lưu không mở được shell trên cli (`ssh -i khoa backup@cli` bị từ chối lệnh khác).', '/mnt/notes trên cli tự mount khi truy cập và chỉ đọc.'],
  hoi=[('Vì sao sao lưu chỉ bằng `rsync --delete` không chống được lỡ tay xoá?', 'Lần chạy sau đồng bộ luôn việc xoá; cần nhiều phiên bản (bản nén theo ngày như lab, hoặc --link-dest/snapshot).'),
       ('Vì sao NFS cổ điển (v3) không an toàn trên mạng không tin cậy?', 'Nó tin vào UID client gửi lên mà không xác thực người dùng; chỉ dùng trong mạng tin cậy hoặc với Kerberos (v4 + krb5).')],
  sau='Mọi thành phần của máy chủ đã có. dung-may.sh giờ dài và mong manh; bài sau làm cho nó chắc chắn, và học build phần mềm từ mã nguồn khi gói có sẵn không đủ.'),

 dict(id='2.12', gio='4', t='Script shell cho vận hành; biên dịch phần mềm từ mã nguồn C',
  noi='Phần 1 đã dạy viết script (bài 1.17–1.20); bài này áp dụng vào script vận hành thật của bạn và bổ sung góc nhìn của HLW. Phần thứ hai — build từ mã nguồn — là cầu nối sang Phần 3, nơi bạn tự viết chương trình C.',
  mt=['Viết script vận hành idempotent, có chế độ chạy thử, an toàn với file tạm.', 'Build gói C bằng autoconf/make, cài vào vị trí đúng, áp bản vá.', 'Xử lý lỗi biên dịch và cài đặt thường gặp.'],
  doc=[('HLW', 'Ch.11: Introduction to Shell Scripts', 315, 338), ('HLW', 'Ch.16: Introduction to Compiling Software from C Source Code', 409, 424)],
  kt=[('Script vận hành (ôn từ góc nhìn quản trị)', [
        ('Giới hạn của shell script: nên ngắn, gọi chương trình khác làm việc nặng.', 'HLW 315; HLW 316'),
        ('Trích dẫn, biến đặc biệt ($1, $#, $@, $0, $$, $?), mã thoát.', 'HLW 317; HLW 320; HLW 322'),
        ('Điều kiện, vòng lặp, thay thế lệnh, file tạm an toàn (mktemp + trap), here-doc.', 'HLW 323; HLW 329; HLW 330; HLW 331; HLW 332'),
        ('Công cụ hay dùng trong script (basename, dirname, sed, xargs, expr...), subshell, source, read; khi nào không nên dùng shell.', 'HLW 332; HLW 335; HLW 336')]),
      ('Build từ mã nguồn', [
        ('Hệ thống build: autoconf, cmake, meson...; giải nén và đọc README/INSTALL.', 'HLW 410; HLW 411'),
        ('GNU autoconf: configure → make → make install; `--prefix`, biến môi trường CFLAGS/LDFLAGS, target, file log config.log.', 'HLW 412; HLW 413; HLW 415; HLW 416'),
        ('Cài ở đâu: /usr/local hoặc /opt; dùng công cụ đóng gói (checkinstall) để gỡ được.', 'HLW 414; HLW 418; HLW 419'),
        ('Áp bản vá bằng patch; lỗi thường gặp: thiếu header, thiếu thư viện, sai phiên bản.', 'HLW 419; HLW 420; HLW 421')])],
  hd=['`bash -n dung-may.sh; shellcheck dung-may.sh kiem-tra.sh`.', 'Thêm `trap \'echo "lỗi ở dòng $LINENO"\' ERR`.', 'Tải mã nguồn htop (hoặc jq) qua git, đọc README và `./configure --help | head -40`.', '`ldd /opt/htop/bin/htop`.'],
  lab=dict(ten='dung-may.sh chắc chắn và một gói tự build',
           buoc=['Tái cấu trúc dung-may.sh thành các hàm theo thứ tự bài: `dia`, `lvm`, `dichvu`, `nhatky`, `saoluu`, `mang`, `tuonglua`, `ssh`, `nfs`; thêm `--kiem` (chỉ in việc sẽ làm) và `--chi <ham>`.', '`set -euo pipefail`, `trap` ERR in dòng lỗi; mọi file tạm qua mktemp và được xoá.', 'Chạy hai lần liên tiếp; chụp `lsblk`, `nft list ruleset`, `systemctl list-unit-files --state=enabled` trước/sau lần hai và `diff`: không khác.', 'Build htop từ mã nguồn vào /opt/htop (`./autogen.sh && ./configure --prefix=/opt/htop && make -j$(nproc) && sudo make install`); xem config.log khi thiếu thư viện; gỡ bằng xoá /opt/htop.', 'shellcheck sạch cả hai script.']),
  dat=['Lần chạy thứ hai không đổi gì (diff rỗng).', '/opt/htop/bin/htop chạy được; gỡ xong không còn file nào ngoài /opt/htop (kiểm bằng `find / -newer` mốc thời gian trước khi cài).'],
  hoi=[('Vì sao `set -e` không bắt lỗi của cmd1 trong `cmd1 | cmd2` nếu thiếu pipefail?', 'Mã thoát của ống là của lệnh cuối; pipefail làm ống trả mã lỗi của lệnh hỏng.'),
       ('Vì sao không nên `make install` thẳng vào /usr?', 'Ghi đè file do trình quản lý gói sở hữu và không gỡ sạch được.')],
  sau='Máy chủ đã dựng lại được bằng script. Bài cuối Phần 2 nhìn lên một tầng nữa: máy ảo (thứ bạn đang dùng suốt phần này) và container — và kiểm tra cuối cùng: xoá srv1 và dựng lại.'),

 dict(id='2.13', gio='4–5', t='Máy ảo và container — tổng kết Phần 2: xoá srv1 và dựng lại bằng một lệnh',
  noi='Suốt Phần 2 bạn dùng máy ảo KVM mà chưa nhìn kỹ nó; và ở 2.7 bạn đã dùng cgroup. Container chính là cgroup cộng namespace. Bài này đặt hai công nghệ cạnh nhau rồi làm bài kiểm tra cuối phần.',
  mt=['Giải thích hypervisor, phần cứng ảo, lợi và hại của máy ảo.', 'Giải thích container bằng namespace và cgroup; so sánh Docker, Podman, LXC; vị trí của Kubernetes.', 'Đóng gói dịch vụ thành container chạy dưới systemd và chứng minh máy chủ dựng lại được.'],
  doc=[('HLW', 'Ch.17: Virtualization', 425, 442)],
  kt=[('Máy ảo', [
        ('Hypervisor loại 1 và loại 2; KVM biến kernel Linux thành hypervisor.', 'HLW 426'),
        ('Phần cứng ảo: CPU, đĩa (qcow2), mạng (virtio); các cách dùng và hạn chế của máy ảo.', 'HLW 427; HLW 428')]),
      ('Container', [
        ('Container là tiến trình bình thường được cô lập bằng namespace (pid, mount, net, user...) và giới hạn bằng cgroup, dùng chung kernel với host.', 'HLW 429'),
        ('Docker cần daemon chạy root; Podman không daemon và chạy được không cần root.', 'HLW 430'),
        ('Ví dụ Docker: image, layer, overlay filesystem, mạng của container.', 'HLW 431'),
        ('LXC (container “cả hệ điều hành”), Kubernetes điều phối container trên nhiều máy, các cạm bẫy của container.', 'HLW 438; HLW 439')]),
      ('Ảo hoá dựa trên runtime', [
        ('Máy ảo ngôn ngữ (JVM...) và môi trường như Flatpak/Snap cũng là một dạng ảo hoá.', 'HLW 441')])],
  hd=['`virsh dominfo srv1; virsh domblklist srv1; qemu-img info srv1.qcow2`.', '`podman run --rm -it alpine sh -c "ps; hostname; id"` và so với host.', '`lsns` trên host khi container đang chạy.', '`podman inspect` image, xem các layer.'],
  lab=dict(ten='Container hoá notes và dựng lại srv1 từ con số 0',
           buoc=['Viết Containerfile nhiều tầng (build → image cuối distroless/scratch hoặc python:slim), build bằng podman trên srv1.', 'Chạy dưới systemd bằng Quadlet: /etc/containers/systemd/notes.container (Image, Volume=/srv/data:/srv/data:Z, PublishPort=8080:8080, `PodmanArgs=--memory=150m`); `daemon-reload`, tắt notes.service cũ, bật notes-container.', 'So sánh `systemd-cgtop` và `lsns` giữa bản chạy trực tiếp và bản container; ghi vào NHATKY.', 'Bài kiểm tra cuối: `virsh destroy srv1 && virsh undefine srv1 --remove-all-storage` (cả cli nếu muốn).', 'Chạy dung-may.sh từ đầu, bấm giờ tới khi `kiem-tra.sh` đạt hết.', 'Ghi vào NHATKY thời gian dựng lại và mọi bước còn phải làm tay; sửa script tới khi danh sách đó rỗng.']),
  dat=['Đạt cả ba tiêu chí dự án Phần 2.', 'Bản container và bản systemd thuần có cùng giới hạn bộ nhớ, kiểm được qua memory.max.'],
  hoi=[('Container và một service systemd có ProtectSystem, PrivateTmp, MemoryMax khác nhau ở đâu xét theo namespace và cgroup?', 'Cả hai dùng cgroup để giới hạn; service dùng một số mount namespace để ẩn/khóa đường dẫn nhưng vẫn thấy tiến trình và mạng của host, còn container thường có thêm pid, net, uts, user namespace và root filesystem riêng.'),
       ('Vì sao container không chạy được kernel khác với host?', 'Container dùng chung kernel của host; chỉ máy ảo mới có kernel riêng.')],
  tk=[('Podman Quadlet (podman-systemd.unit)', 'https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html')],
  sau='Kết thúc Phần 2: bạn dựng và vận hành được một máy chủ Linux. Nhưng mọi thứ vẫn là “dùng” những chương trình có sẵn. Phần 3 đi tiếp xuống: tự viết chương trình nói chuyện trực tiếp với kernel qua system call — chính thứ strace đã cho bạn thấy ở bài 2.7.'),
]
