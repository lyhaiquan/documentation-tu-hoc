# -*- coding: utf-8 -*-
# Phần 4: Kernel — lý thuyết từ Linux Kernel Development 3rd Ed (LKD, Love 2010, kernel 2.6.34)
# và thực hành từ Linux Kernel Programming 2nd Ed (LKP, Billimoria 2024, kernel 6.1) + Part 2 (LKP2, 2021, kernel 5.4).
# Trang = trang PDF. LKD cũ về chi tiết API nhưng khái niệm vẫn đúng; mỗi bài ghi chỗ đã đổi.
KDOC = ('The Linux Kernel documentation', 'https://docs.kernel.org/')
LKP_REPO = ('Mã nguồn LKP 2nd Ed (GitHub)', 'https://github.com/PacktPublishing/Linux-Kernel-Programming_2E')
LKP2_REPO = ('Mã nguồn LKP Part 2 (GitHub)', 'https://github.com/PacktPublishing/Linux-Kernel-Programming-Part-2')
KORG = ('kernel.org: các bản phát hành và LTS', 'https://www.kernel.org/category/releases.html')
STYLE = ('Linux kernel coding style', 'https://docs.kernel.org/process/coding-style.html')
LKL = ('Linux Kernel Teaching (lab kernel của ĐH Bách khoa Bucharest)', 'https://linux-kernel-labs.github.io/')

PART = dict(
    so=4, ten='Kernel: bên trong và thực hành', sach=['LKD', 'LKP', 'LKP2'],
    gioi_thieu='Phần 3 dừng ở ranh giới system call. Phần 4 đi qua ranh giới đó. Mỗi bài ghép hai nguồn theo cách các khoá kernel ở đại học (Linux Kernel Labs) và Bootlin tổ chức: bài giảng lý thuyết (LKD — gọn, rõ khái niệm) rồi lab (LKP và LKP Part 2 — kernel 6.x, mã chạy được). Thứ tự: dựng kernel → module → tiến trình và system call → cấu trúc dữ liệu → driver ký tự, VFS và kênh giao tiếp → bộ nhớ (không gian địa chỉ, trang, slab, vmalloc, thu hồi, OOM) → lập lịch và cgroup → ngắt, nửa dưới, timer, workqueue → đồng bộ (mutex, spinlock, atomic, RCU, lockdep). Dự án là kvstore: bản kernel của chính kho key-value bạn viết ở Phần 3, dùng chung công cụ kvctl.',
    dau_vao='Xong Phần 3 (C hệ thống, thread, đồng bộ trong không gian người dùng). Máy ảo KVM riêng `kdev` (Ubuntu Server 24.04, 4 vCPU, 8 GB RAM, 60 GB đĩa), tạo như bài 2.1. **Không bao giờ nạp module của bạn trên máy thật**: một con trỏ sai là treo máy hoặc hỏng hệ thống file. Chụp snapshot (`virsh snapshot-create-as kdev <tên>`) trước mỗi bài có thể làm hỏng máy. LKP dùng kernel 6.1 LTS: dùng bản 6.1.y mới nhất trên kernel.org, hoặc LTS mới nhất nếu 6.1 đã hết hỗ trợ (chỗ API đổi được ghi trong bài). LKD viết cho 2.6.34: tin khái niệm, kiểm tên hàm trong mã nguồn hiện tại (elixir.bootlin.com).',
    du_an=dict(
        ten='kvstore — kho key-value trong kernel, v0.1 → v1.0',
        mo_ta='Module kernel `kvcore` lớn dần qua các tag: v0.1 module rỗng (4.4) → v0.2 tham số và tách module thư viện (4.5) → v0.3 thiết bị /dev/kvstore với cùng lệnh SET/GET/DEL như kvd, cùng procfs/sysfs/debugfs, ioctl (4.9–4.11) → v0.4 bảng băm cấp phát động (4.14) → v0.5 slab riêng, shrinker trả bộ nhớ khi thiếu (4.15–4.17) → v0.6 TTL bằng delayed work (4.24) → v1.0 tra cứu không khoá bằng RCU và bộ đếm per-CPU (4.27). Công cụ `kvctl` của Phần 3 có thêm backend `-k` nói chuyện với /dev/kvstore, nên một lệnh `kvctl bench` đo được cả kvd (không gian người dùng) lẫn kvstore (kernel) — Phần 5 dùng nó để so sánh.',
        dat=['Chạy trên kernel debug của bạn (KASAN, lockdep, kmemleak, DEBUG_ATOMIC_SLEEP bật): `kvctl -k bench -t 8` 10 phút không có cảnh báo nào trong dmesg; nạp/gỡ module 100 lần khi đang có tải không Oops.',
             '`checkpatch.pl --strict` sạch; README có kiến trúc, cách build, bảng đo bốn phương án khoá (mutex, rwlock, RCU, RCU + per-CPU).',
             'Mỗi tag v0.x build và chạy độc lập; NHATKY.md ghi mọi lỗi đã gặp kèm báo cáo của KASAN/lockdep/kmemleak và cách sửa.']),
)

LESSONS = [
 dict(id='4.1', gio='4', t='Kernel là gì, lịch sử, cộng đồng; không gian làm việc và mã nguồn kernel 6.x',
  noi='Phần 3 dùng kernel như một hộp đen trả lời system call. Bài này mở hộp: kernel Linux là gì so với các kernel khác, mã nguồn của nó trông thế nào, và dựng máy ảo kdev để làm việc với nó.',
  mt=['So sánh kernel nguyên khối, vi nhân; nêu đặc điểm riêng của Linux và quy trình phát triển, các nhánh LTS.', 'Lấy mã nguồn kernel, kiểm chữ ký, đi qua cây thư mục mã nguồn.', 'Giải thích những khác biệt khi lập trình trong kernel (không libc, không số thực dễ dàng, stack nhỏ, đồng bộ, tính di động).'],
  doc=[('LKD', 'Ch.1–2: Introduction to the Linux Kernel; Getting Started with the Kernel', 28, 49), ('LKP', 'Ch.1: Quick Introduction; Ch.2 (đầu): chuẩn bị, lấy và giải nén mã nguồn', 45, 95)],
  kt=[('Kernel Linux', [
        ('Lịch sử Unix và Linux; hệ điều hành gồm kernel và phần còn lại; kernel nguyên khối vs vi nhân.', 'LKD 28; LKD 30; LKD 31'),
        ('Linux khác Unix cổ điển: module nạp động, SMP, kernel preemptive, thread là tiến trình chia sẻ tài nguyên.', 'LKD 33'),
        ('Phiên bản kernel và cộng đồng phát triển (danh sách thư, chu kỳ phát hành).', 'LKD 35; LKD 37')]),
      ('Mã nguồn', [
        ('Lấy mã nguồn bằng git hoặc tarball; cây thư mục: arch, block, drivers, fs, include, init, kernel, lib, mm, net, scripts...', 'LKD 38; LKD 39'),
        ('Các loại kernel (mainline, stable, LTS, SLTS, distro) và thời gian hỗ trợ; chọn kernel để học.', 'LKP 55'),
        ('Bước 1–2: tải bản 6.x, kiểm chữ ký, giải nén; dạo qua cây mã nguồn và các file quan trọng (MAINTAINERS, Documentation).', 'LKP 77; LKP 82')]),
      ('Lập trình trong kernel khác gì', [
        ('Không có libc; header GNU C; không có bảo vệ bộ nhớ; tránh số thực; stack nhỏ cố định; đồng bộ và tương tranh là mặc định; tính di động.', 'LKD 43')])],
  hd=['Tạo máy ảo kdev như bài 2.1 (thêm RAM, CPU, đĩa).', 'Trong kdev: cài gói build (`build-essential flex bison libssl-dev libelf-dev dwarves bc bpftrace`), clone repo mã sách LKP và LKP2.', 'Tải 6.1.y mới nhất cùng file .sign; `xz -cd linux-*.tar.xz | gpg --verify linux-*.tar.sign -`.', '`du -sh linux-6.1.*; ls; find . -name "*.c" | wc -l`; đếm dòng `mm/` và `kernel/sched/` bằng `wc -l`.', 'Tra một hàm (vd `do_sys_open`) trên elixir.bootlin.com ở bản 2.6.34 và 6.1 để thấy mã thay đổi.'],
  lab=dict(ten='Khởi động repo kvstore',
           buoc=['Tạo repo `kvstore` gồm `kmod/` (module C), `kernel/` (cấu hình kernel), `test/`, `NHATKY.md`; nối kvctl của Phần 3 vào bằng git submodule hoặc chép mã libkv.', 'Ghi vào NHATKY: bản kernel đã chọn, ngày hết hỗ trợ, lý do chọn (dựa trên trang releases của kernel.org).', 'Viết vào NHATKY ba điều trong LKD tr.43–48 mà bạn đoán sẽ gây lỗi nhiều nhất cho mình.', 'Chụp snapshot `kdev-sach`.']),
  dat=['Mã nguồn đã kiểm chữ ký thành công.', 'NHATKY có bảng 10 thư mục cấp cao của mã nguồn kèm mô tả một dòng.'],
  hoi=[('Vì sao nên học trên kernel LTS thay vì mainline mới nhất?', 'LTS được vá lỗi lâu năm và API ổn định trong suốt vòng đời, khớp với sách; mainline đổi API mỗi 9–10 tuần.'),
       ('Vì sao kernel không dùng được printf hay malloc của libc?', 'libc chạy trên kernel và gọi vào kernel; kernel tự có printk, kmalloc... trong mã của chính nó.')],
  tk=[KORG, LKP_REPO, LKP2_REPO],
  sau='Có mã nguồn rồi; bài sau cấu hình nó — hàng nghìn tuỳ chọn Kconfig — và bật các công cụ gỡ lỗi sẽ cứu bạn suốt phần này.'),

 dict(id='4.2', gio='4–5', t='Cấu hình và build kernel: localmodconfig, menuconfig, tuỳ chọn gỡ lỗi, Kconfig riêng',
  noi='Từ cây mã nguồn ở bài 4.1, bài này sinh ra .config phù hợp cho kdev, bật các tuỳ chọn gỡ lỗi, thêm một mục Kconfig của riêng bạn, và build kernel.',
  mt=['Tạo cấu hình bằng localmodconfig và tinh chỉnh bằng menuconfig/scripts/config.', 'Bật bộ tuỳ chọn gỡ lỗi kernel (KASAN, lockdep, kmemleak...) và hiểu cái giá của chúng.', 'Thêm mục Kconfig riêng; build kernel và module song song; hiểu Kbuild.'],
  doc=[('LKP', 'Ch.2 (bước 3): Configuring the Linux kernel; Kconfig', 96, 160), ('LKP', 'Ch.3 (bước 4–5): building, installing modules', 161, 183)],
  kt=[('Cấu hình', [
        ('Kbuild và Kconfig: mỗi tuỳ chọn có kiểu bool/tristate/int/string, phụ thuộc, mặc định; .config là kết quả.', 'LKP 96'),
        ('Cách đạt cấu hình hợp lý: defconfig, cấu hình của distro, localmodconfig chỉ giữ module đang dùng.', 'LKP 96'),
        ('menuconfig và scripts/config; xem và so sánh cấu hình (scripts/diffconfig).', 'LKP 96'),
        ('Thêm mục menu Kconfig riêng và cách nó thành macro CONFIG_ trong autoconf.h.', 'LKP 143')]),
      ('Build và cài', [
        ('Bước 4: `make -j$(nproc)`; sản phẩm vmlinux, bzImage, module .ko; thời gian build.', 'LKP 164'),
        ('Bước 5: `make modules_install` cài module vào /lib/modules/<phiên bản>.', 'LKP 175'),
        ('Build kernel theo LKD (cách cũ, cùng ý tưởng): cấu hình, giảm nhiễu đầu ra, build song song, cài.', 'LKD 40')])],
  hd=['`lsmod > /tmp/lsmod.now && make LSMOD=/tmp/lsmod.now localmodconfig`.', '`make menuconfig`, tìm KASAN bằng `/`; đọc Help.', '`scripts/config -e KASAN -e PROVE_LOCKING ...` rồi `make olddefconfig`.', '`scripts/diffconfig /boot/config-$(uname -r) .config | head -50`.', '`time make -j$(nproc) 2>&1 | tail`.'],
  lab=dict(ten='Kernel -kvdebug',
           buoc=['Bật: DEBUG_INFO_DWARF5, DYNAMIC_DEBUG, KASAN (generic), DEBUG_KMEMLEAK, PROVE_LOCKING, DEBUG_ATOMIC_SLEEP, LOCK_STAT, DEBUG_FS, IKCONFIG_PROC, MAGIC_SYSRQ; LOCALVERSION="-kvdebug".', 'Áp thử `ch2/Kconfig.patch` của sách, rồi tự thêm mục `KVSTORE_SELFTEST` (bool, mặc định n) vào một Kconfig (vd lib/Kconfig.debug).', 'Build; ghi thời gian, kích thước vmlinux và bzImage vào NHATKY; `grep KVSTORE .config include/generated/autoconf.h`.', '`sudo make modules_install`; lưu .config vào `kernel/kvdebug.config` trong repo.']),
  dat=['Build thành công, CONFIG_KASAN=y và CONFIG_KVSTORE_SELFTEST xuất hiện đúng trong autoconf.h khi bật.', 'Giải thích trong NHATKY vì sao không bật KASAN/PROVE_LOCKING trên production (chậm 2–3 lần, tốn bộ nhớ).'],
  hoi=[('tristate khác bool thế nào và autoconf.h có gì khi chọn m?', 'tristate cho phép y/m/n; chọn m sinh CONFIG_X_MODULE thay vì CONFIG_X.'),
       ('localmodconfig có rủi ro gì?', 'Module chưa được nạp lúc chạy lệnh (vd USB chưa cắm) sẽ bị tắt, có thể thiếu driver khi cần.')],
  tk=[KDOC],
  sau='Kernel đã build xong nhưng chưa chạy. Bài sau tạo initramfs, cấu hình GRUB — đúng những thứ bạn đã cứu máy ở bài 2.4 — và khởi động vào kernel của chính bạn.'),

 dict(id='4.3', gio='3', t='initramfs, GRUB và khởi động kernel của bạn',
  noi='Bài 2.4 đã giải thích GRUB và initramfs từ góc nhìn người quản trị. Giờ bạn tự tạo chúng cho kernel vừa build, và có kế hoạch quay về khi kernel không lên.',
  mt=['Cài kernel, sinh initramfs và hiểu nội dung của nó.', 'Tuỳ biến GRUB để chọn kernel; khởi động qua console nối tiếp.', 'Kiểm cấu hình kernel đang chạy; thử kernel bằng QEMU trực tiếp.'],
  doc=[('LKP', 'Ch.3 (bước 6–7): initramfs, GRUB, kiểm cấu hình kernel mới', 179, 212), ('LKP', 'Ch.3: Miscellaneous tips on the kernel build', 223, 234)],
  kt=[('initramfs', [
        ('Bước 6: sinh initramfs (`make install` gọi installkernel và update-initramfs).', 'LKP 179'),
        ('Vì sao cần initramfs: driver và công cụ để tìm và mount root; xem nội dung bằng lsinitramfs/cpio.', 'LKP 184')]),
      ('GRUB và kiểm tra', [
        ('Bước 7: tuỳ biến GRUB (thời gian chờ, menu, mặc định), chọn kernel lúc khởi động.', 'LKP 198'),
        ('Kiểm kernel mới đang chạy với cấu hình mong muốn (/proc/config.gz, uname).', 'LKP 210'),
        ('Mẹo build: build ra thư mục riêng (O=), ccache, xử lý lỗi thường gặp, dọn cây mã nguồn.', 'LKP 223')])],
  hd=['`sudo make install; ls -lh /boot`.', '`lsinitramfs /boot/initrd.img-*-kvdebug | head -40`.', '`sudo grub-editenv list; grep -v ^# /etc/default/grub`.', '`virsh console kdev` rồi khởi động lại để thấy menu GRUB.', '`zcat /proc/config.gz | grep -E "KASAN|PROVE_LOCKING"`.'],
  lab=dict(ten='Khởi động -kvdebug và đường lui',
           buoc=['Đặt GRUB_TIMEOUT=5, GRUB_TIMEOUT_STYLE=menu, thêm `console=ttyS0` vào GRUB_CMDLINE_LINUX; update-grub.', 'Khởi động vào -kvdebug qua `virsh console`; kiểm `uname -r`, `dmesg | grep -i -E "kasan|lockdep"`.', 'Đường lui 1: chọn kernel cũ ở menu GRUB. Đường lui 2: `virsh snapshot-revert`. Đường lui 3: chạy kernel trực tiếp bằng QEMU (`-kernel arch/x86/boot/bzImage -initrd ... -append "console=ttyS0 root=..."`) không qua GRUB.', 'Ghi cả ba vào NHATKY; chụp snapshot `kdev-kernel-ok`.']),
  dat=['`uname -r` kết thúc bằng -kvdebug; KASAN báo đã khởi tạo trong dmesg.', 'Thử thành công ít nhất hai đường lui.'],
  hoi=[('Kernel mới không khởi động và bạn chỉ có console nối tiếp: quay về kernel cũ bằng cách nào?', 'Tại menu GRUB trên console chọn Advanced options → kernel cũ; hoặc sửa mục bằng `e`.'),
       ('Vì sao initramfs của kernel debug thường lớn hơn nhiều?', 'Module được build kèm thông tin gỡ lỗi; nên dùng INSTALL_MOD_STRIP=1 khi cài module.')],
  sau='Đã chạy trên kernel của mình. Bài sau viết mã chạy bên trong nó: kiến trúc kernel và module nạp được — kvstore v0.1.'),

 dict(id='4.4', gio='4', t='Kiến trúc kernel, module nạp được (LKM), printk — kvstore v0.1',
  noi='Kernel đã chạy (4.3). Thay vì build lại cả kernel cho mỗi thay đổi, ta viết module nạp lúc chạy. Bài này đặt module vào bức tranh kiến trúc, viết module đầu tiên và học cách nó “nói” qua printk.',
  mt=['Mô tả không gian người dùng/kernel, kiến trúc thư viện và syscall, các hệ con của kernel.', 'Viết, build (Kbuild), nạp, gỡ module; đọc modinfo và /sys/module.', 'Dùng printk với mức log, pr_fmt, giới hạn tần suất, dynamic debug; Makefile module cơ bản.'],
  doc=[('LKP', 'Ch.4: Writing Your First Kernel Module – Part 1', 235, 336), ('LKD', 'Ch.17 (phần Modules): Hello World, build, cài, nạp, tham số, xuất ký hiệu', 365, 374)],
  kt=[('Kiến trúc', [
        ('Không gian người dùng và kernel; thư viện và system call là cửa vào; các hệ con của kernel (tiến trình, bộ nhớ, VFS, mạng, driver, IPC...).', 'LKP 239')]),
      ('Module', [
        ('LKM là mã object nạp vào kernel đang chạy; khung LKM và hệ thống build Kbuild (`obj-m`).', 'LKP 246; LKP 255'),
        ('module_init/module_exit, MODULE_LICENSE/AUTHOR/DESCRIPTION/VERSION; insmod, rmmod, lsmod, modinfo, dmesg.', 'LKP 255; LKP 267'),
        ('Cùng các khái niệm theo LKD: module Hello World, build, cài, sinh phụ thuộc, nạp, tuỳ chọn cấu hình, tham số, ký hiệu xuất.', 'LKD 365')]),
      ('printk', [
        ('printk ghi vào bộ đệm vòng của kernel; mức log KERN_*; macro pr_info, pr_err, pr_debug; pr_fmt để có tiền tố.', 'LKP 283'),
        ('Giới hạn tần suất (printk_ratelimited), dynamic debug bật/tắt pr_debug lúc chạy, in từ không gian người dùng (/dev/kmsg).', 'LKP 283'),
        ('Cơ bản về Makefile của module.', 'LKP 328')])],
  hd=['Chạy `ch4/helloworld_lkm` của LKP; `dmesg -w` ở cửa sổ khác.', '`ls /sys/module/helloworld_lkm/`; `cat /proc/sys/kernel/tainted`.', 'Chạy `ch4/printk_loglvl`; đổi `/proc/sys/kernel/printk`.', '`echo "module X +p" | sudo tee /sys/kernel/debug/dynamic_debug/control`.'],
  lab=dict(ten='kvstore v0.1',
           buoc=['`kmod/kvcore.c`: `#define pr_fmt(fmt) KBUILD_MODNAME ": " fmt`, hàm init/exit in phiên bản và kernel đang chạy (utsname()->release), MODULE_* đầy đủ, `MODULE_VERSION("0.1")`.', 'Kbuild `obj-m += kvcore.o`; Makefile gọi `make -C /lib/modules/$(uname -r)/build M=$PWD`; thêm target `checkpatch` (`scripts/checkpatch.pl --no-tree -f`).', 'pr_debug cho mỗi bước khởi tạo; bật/tắt bằng dynamic debug.', 'Thử vòng 10.000 `printk_ratelimited` trong init và đếm số dòng thật trong dmesg.', 'Commit, tag v0.1.']),
  dat=['insmod/rmmod 20 lần không cảnh báo; `modinfo kvcore.ko` hiện đủ thông tin.', 'checkpatch không lỗi.'],
  hoi=[('Module thiếu MODULE_LICENSE("GPL") bị gì?', 'Kernel bị đánh dấu tainted (P) và module không dùng được ký hiệu EXPORT_SYMBOL_GPL.'),
       ('Vì sao printk gọi được từ ngữ cảnh ngắt còn ghi file thì không?', 'printk chỉ ghi vào bộ đệm vòng trong bộ nhớ với khoá không ngủ; ghi file cần VFS và có thể ngủ.')],
  tk=[LKP_REPO],
  sau='Module v0.1 chỉ in chữ. Bài sau học phần còn lại của nghề viết module: Makefile tốt, giấy phép, tách module thư viện, tham số, tự nạp, bảo mật và coding style.'),

 dict(id='4.5', gio='4', t='Module phần 2: Makefile mẫu, thư viện kernel, tham số, tự nạp, bảo mật, coding style — v0.2',
  noi='kvstore v0.1 (4.4) chưa có dữ liệu. Bài này tách lõi lưu trữ thành module riêng xuất ký hiệu, thêm tham số cấu hình được, cho tự nạp khi khởi động, và đưa mã về đúng chuẩn của cộng đồng.',
  mt=['Dùng Makefile mẫu đầy đủ (kiểm tra tĩnh, checkpatch, đóng gói).', 'Xuất ký hiệu và xếp chồng module; hiểu depmod/modprobe.', 'Khai báo tham số module với kiểm tra giá trị; tự nạp khi khởi động; biết ràng buộc bảo mật và quy tắc coding style.'],
  doc=[('LKP', 'Ch.5: Makefile mẫu tốt hơn', 337, 347), ('LKP', 'Ch.5: thông tin hệ thống, giấy phép, thư viện, tham số, số thực, tự nạp, bảo mật, coding style, mainline', 364, 438)],
  kt=[('Makefile và thông tin hệ thống', [
        ('Makefile “tốt hơn”: các target kiểm tra tĩnh (sparse, cppcheck, checkpatch), đóng gói, cài đặt.', 'LKP 340'),
        ('Lấy thông tin hệ thống tối thiểu trong module (kiến trúc, endian, kích thước từ).', 'LKP 364')]),
      ('Giấy phép và thư viện', [
        ('Giấy phép module và ảnh hưởng tới ký hiệu dùng được.', 'LKP 371'),
        ('Mô phỏng thư viện: liên kết nhiều file thành một module, hoặc xếp chồng module với EXPORT_SYMBOL(_GPL); depmod và modprobe nạp theo phụ thuộc.', 'LKP 375')]),
      ('Tham số và ràng buộc', [
        ('module_param, quyền trong sysfs, module_param_cb để kiểm giá trị.', 'LKP 394'),
        ('Không dùng số thực trong kernel (trừ kernel_fpu_begin/end).', 'LKP 406'),
        ('Tự nạp khi khởi động (/etc/modules-load.d, modprobe.d).', 'LKP 410'),
        ('Module và bảo mật: proc ẩn ký hiệu, kptr_restrict, dmesg_restrict, ký module, lockdown.', 'LKP 420'),
        ('Coding style và đóng góp vào mainline.', 'LKP 432; LKP 433')])],
  hd=['Dùng `ch5/lkm_template` làm khung; chạy `make help`.', 'Chạy `ch5/min_sysinfo`.', '`ch5/modstacking`: nạp sai thứ tự để đọc lỗi “Unknown symbol”.', '`cat /proc/kallsyms | head` với người thường và root; `sysctl kernel.kptr_restrict`.', 'Chạy `ch5/fp_in_kernel` và đọc cảnh báo.'],
  lab=dict(ten='kvstore v0.2: kvcore + kvselftest',
           buoc=['Tách `kvcore.ko`: bảng khoá–giá trị tạm bằng mảng cố định với `kv_put/kv_get/kv_del` xuất bằng EXPORT_SYMBOL_GPL; `kvselftest.ko` gọi chúng khi nạp và in PASS/FAIL (chỉ build khi CONFIG_KVSTORE_SELFTEST hoặc biến make).', 'Tham số `max_keys` (0644, kiểm > 0 bằng module_param_cb) và `max_val_len` (0444).', '`depmod`; `modprobe kvselftest` tự nạp kvcore trước.', '/etc/modules-load.d/kvstore.conf và /etc/modprobe.d/kvstore.conf (max_keys=4096).', '`checkpatch.pl --strict` sạch; tag v0.2.']),
  dat=['`modprobe kvselftest` in mọi PASS.', 'Đổi max_keys = 0 qua sysfs bị từ chối với lỗi EINVAL.'],
  hoi=[('modprobe biết nạp kvcore trước kvselftest nhờ đâu?', 'Nhờ modules.dep do depmod sinh ra từ các ký hiệu mà mỗi module dùng và xuất.'),
       ('Tham số 0644 bị root đổi khi module đang dùng ở luồng khác thì cần gì để an toàn?', 'Đọc/ghi giá trị có đồng bộ (READ_ONCE/WRITE_ONCE hoặc khoá) và kiểm giá trị trong callback set.')],
  tk=[STYLE],
  sau='Module đã có “cơ thể”. Trước khi cho nó nhận lệnh từ người dùng, cần hiểu ai đang gọi vào nó: tiến trình và thread trong kernel — task_struct, current, và stack kernel.'),

 dict(id='4.6', gio='5', t='Tiến trình trong kernel: task_struct, tạo và kết thúc, ngữ cảnh, stack, current, duyệt danh sách tác vụ',
  noi='Phần 3 bài 3.13–3.15 tạo tiến trình và thread bằng fork/clone/pthread. Bài này nhìn từ phía kernel: chúng được biểu diễn bằng task_struct, tạo bằng copy-on-write, thread chỉ là task chia sẻ tài nguyên.',
  mt=['Giải thích task_struct, trạng thái tiến trình, cây tiến trình; fork, copy-on-write, kernel thread; kết thúc tiến trình.', 'Phân biệt ngữ cảnh tiến trình và ngữ cảnh ngắt; stack người dùng và stack kernel.', 'Dùng current và duyệt danh sách tác vụ an toàn (RCU) trong module.'],
  doc=[('LKD', 'Ch.3: Process Management', 50, 67), ('LKP', 'Ch.6: Kernel Internals Essentials – Processes and Threads', 439, 512)],
  kt=[('Lý thuyết (LKD)', [
        ('Tiến trình là chương trình đang chạy cùng tài nguyên; thread là đơn vị lập lịch.', 'LKD 50'),
        ('Mô tả tiến trình task_struct, cấp phát qua slab, PID, trạng thái (TASK_RUNNING, INTERRUPTIBLE, UNINTERRUPTIBLE...), ngữ cảnh, cây tiến trình.', 'LKD 51'),
        ('Tạo tiến trình: copy-on-write, fork qua clone() → do_fork/kernel_clone.', 'LKD 58'),
        ('Thread trong Linux là tiến trình chia sẻ tài nguyên (cờ clone); kernel thread.', 'LKD 60'),
        ('Kết thúc: do_exit, xoá mô tả, cha mồ côi và reparent.', 'LKD 63')]),
      ('Thực hành (LKP)', [
        ('Ngữ cảnh tiến trình và ngữ cảnh ngắt.', 'LKP 441'),
        ('Không gian địa chỉ ảo của tiến trình; tổ chức tiến trình, thread và stack (mỗi thread có stack người dùng và stack kernel 16 KB trên x86_64).', 'LKP 444; LKP 449'),
        ('Truy cập task_struct qua current; dùng các helper thay vì truy cập trực tiếp.', 'LKP 478; LKP 488'),
        ('Duyệt danh sách tác vụ (for_each_process, for_each_thread) dưới rcu_read_lock.', 'LKP 498')])],
  hd=['Chạy `ch6/countem.sh`, `ch6/current_affairs`, `ch6/foreach/prcs_showall`, `thrd_showall`.', '`cat /proc/$$/stack` (root) và `ls /proc/$$/task`.', 'Xem `struct task_struct` trên elixir.bootlin.com cho bản 6.1 và đếm sơ bộ số trường.', '`sudo bpftrace -e \'kprobe:kernel_clone { @[comm] = count(); }\'` trong 10 giây.'],
  lab=dict(ten='Chủ sở hữu khoá và lệnh WHO',
           buoc=['Mỗi lần kv_put ghi lại chủ sở hữu (`current->tgid`, `current->comm` qua get_task_comm).', 'Thêm WARN_ON(!in_task()) ở đường ghi.', 'Thêm hàm liệt kê tiến trình còn sống đang sở hữu khoá (duyệt for_each_process dưới rcu_read_lock, đối chiếu tgid) và đếm khoá mồ côi; tạm in ra dmesg khi nạp kvselftest (giao diện người dùng có ở 4.9).', 'Trên nhánh thử: bỏ rcu_read_lock, chạy vòng lặp sinh/chết tiến trình và quan sát cảnh báo của kernel debug (RCU lockdep).', 'Ghi vào NHATKY so sánh khái niệm của LKD 2.6.34 với mã 6.1 (vd do_fork → kernel_clone).']),
  dat=['Khoá mồ côi được nhận diện đúng sau khi tiến trình chủ chết.', 'NHATKY có ít nhất ba điểm API đã đổi so với LKD.'],
  hoi=[('Stack kernel chỉ ~16 KB ràng buộc cách viết code thế nào?', 'Không đệ quy sâu, không mảng cục bộ lớn; cấp phát động cho bộ đệm lớn.'),
       ('Vì sao duyệt danh sách tiến trình chỉ cần rcu_read_lock?', 'Danh sách được cập nhật theo kiểu RCU: người đọc không chặn người viết, task bị xoá chỉ được giải phóng sau grace period.')],
  sau='Biết ai gọi vào kernel rồi; bài sau xem họ gọi vào bằng cách nào: system call — ranh giới bạn đã dùng suốt Phần 3 — được hiện thực ra sao.'),

 dict(id='4.7', gio='4', t='System call bên trong kernel: bảng syscall, trình xử lý, ngữ cảnh — tự thêm một syscall',
  noi='Phần 3 bài 3.1 mô tả syscall từ phía người dùng. Bài này đi theo đường đó vào kernel, rồi làm bài lab kinh điển của các khoá kernel: thêm một system call vào kernel của bạn.',
  mt=['Giải thích API, POSIX, thư viện C và vai trò của syscall.', 'Mô tả trình xử lý syscall, số syscall, truyền tham số, kiểm tra tham số và ngữ cảnh syscall.', 'Thêm, build và gọi một syscall mới; biết vì sao thực tế nên tránh thêm syscall.'],
  doc=[('LKD', 'Ch.5: System Calls', 96, 111)],
  kt=[('Khái niệm', [
        ('Syscall là lớp giữa phần cứng và tiến trình người dùng; API ↔ POSIX ↔ thư viện C.', 'LKD 96; LKD 97'),
        ('Mỗi syscall có số định danh cố định (không bao giờ dùng lại); hiệu năng của syscall trên Linux.', 'LKD 98')]),
      ('Trình xử lý', [
        ('Chuyển vào kernel bằng lệnh bẫy (trên x86_64 là `syscall`), tra bảng sys_call_table; truyền tham số qua thanh ghi.', 'LKD 100')]),
      ('Hiện thực', [
        ('Viết syscall: mục đích rõ, tham số đơn giản, kiểm tra mọi tham số; copy_from_user/copy_to_user; kiểm quyền bằng capable().', 'LKD 101'),
        ('Ngữ cảnh syscall là ngữ cảnh tiến trình: được ngủ, current hợp lệ; các bước đăng ký syscall; vì sao không nên thêm syscall (dùng thiết bị, sysfs, ioctl...).', 'LKD 105')])],
  hd=['`strace -e trace=getpid ./a.out` và `ausyscall --dump | head` (hoặc xem arch/x86/entry/syscalls/syscall_64.tbl).', 'Tìm `SYSCALL_DEFINE3(read` trong fs/read_write.c.', '`sudo perf trace -s -- ls` để thấy thời gian từng syscall.', '`sudo bpftrace -e \'tracepoint:raw_syscalls:sys_enter { @[args->id] = count(); }\'` 5 giây.'],
  lab=dict(ten='Syscall kvinfo và lựa chọn giao diện cho kvstore',
           buoc=['Trên nhánh git riêng của mã nguồn kernel, thêm syscall `kvinfo(char __user *buf, size_t len)` trả chuỗi thông tin kernel (phiên bản, số CPU) vào bộ đệm người dùng; đăng ký trong syscall_64.tbl và SYSCALL_DEFINE2.', 'Kiểm tham số: len quá lớn → -EINVAL; buf sai → -EFAULT (dùng copy_to_user).', 'Build, cài, khởi động; gọi bằng `syscall(SYS_kvinfo_số, buf, n)` từ chương trình C.', 'Ghi vào NHATKY vì sao kvstore sẽ dùng thiết bị ký tự chứ không dùng syscall riêng (LKD tr.105–110).', 'Gỡ thay đổi khỏi kernel chính (giữ nhánh) để không làm bẩn các bài sau.']),
  dat=['Gọi syscall với con trỏ NULL trả -EFAULT, không Oops.', 'strace hiện syscall mới (dạng syscall_0x...).'],
  hoi=[('Vì sao kernel không được dereference trực tiếp con trỏ người dùng?', 'Con trỏ có thể trỏ sai, trỏ vào kernel, hoặc trang chưa có; copy_*_user kiểm tra và xử lý lỗi trang an toàn (và SMAP chặn truy cập trực tiếp).'),
       ('Vì sao số syscall đã gỡ không được tái sử dụng?', 'Chương trình cũ biên dịch sẵn với số đó sẽ gọi nhầm syscall mới — phá vỡ ABI.')],
  tk=[('Adding a New System Call (tài liệu kernel)', 'https://docs.kernel.org/process/adding-syscalls.html')],
  sau='Có đường vào kernel rồi. Bài sau trang bị cho phía bên trong: các cấu trúc dữ liệu chuẩn của kernel mà kvstore sẽ dùng — danh sách, hàng đợi, ánh xạ, cây.'),

 dict(id='4.8', gio='4', t='Cấu trúc dữ liệu của kernel: list_head, kfifo, idr, rbtree, hashtable',
  noi='kvstore v0.2 lưu trong mảng cố định — tạm bợ. Trước khi viết bảng thật, học bộ cấu trúc dữ liệu chung của kernel: mọi hệ con dùng chúng, và kvstore cũng sẽ dùng.',
  mt=['Dùng danh sách liên kết vòng kép (list_head) với container_of và các macro duyệt.', 'Dùng kfifo, idr, rbtree; biết hashtable.h.', 'Chọn cấu trúc theo độ phức tạp thuật toán và mẫu truy cập.'],
  doc=[('LKD', 'Ch.6: Kernel Data Structures', 112, 139)],
  kt=[('Danh sách', [
        ('Danh sách của kernel nhúng nút (list_head) vào struct dữ liệu; container_of lấy lại struct từ nút.', 'LKD 112'),
        ('Thêm, xoá, di chuyển, duyệt (list_for_each_entry, bản _safe khi xoá trong lúc duyệt).', 'LKD 112')]),
      ('Hàng đợi, ánh xạ, cây', [
        ('kfifo: hàng đợi vòng có kích thước luỹ thừa 2, enqueue/dequeue byte hoặc bản ghi.', 'LKD 123'),
        ('Ánh xạ idr: cấp số nguyên duy nhất và ánh xạ số → con trỏ (nay có xarray thay thế).', 'LKD 127'),
        ('Cây đỏ-đen rbtree: tự cân bằng, người dùng tự viết hàm tìm và chèn.', 'LKD 130')]),
      ('Chọn cấu trúc', [
        ('Khi nào dùng cấu trúc nào; độ phức tạp O lớn và những điều nó che giấu.', 'LKD 135; LKD 136')])],
  hd=['Đọc include/linux/list.h: list_add, list_del, list_for_each_entry_safe.', 'Viết module thử tạo 10 phần tử trong list_head, xoá phần tử chẵn trong lúc duyệt.', 'Module thử kfifo: đẩy 100 số, lấy ra 50.', 'Module thử rbtree sắp xếp 1.000 số ngẫu nhiên (get_random_u32).', 'Đọc include/linux/hashtable.h: DEFINE_HASHTABLE, hash_add, hash_for_each_possible.'],
  lab=dict(ten='Nhật ký thao tác và lệnh RANGE',
           buoc=['Thêm vào kvcore một kfifo chứa 64 thao tác gần nhất (loại, khoá rút gọn, thời gian ktime_get_ns) — dùng ở bài 4.10 để phơi ra debugfs.', 'Giữ thêm một rbtree sắp theo khoá để hỗ trợ lệnh `RANGE a z` (liệt kê khoá trong khoảng) — song song với mảng cũ.', 'Chưa có đồng bộ: ghi vào NHATKY mọi chỗ có thể tranh chấp (sẽ sửa ở 4.25–4.27).', 'kvselftest thêm test cho RANGE và cho kfifo khi tràn.']),
  dat=['Test RANGE đúng với 1.000 khoá ngẫu nhiên.', 'Xoá phần tử khi đang duyệt dùng bản _safe; KASAN không báo lỗi.'],
  hoi=[('Vì sao kernel nhúng list_head vào struct thay vì struct chứa con trỏ dữ liệu?', 'Một kiểu danh sách chung cho mọi loại dữ liệu, không cần cấp phát nút riêng, một đối tượng có thể nằm trên nhiều danh sách.'),
       ('Bảng băm và rbtree: kvstore nên dùng cái nào cho GET, cái nào cho RANGE?', 'Bảng băm cho GET O(1) trung bình; rbtree cho RANGE vì giữ thứ tự (O(log n) + k).')],
  sau='Cấu trúc dữ liệu đã có; giờ mở cửa cho người dùng: thiết bị ký tự /dev/kvstore. Và để hiểu read/write của bạn được gọi thế nào, học VFS — tầng đứng sau mọi file.'),

 dict(id='4.9', gio='5', t='Thiết bị ký tự misc và VFS: file_operations, copy_to/from_user — /dev/kvstore',
  noi='Phần 3 bài 3.2 gọi open/read/write trên file thường; bài 3.8 thấy VFS là tầng chung. Bài này đứng ở phía bên kia: hiện thực file_operations để chính module của bạn nhận các lời gọi đó.',
  mt=['Giải thích bốn đối tượng VFS: superblock, inode, dentry, file và các bảng thao tác.', 'Viết driver misc với open/read/write/release, dữ liệu riêng theo file mở.', 'Chép dữ liệu an toàn giữa người dùng và kernel; nhận diện lỗi bảo mật thường gặp trong driver.'],
  doc=[('LKD', 'Ch.13: The Virtual Filesystem', 288, 315), ('LKP2', 'Ch.1: Writing a Simple misc Character Device Driver', 25, 68)],
  kt=[('VFS (LKD)', [
        ('VFS cho mọi hệ thống file một giao diện chung; lớp trừu tượng và mô hình hệ thống file Unix.', 'LKD 288; LKD 289; LKD 290'),
        ('Bốn đối tượng và bảng thao tác: super_operations, inode_operations, dentry_operations, file_operations.', 'LKD 292; LKD 293; LKD 297; LKD 302; LKD 306'),
        ('file_operations: read, write, llseek, unlocked_ioctl, mmap, open, release, poll...', 'LKD 307'),
        ('Cấu trúc gắn với hệ thống file và với tiến trình (files_struct, fs_struct).', 'LKD 312; LKD 313')]),
      ('Driver misc (LKP2)', [
        ('Thiết bị ký tự, số major/minor; khung misc giúp đăng ký nhanh (major 10, minor động).', 'LKP2 27'),
        ('copy_to_user/copy_from_user: trả số byte KHÔNG chép được; kiểm độ dài trước.', 'LKP2 47'),
        ('Ví dụ driver giữ “bí mật”: mỗi file mở có dữ liệu riêng qua file->private_data.', 'LKP2 50'),
        ('Vấn đề và bảo mật: tràn bộ đệm, lộ thông tin kernel, sai kiểm tra độ dài.', 'LKP2 58')])],
  hd=['Chạy `ch1/miscdrv`, `miscdrv_rdwr` và `bad_miscdrv` của LKP2; đọc báo cáo khi chạy bản lỗi.', '`ls -l /dev/` với thiết bị mới; `cat /sys/class/misc/<ten>/dev`.', 'strace `cat /dev/<ten>` để thấy read lặp tới khi trả 0.', 'Đọc file_operations của /dev/null (drivers/char/mem.c).'],
  lab=dict(ten='kvstore v0.3a: /dev/kvstore',
           buoc=['Đăng ký thiết bị misc `kvstore` (mode 0666 qua `.mode` hoặc quy tắc udev).', 'write nhận một dòng lệnh văn bản `SET k v`, `GET k`, `DEL k`, `RANGE a b`; read trả kết quả của lệnh gần nhất, lưu theo từng file mở trong private_data (cấp ở open, giải phóng ở release).', 'Kiểm độ dài khoá/giá trị trước khi chép; dùng memdup_user_nul hoặc copy_from_user có giới hạn.', 'Test: `exec 3<>/dev/kvstore; echo "SET a 1" >&3; echo "GET a" >&3; cat <&3`; test C gửi lệnh 1 MB và lệnh rỗng: không treo, không tràn, KASAN sạch.', 'kvctl (Phần 3) thêm backend `-k` dùng /dev/kvstore với cùng giao diện set/get/del.']),
  dat=['`kvctl -k set a 1 && kvctl -k get a` in 1.', 'Hai tiến trình mở thiết bị cùng lúc không thấy kết quả của nhau.'],
  hoi=[('Vì sao copy_from_user trả số byte chưa chép thay vì mã lỗi?', 'Vùng nhớ người dùng có thể hợp lệ một phần; driver biết chép được bao nhiêu và thường trả -EFAULT nếu khác 0.'),
       ('Vì sao lưu kết quả trong private_data thay vì biến toàn cục?', 'Biến toàn cục bị mọi tiến trình chia sẻ; kết quả của người này sẽ lộ hoặc bị đè bởi người khác.')],
  tk=[LKP2_REPO],
  sau='/dev/kvstore nhận lệnh rồi. Nhưng thống kê, cấu hình và gỡ lỗi không nên đi qua cùng kênh đó. Bài sau học các kênh còn lại: procfs, sysfs (mô hình thiết bị), debugfs.'),

 dict(id='4.10', gio='4', t='Kênh giao tiếp user↔kernel: procfs, sysfs và mô hình thiết bị, debugfs',
  noi='Phần 2 bài 2.1 đọc /sys và /proc như người dùng. Giờ bạn tạo các mục trong đó. Mỗi hệ thống file ảo có mục đích riêng; dùng sai là vi phạm quy ước của kernel.',
  mt=['Tạo file procfs bằng seq_file.', 'Giải thích mô hình thiết bị (kobject, ktype, kset) và tạo thuộc tính sysfs.', 'Tạo file debugfs cho thông tin gỡ lỗi; chọn đúng kênh cho từng loại thông tin.'],
  doc=[('LKD', 'Ch.17 (phần Device Model, sysfs)', 375, 389), ('LKP2', 'Ch.2: procfs, sysfs, debugfs', 69, 112)],
  kt=[('Mô hình thiết bị (LKD)', [
        ('kobject, ktype, kset, đếm tham chiếu (kref); mô hình thiết bị là cây đối tượng xuất ra sysfs.', 'LKD 375'),
        ('sysfs: kobject thành thư mục, thuộc tính thành file; quy ước một giá trị mỗi file; uevent tới udev.', 'LKD 382')]),
      ('Ba kênh (LKP2)', [
        ('Các cách giao tiếp giữa người dùng và kernel.', 'LKP2 70'),
        ('procfs: thông tin tiến trình và hệ thống; tạo mục bằng proc_create + seq_file; không nên thêm mục mới bừa bãi.', 'LKP2 71'),
        ('sysfs: thuộc tính của đối tượng thiết bị, một giá trị mỗi file, là ABI ổn định.', 'LKP2 86'),
        ('debugfs: cho nhà phát triển, không phải ABI, có helper tạo file nhanh (u32, blob, bool).', 'LKP2 98')])],
  hd=['Chạy `ch2/procfs_simple_intf`, `sysfs_simple_intf`, `debugfs_simple_intf`.', '`ls /sys/kernel/`; `cat /sys/module/kvcore/parameters/max_keys`.', '`mount | grep debugfs`; `ls /sys/kernel/debug | head`.', 'Đọc Documentation/filesystems/sysfs.rst phần quy tắc.'],
  lab=dict(ten='Thống kê, cấu hình và gỡ lỗi của kvstore',
           buoc=['`/proc/kvstore/stats` (seq_file): số khoá, số lệnh SET/GET/DEL, số lần trượt, số khoá mồ côi.', '`/sys/kernel/kvstore/nkeys` (chỉ đọc) và `max_keys` (ghi được, thay tham số module) bằng kobject_create_and_add + attribute group.', '`/sys/kernel/debug/kvstore/dump` liệt kê mọi khoá–giá trị (seq_file); `oplog` in kfifo 64 thao tác của bài 4.8.', 'Gỡ sạch mọi mục khi rmmod (kiểm bằng nạp/gỡ 50 lần).', 'Ghi vào NHATKY bảng: thông tin — kênh — lý do.']),
  dat=['Nạp/gỡ 50 lần không để lại mục nào trong /proc, /sys, debugfs.', 'Không có thông tin “nhiều giá trị” nào trong sysfs.'],
  hoi=[('Vì sao không đặt toàn bộ bảng khoá–giá trị vào sysfs?', 'sysfs là một giá trị mỗi file và là ABI ổn định; dữ liệu lớn và thay đổi cấu trúc thuộc về debugfs hoặc thiết bị.'),
       ('debugfs có được dùng làm giao diện cho người dùng cuối không?', 'Không: không có bảo đảm ổn định và thường chỉ root đọc được; nhiều hệ thống production tắt nó.')],
  sau='Còn hai kênh: netlink (giao tiếp kiểu socket, có thông báo bất đồng bộ) và ioctl (lệnh có kiểu cho thiết bị). Bài sau thêm ioctl cho kvstore và hoàn thành v0.3.'),

 dict(id='4.11', gio='3', t='netlink và ioctl; so sánh các kênh — kvstore v0.3',
  noi='Với procfs/sysfs/debugfs (4.10) và read/write (4.9), kvstore đã nói chuyện được với người dùng. Bài này thêm hai kênh còn lại và so sánh tất cả để lựa chọn có lý do.',
  mt=['Viết giao tiếp netlink giữa module và chương trình người dùng.', 'Định nghĩa mã ioctl đúng chuẩn (_IO, _IOR, _IOW, _IOWR) và hiện thực unlocked_ioctl.', 'So sánh sáu kênh giao tiếp theo tiêu chí.'],
  doc=[('LKP2', 'Ch.2: netlink, ioctl, so sánh các cách giao tiếp', 113, 135)],
  kt=[('netlink', [
        ('netlink là socket họ AF_NETLINK giữa người dùng và kernel; song công, có multicast, bất đồng bộ; nền của iproute2.', 'LKP2 113')]),
      ('ioctl', [
        ('ioctl cho lệnh điều khiển thiết bị; mã ioctl mã hoá loại (magic), số, hướng và kích thước; hiện thực unlocked_ioctl.', 'LKP2 123')]),
      ('So sánh', [
        ('Bảng so sánh: dễ hiện thực, hiệu năng, phù hợp cho dữ liệu nào, có là ABI ổn định không.', 'LKP2 131')])],
  hd=['Chạy `ch2/ioctl_intf` và `ch2/netlink_simple_intf`.', '`strace -e ioctl ip link` để thấy netlink thay vì ioctl.', 'Đọc Documentation/userspace-api/ioctl/ioctl-number.rst.'],
  lab=dict(ten='ioctl và hoàn tất v0.3',
           buoc=['`kmod/kvstore_ioctl.h` dùng chung với không gian người dùng: KV_IOC_CLEAR (_IO), KV_IOC_COUNT (_IOR int), KV_IOC_SETMAX (_IOW int, cần CAP_SYS_ADMIN).', 'Hiện thực unlocked_ioctl; trả -ENOTTY với mã lạ.', 'kvctl -k thêm `count`, `clear`, `setmax`; `kvctl -k bench` chạy được (cùng tham số như Phần 3).', 'Viết `test/tich-hop.sh` chạy cùng bộ test với kvd (Phần 3) và kvstore, so kết quả.', 'Tag v0.3.']),
  dat=['Bộ test tích hợp cho cùng kết quả trên kvd và kvstore.', 'setmax bởi người thường trả -EPERM.'],
  hoi=[('Vì sao mã ioctl mang hướng và kích thước?', 'Để kernel và công cụ (strace) biết cách chép dữ liệu, và để phát hiện sai lệch kích thước struct giữa hai phía.'),
       ('Khi nào netlink tốt hơn ioctl?', 'Khi kernel cần chủ động gửi thông báo cho người dùng, nhiều người nghe (multicast), hoặc thông điệp có cấu trúc mở rộng được.')],
  sau='kvstore đã có giao diện đầy đủ, nhưng bộ nhớ của nó vẫn là mảng cố định. Nhóm bài tiếp theo là bộ nhớ, bắt đầu với bức tranh lớn: không gian địa chỉ của tiến trình và của kernel.'),
]

from p4b_kernel import LESSONS as _B
LESSONS = LESSONS + _B
