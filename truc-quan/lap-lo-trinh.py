# -*- coding: utf-8 -*-
"""Sinh truc-quan/LO-TRINH.md: lộ trình các trang trực quan, bám đúng giáo án 13 môn trong nguon-giao-an/.

Mỗi môn của giáo án là một CHƯƠNG. Mỗi trang trực quan gom 1–3 ngày học liền mạch.
Script KIỂM PHỦ: mỗi ngày trong giáo án phải thuộc đúng một trang, không sót, không trùng.
Mục "Nội dung phải có" lấy tự động từ mục lục PDF (toc.json) trong đúng các trang sách mà ngày đó đọc,
để khi làm trang không bỏ sót mục nào của sách.

Chạy:  python -X utf8 truc-quan/lap-lo-trinh.py
"""
import os, sys, json, importlib
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'nguon-giao-an')
sys.path.insert(0, SRC)
import common  # noqa: E402

# Trang đã làm xong (slug -> file html)
DONE = {'ker-thay-trang': 'page-replacement.html'}

# (môn, slug, tên trang, các ngày của giáo án (đánh số từ 1))
PAGES = [
 ('LIN', 'lin-shell', 'Shell: mở rộng, chuyển hướng, ống và quyền', [1, 2]),
 ('LIN', 'lin-cong-cu', 'Tiến trình, đĩa, mạng và xử lý văn bản trên dòng lệnh', [3, 4, 5]),

 ('SYS', 'sys-tu-ma-den-tien-trinh', 'Từ hello.c tới tiến trình đang chạy', [1]),
 ('SYS', 'sys-bieu-dien-so', 'Bit, byte, endian và số bù hai', [2]),
 ('SYS', 'sys-assembly', 'Mã máy x86-64: thanh ghi, rẽ nhánh, ngăn xếp gọi hàm', [3, 4, 5]),
 ('SYS', 'sys-tran-bo-dem', 'Căn chỉnh struct và tràn bộ đệm', [6]),
 ('SYS', 'sys-cache', 'Phân cấp bộ nhớ và cache', [7, 8]),
 ('SYS', 'sys-lien-ket', 'Liên kết, tái định vị và nạp chương trình', [9]),
 ('SYS', 'sys-tien-trinh', 'Ngoại lệ, fork, exec, wait', [10, 11, 12]),
 ('SYS', 'sys-tin-hieu', 'Tín hiệu', [13]),
 ('SYS', 'sys-dich-dia-chi', 'Bộ nhớ ảo: dịch địa chỉ từ đầu đến cuối', [14]),
 ('SYS', 'sys-mmap-malloc', 'mmap và bộ cấp phát động (malloc)', [15, 16]),
 ('SYS', 'sys-io', 'File descriptor, I/O và bộ đệm', [17, 18]),
 ('SYS', 'sys-ong-fifo', 'Ống (pipe) và FIFO', [19]),
 ('SYS', 'sys-luong-khoa', 'Luồng, biến chia sẻ, mutex và semaphore', [20, 21]),
 ('SYS', 'sys-io-khong-chan', 'I/O không chặn: select, poll, epoll; socket UNIX', [22, 23]),

 ('KER', 'ker-tien-trinh-lap-lich', 'Chuyển ngữ cảnh và lập lịch MLFQ', [1]),
 ('KER', 'ker-phan-trang-tlb', 'Phân trang, TLB và bảng trang nhiều cấp', [2, 4]),
 ('KER', 'ker-thay-trang', 'Thay trang (Page Replacement)', [3]),
 ('KER', 'ker-khoa', 'Khoá: phần cứng, spinlock, cấu trúc đồng thời', [5]),
 ('KER', 'ker-cv-semaphore', 'Biến điều kiện, semaphore và lỗi đồng thời', [6]),
 ('KER', 'ker-bay-ngat', 'Bẫy, ngắt và xử lý trì hoãn', [7, 11]),
 ('KER', 'ker-cfs', 'Lập lịch CFS của Linux', [8, 9]),
 ('KER', 'ker-syscall', 'Lời gọi hệ thống và cấu trúc dữ liệu kernel', [10]),
 ('KER', 'ker-dong-bo-kernel', 'Đồng bộ trong kernel', [12]),
 ('KER', 'ker-thoi-gian', 'Thời gian và hẹn giờ trong kernel', [13]),
 ('KER', 'ker-bo-nho-kernel', 'Bộ nhớ trong kernel và page cache', [14, 16]),
 ('KER', 'ker-quan-sat', 'Quan sát kernel sống: perf, ftrace, bpftrace', [15]),
 ('KER', 'ker-he-thong-file', 'Hệ thống file: inode, thư mục, FFS', [17, 19]),
 ('KER', 'ker-journaling', 'Sập máy: fsck, journaling, log-structured', [18]),
 ('KER', 'ker-vfs-block', 'VFS và lớp block', [20]),
 ('KER', 'ker-khoi-dong', 'Module, dựng kernel và quá trình khởi động', [21, 22]),

 ('NET', 'net-tre-phan-tang', 'Độ trễ, băng thông và mô hình phân tầng', [1]),
 ('NET', 'net-ip-subnet-arp', 'Địa chỉ IP, mạng con và ARP', [2, 3]),
 ('NET', 'net-icmp-traceroute', 'ICMP, ping và traceroute', [4, 5]),
 ('NET', 'net-dinh-tuyen', 'Định tuyến tĩnh và động', [6]),
 ('NET', 'net-udp', 'UDP và phân mảnh IP', [7]),
 ('NET', 'net-dns', 'DNS', [8]),
 ('NET', 'net-tcp-ket-noi', 'TCP: bắt tay, đóng kết nối, TIME_WAIT', [9, 10]),
 ('NET', 'net-tcp-du-lieu', 'TCP: cửa sổ trượt, Nagle, ACK trễ', [11]),
 ('NET', 'net-tcp-tac-nghen', 'TCP: truyền lại, tắc nghẽn và BDP', [12, 13, 14]),
 ('NET', 'net-tls', 'TLS', [15]),
 ('NET', 'net-http-hieu-nang', 'HTTP/1.x, HTTP/2, HTTP/3', [16, 17, 18]),
 ('NET', 'net-socket-api', 'Socket API: client và server TCP', [19, 20]),
 ('NET', 'net-select-poll', 'Ghép kênh I/O và tuỳ chọn socket', [21, 22]),
 ('NET', 'net-kien-truc-server', 'Kiến trúc server và mạng trong Go', [23, 24]),
 ('NET', 'net-netfilter', 'netfilter, NAT, conntrack, tc', [25]),

 ('PRO', 'pro-lien-ket', 'Liên kết tĩnh và động', [1, 2, 3]),
 ('PRO', 'pro-http-thong-diep', 'HTTP: URL và thông điệp', [4, 5]),
 ('PRO', 'pro-http-ket-noi-proxy', 'HTTP: kết nối, máy chủ web và proxy', [6, 7]),
 ('PRO', 'pro-http-cache', 'Cache HTTP', [8]),
 ('PRO', 'pro-http-cookie', 'Cookie, xác thực và thương lượng nội dung', [9, 10]),
 ('PRO', 'pro-can-bang-tai', 'Chuyển hướng và cân bằng tải', [11]),
 ('PRO', 'pro-ma-doi-xung', 'Mật mã đối xứng và chế độ mã khối', [12, 13]),
 ('PRO', 'pro-bam-khoa-cong-khai', 'Hàm băm, MAC, khoá công khai, Diffie-Hellman', [14, 15]),
 ('PRO', 'pro-kerberos-pki', 'KDC, Kerberos và PKI', [16]),
 ('PRO', 'pro-phien-an-toan', 'Thiết lập phiên an toàn: IPsec, TLS, SSH', [17, 18]),

 ('GOL', 'gol-kieu', 'Kiểu dữ liệu và khai báo trong Go', [1]),
 ('GOL', 'gol-slice-map', 'Slice, map và struct bên trong', [2]),
 ('GOL', 'gol-ham-con-tro', 'Hàm, con trỏ và phương thức', [3, 4]),
 ('GOL', 'gol-interface', 'Interface, nhúng và lỗi', [5]),
 ('GOL', 'gol-generics-module', 'Generics, module và công cụ Go', [6, 7]),
 ('GOL', 'gol-goroutine-channel', 'Goroutine và channel', [8]),
 ('GOL', 'gol-bo-lap-lich', 'Bộ lập lịch Go và mẫu đồng thời', [9]),
 ('GOL', 'gol-context', 'context và huỷ bỏ', [10]),
 ('GOL', 'gol-thu-vien-kiem-thu', 'Thư viện chuẩn và kiểm thử', [11, 12]),
 ('GOL', 'gol-profiling', 'Đo hiệu năng và profiling', [13]),
 ('GOL', 'gol-he-dieu-hanh-gc', 'Go với hệ điều hành; bộ gom rác', [14, 15]),
 ('GOL', 'gol-reflection', 'Reflection, unsafe, cgo', [16]),
 ('GOL', 'gol-web-grpc', 'net/http, REST, gRPC và mini-dự án', [17, 18, 19]),

 ('CON', 'con-capability', 'Lời gọi hệ thống, quyền và capability', [1]),
 ('CON', 'con-cgroup', 'cgroup v2', [2]),
 ('CON', 'con-namespace', 'Namespace và dựng container bằng tay', [3]),
 ('CON', 'con-anh-lop', 'Ảnh container, lớp file và Dockerfile', [4, 5]),
 ('CON', 'con-chuoi-cung-ung', 'Chuỗi cung ứng và lỗ hổng trong ảnh', [6]),
 ('CON', 'con-co-lap', 'Tăng cường cô lập và thoát container', [7]),
 ('CON', 'con-mang', 'Mạng container', [8]),
 ('CON', 'con-bi-mat-runtime', 'Bí mật và bảo vệ lúc chạy', [9]),
 ('CON', 'con-du-lieu-compose', 'Dữ liệu bền và Compose', [10]),
 ('CON', 'con-mtls-runtime', 'mTLS và mini-runtime bằng Go', [11, 12]),

 ('K8S', 'k8s-pod', 'Kubernetes là gì; kubectl và Pod', [1, 2]),
 ('K8S', 'k8s-suc-khoe', 'Thăm dò sức khoẻ, tài nguyên và nhãn', [3]),
 ('K8S', 'k8s-deployment', 'ReplicaSet và Deployment', [4]),
 ('K8S', 'k8s-service', 'Service, khám phá dịch vụ, Ingress', [5]),
 ('K8S', 'k8s-daemonset-job', 'DaemonSet và Job', [6]),
 ('K8S', 'k8s-luu-tru', 'Volume, PersistentVolume, cấu hình', [7]),
 ('K8S', 'k8s-bao-mat', 'Bảo mật Pod, chính sách, phá hỏng có chủ đích', [8, 12]),
 ('K8S', 'k8s-ben-trong', 'Control plane, etcd, kubelet', [9]),
 ('K8S', 'k8s-statefulset-api', 'StatefulSet và lập trình với API', [10, 11]),

 ('DBS', 'dbs-hai-ho-luu-tru', 'Hai họ cấu trúc lưu trữ', [1, 2]),
 ('DBS', 'dbs-btree', 'B-tree và định dạng trang', [3, 4]),
 ('DBS', 'dbs-buffer', 'Bộ đệm và phục hồi', [5]),
 ('DBS', 'dbs-wal', 'WAL trong PostgreSQL', [6]),
 ('DBS', 'dbs-btree-dong-thoi', 'Đồng thời trong B-tree và các biến thể', [7]),
 ('DBS', 'dbs-lsm', 'LSM tree', [8]),
 ('DBS', 'dbs-co-lap', 'Mức cô lập, 2PL và SSI', [9, 10]),
 ('DBS', 'dbs-mvcc', 'MVCC: tuple và ảnh chụp', [11]),
 ('DBS', 'dbs-vacuum', 'HOT, vacuum và đóng băng', [12, 13]),
 ('DBS', 'dbs-khoa', 'Khoá trong PostgreSQL', [14, 15]),
 ('DBS', 'dbs-thong-ke-quet', 'Thống kê, quét bảng và quét chỉ mục', [16, 17]),
 ('DBS', 'dbs-phep-noi', 'Phép nối, sắp xếp và chỉ mục băm', [18, 19]),
 ('DBS', 'dbs-btree-pg', 'Chỉ mục B-tree của PostgreSQL', [20]),
 ('DBS', 'dbs-du-an', 'Dự án: CSDL nhỏ bằng Go', [21, 22]),

 ('DIS', 'dis-tong-quan', 'Hệ phân tán: mục tiêu và kiến trúc', [1, 2]),
 ('DIS', 'dis-truyen-thong', 'Mô hình hệ thống và truyền thông', [3]),
 ('DIS', 'dis-loi-tung-phan', 'Lỗi từng phần, đồng hồ và độ tin cậy', [4]),
 ('DIS', 'dis-leader-follower', 'Nhân bản lãnh đạo-đi theo', [5]),
 ('DIS', 'dis-do-tre-nhan-ban', 'Độ trễ nhân bản và mô hình nhất quán', [6]),
 ('DIS', 'dis-quorum', 'Giao thức nhất quán và quorum', [7]),
 ('DIS', 'dis-dong-ho-logic', 'Đồng hồ logic', [8]),
 ('DIS', 'dis-bau-cu', 'Loại trừ tương hỗ và bầu cử', [9]),
 ('DIS', 'dis-tuyen-tinh-hoa', 'Tuyến tính hoá và thứ tự', [10]),
 ('DIS', 'dis-2pc-dong-thuan', 'Giao dịch phân tán và đồng thuận', [11]),
 ('DIS', 'dis-raft', 'Raft: bầu cử và nhân bản nhật ký', [12, 13, 14]),
 ('DIS', 'dis-chiu-loi', 'Chịu lỗi, truyền nhóm và khôi phục', [15]),
 ('DIS', 'dis-sharding', 'Phân vùng và anti-entropy', [16]),
 ('DIS', 'dis-crdt', 'Nhất quán cuối cùng và CRDT', [17]),
 ('DIS', 'dis-du-an', 'Dự án: KV nhân bản chịu cắt mạng', [18, 19]),

 ('MSA', 'msa-tich-hop', 'Bài toán tích hợp và hệ thống nhắn tin', [1, 2]),
 ('MSA', 'msa-kenh-thong-diep', 'Kênh và thông điệp', [3, 4]),
 ('MSA', 'msa-dinh-tuyen', 'Định tuyến thông điệp', [5, 6]),
 ('MSA', 'msa-diem-cuoi', 'Điểm cuối nhắn tin', [7]),
 ('MSA', 'msa-kafka-kien-truc', 'Kafka: kiến trúc và bên trong', [8, 12]),
 ('MSA', 'msa-kafka-producer', 'Kafka producer', [9]),
 ('MSA', 'msa-kafka-consumer', 'Kafka consumer và commit offset', [10, 11]),
 ('MSA', 'msa-kafka-tin-cay', 'Giao nhận tin cậy và exactly-once', [13, 14]),
 ('MSA', 'msa-phan-ra', 'Vì sao microservice và cách phân rã', [15, 16]),
 ('MSA', 'msa-giao-tiep', 'Giao tiếp giữa các dịch vụ', [17]),
 ('MSA', 'msa-saga', 'Saga', [18]),
 ('MSA', 'msa-event-sourcing', 'Aggregate và event sourcing', [19, 20]),
 ('MSA', 'msa-cqrs-gateway', 'CQRS, API composition và API gateway', [21, 22]),
 ('MSA', 'msa-giao-phan-mem', 'Giao phần mềm và tích hợp liên tục', [23, 24]),
 ('MSA', 'msa-duong-ong', 'Kiểm thử, đường ống triển khai và phát hành', [25, 26]),
 ('MSA', 'msa-observability', 'Observability, sự kiện có cấu trúc, OpenTelemetry', [27, 28, 29]),
 ('MSA', 'msa-slo', 'SLO, cảnh báo và lấy mẫu', [30, 31]),

 ('AIS', 'ais-bac-do-lon', 'Ước lượng bậc độ lớn và luật sắt của hệ ML', [1, 2]),
 ('AIS', 'ais-mo-hinh-kv', 'Kiến trúc mô hình và KV cache', [3, 4]),
 ('AIS', 'ais-tai-cong-viec', 'Tải suy luận và huấn luyện', [5]),
 ('AIS', 'ais-bo-tang-toc', 'Kiến trúc bộ tăng tốc', [6, 7]),
 ('AIS', 'ais-roofline', 'Roofline và luồng dữ liệu', [8]),
 ('AIS', 'ais-nen-mo-hinh', 'Lượng tử hoá và cắt tỉa', [9]),
 ('AIS', 'ais-toan-tu-runtime', 'Toán tử, runtime và framework', [10, 11]),
 ('AIS', 'ais-sieu-nut', 'Siêu nút và sáu chiến lược song song', [12, 13]),
 ('AIS', 'ais-huan-luyen-phan-tan', 'Huấn luyện phân tán và collective', [14, 15]),
 ('AIS', 'ais-mang-dc', 'Mạng trung tâm dữ liệu', [16, 17]),
 ('AIS', 'ais-luu-tru-ml', 'Lưu trữ cho ML', [18]),
 ('AIS', 'ais-toi-uu-suy-luan', 'Tối ưu suy luận: gộp lô, KV cache, đoán trước', [19, 20]),
 ('AIS', 'ais-suy-luan-phan-tan', 'Suy luận phân tán: tách prefill-decode', [21]),
 ('AIS', 'ais-he-thong-huan-luyen', 'Hệ thống huấn luyện và chịu lỗi', [22, 23]),
 ('AIS', 'ais-lap-lich', 'Lập lịch tài nguyên và GPU trong container', [24, 25]),
 ('AIS', 'ais-tong-ket', 'Tổng kết: dịch vụ suy luận đo được', [26]),

 ('PRF', 'prf-khai-niem', 'Hiệu năng: thuật ngữ, phương pháp, dung lượng', [1, 2, 3]),
 ('PRF', 'prf-cong-cu', 'Công cụ quan sát và hiệu năng ứng dụng', [4, 5, 6]),
 ('PRF', 'prf-cpu', 'CPU: kiến trúc, công cụ, flame graph', [7, 8]),
 ('PRF', 'prf-bo-nho', 'Bộ nhớ: khái niệm, công cụ, tinh chỉnh', [9, 10]),
 ('PRF', 'prf-he-thong-file', 'Hệ thống file dưới góc hiệu năng', [11, 12]),
 ('PRF', 'prf-dia', 'Đĩa', [13, 14]),
 ('PRF', 'prf-mang', 'Mạng dưới góc hiệu năng', [15, 16, 17]),
 ('PRF', 'prf-dam-may', 'Máy ảo, container và ảo hoá nhẹ', [18]),
 ('PRF', 'prf-benchmark', 'Benchmark', [19]),
 ('PRF', 'prf-perf-ftrace', 'perf, Ftrace, BPF và BCC', [20, 21, 22]),
 ('PRF', 'prf-bpftrace', 'bpftrace', [23]),
 ('PRF', 'prf-case-study', 'Case study từ đầu đến cuối', [24]),
]

MAX_HEADINGS = 16


def headings(book, a, z):
    """Các đề mục trong mục lục PDF nằm trong trang a..z, kèm đề mục chứa trang a."""
    toc = common.TOC.get(book, {}).get('toc') or []
    inside, before = [], None
    for lvl, title, pg in toc:
        if lvl > 3 or title.strip().lower() in ('contents', 'index'):
            continue
        if pg < a:
            before = (lvl, title, pg)
        elif pg <= z:
            inside.append((lvl, title, pg))
    if before and (not inside or inside[0][2] > a):
        inside.insert(0, before)
    return inside


def book_file(book):
    p = (common.TOC.get(book) or {}).get('path')
    return os.path.basename(p) if p else None


def main():
    subj, days = common.all_data()
    weeks, _ = common.schedule(days)
    week_of = {}
    for wi, wk in enumerate(weeks, 1):
        for c, idx in wk:
            week_of[(c, idx + 1)] = wi

    # Kiểm phủ: mỗi ngày đúng một trang
    errs, seen = [], {}
    for c, slug, _, ds in PAGES:
        for d in ds:
            if (c, d) in seen:
                errs.append(f'{c} ngày {d} nằm ở cả {seen[(c, d)]} và {slug}')
            seen[(c, d)] = slug
    for c in common.SUBJECTS:
        for d in range(1, len(days[c]) + 1):
            if (c, d) not in seen:
                errs.append(f'{c} ngày {d} ({days[c][d-1]["t"]}) chưa thuộc trang nào')
    if len({p[1] for p in PAGES}) != len(PAGES):
        errs.append('trùng slug')
    if errs:
        print('\n'.join(errs))
        sys.exit(1)

    total_days = sum(len(days[c]) for c in common.SUBJECTS)
    L = []
    L.append('# Lộ trình trang trực quan\n')
    L.append('File này do `truc-quan/lap-lo-trinh.py` sinh ra. Sửa danh sách trang trong script rồi chạy lại, đừng sửa tay.\n')
    L.append(f'- Bám đúng giáo án `giao-an-theo-mon.html`: **{len(common.SUBJECTS)} chương** (mỗi môn một chương), **{total_days} ngày học**.')
    L.append(f'- Gom thành **{len(PAGES)} trang trực quan**, mỗi trang 1–3 ngày học liền mạch, dự kiến 6–11 bước như trang Thay trang.')
    L.append(f'- Script đã kiểm: cả {total_days} ngày đều thuộc đúng một trang, không ngày nào bị sót hay trùng.')
    L.append('- "Nội dung phải có" lấy tự động từ mục lục PDF, đúng các trang sách mà giáo án giao đọc. Khi làm trang, mỗi mục phải có mặt ở ít nhất một bước.')
    L.append('- Link sách mở thẳng file PDF trong `sach/` trên ổ, đúng trang.')
    L.append('- Thứ tự làm đề xuất: theo tuần học trong giáo án (cột "Tuần").\n')

    L.append('## Tổng quan theo chương\n')
    L.append('| Chương | Môn | Ngày học | Số trang | Đã xong |')
    L.append('|---|---|---|---|---|')
    for i, c in enumerate(common.SUBJECTS, 1):
        ps = [p for p in PAGES if p[0] == c]
        L.append(f'| {i} | {c} · {subj[c]["name"]} | {len(days[c])} | {len(ps)} | {sum(p[1] in DONE for p in ps)} |')
    L.append(f'| | **Tổng** | **{total_days}** | **{len(PAGES)}** | **{sum(p[1] in DONE for p in PAGES)}** |\n')

    for i, c in enumerate(common.SUBJECTS, 1):
        ps = [p for p in PAGES if p[0] == c]
        L.append(f'## Chương {i}. {subj[c]["name"]} ({c}): {len(ps)} trang, {len(days[c])} ngày\n')
        L.append(f'{subj[c].get("goal", "")}\n')
        for j, (_, slug, title, ds) in enumerate(ps, 1):
            wk = min(week_of[(c, d)] for d in ds)
            mark = f'✅ [{DONE[slug]}]({DONE[slug]})' if slug in DONE else '⬜'
            L.append(f'### {i}.{j} {title} {mark}\n')
            L.append(f'`{slug}` · tuần {wk} · ngày ' + ', '.join(f'{c}-{d}' for d in ds) + '\n')
            for d in ds:
                day = days[c][d-1]
                L.append(f'- **{c}-{d}: {day["t"]}**')
                for r in day['r']:
                    book, label, a, z = r[0], r[1], r[2], r[3]
                    f = book_file(book)
                    if f and a:
                        L.append(f'  - Đọc [{book} tr.{a}–{z}](../sach/{quote(f)}#page={a}): {label}')
                    else:
                        L.append(f'  - Đọc {book}: {label}')
                    hs = headings(book, a, z) if a else []
                    for lvl, ht, pg in hs[:MAX_HEADINGS]:
                        L.append(f'    {"  " * max(0, lvl - 2)}- {ht} (tr.{pg})')
                    if len(hs) > MAX_HEADINGS:
                        L.append(f'    - … và {len(hs) - MAX_HEADINGS} mục nữa trong mục lục')
            L.append('')
    out = os.path.join(HERE, 'LO-TRINH.md')
    open(out, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'OK: {len(PAGES)} trang, {total_days} ngày, ghi {out}')


if __name__ == '__main__':
    main()
