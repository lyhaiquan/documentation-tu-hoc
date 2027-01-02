# Tài liệu tự học (Linux, mạng, Go, container, Kubernetes, database, hệ phân tán, AI infrastructure)

Mọi thứ nằm ở cấp ngoài cùng: các trang HTML mở thẳng bằng trình duyệt, tài liệu `.md`, và một thư mục `sach/` chứa toàn bộ PDF (không chia nhánh).

**Repo để PRIVATE.** Có sách có bản quyền, đừng đổi sang public.

## Giáo án và lộ trình

| Tệp | Nội dung |
|---|---|
| [giao-an-theo-mon.html](giao-an-theo-mon.html) | **Giáo án chính**: 185 ngày, 10 môn, 31 tuần; mỗi ngày ghi sách, chương, trang, bài thực hành |
| [khoa-hoc-linux.html](khoa-hoc-linux.html) | **Khoá học Linux** riêng: 101 bài, 5 phần (dùng → vận hành → lập trình hệ thống → kernel → hiệu năng), 8 sách Linux; mỗi bài có mục tiêu, kiến thức trích trang, bài tập có hướng dẫn, lab có tiêu chí đạt, câu hỏi có đáp án. Nguồn sinh: `nguon-khoa-linux/` |
| [lo-trinh-tong-52-tuan.html](lo-trinh-tong-52-tuan.html) | Lộ trình tổng 52 tuần |
| [lo-trinh-c.html](lo-trinh-c.html) | 55 đơn vị lập trình C |
| [lo-trinh-aws.html](lo-trinh-aws.html) | Lộ trình AWS |
| [lo-trinh-ai-infrastructure.html](lo-trinh-ai-infrastructure.html) | Lộ trình AI infrastructure chi tiết |
| [ke-hoach-vdt.html](ke-hoach-vdt.html) | Kế hoạch VDT 8 tuần |
| [ke-hoach-he-thong.html](ke-hoach-he-thong.html) | Kế hoạch 71 buổi hệ thống |
| [lo-trinh-lap-trinh-mang.html](lo-trinh-lap-trinh-mang.html), [doi-chieu-lap-trinh-mang.html](doi-chieu-lap-trinh-mang.html) | Lập trình mạng |

## Khóa trực quan (animation và lab chạy trên web)

| Khóa | Nội dung |
|---|---|
| [Bên dưới lớp vỏ](truc-quan/thuc-chien/index.html) | 17 phần, 128 bài: sự cố thật trong hệ thống backend, từ tiến trình, mạng, database tới hệ phân tán và Kubernetes |
| [Lập trình hệ thống và kernel](truc-quan/he-thong/index.html) | 8 phần, 54 bài: bên trong Linux, từ syscall tới module, cgroup, eBPF và đọc Oops |
| [Container và Kubernetes](truc-quan/container/index.html) | 73 bài: từ namespace, cgroup, image tới Kubernetes, mạng, lưu trữ, bảo mật, vận hành và dựng cụm |
| [Mổ xẻ hệ thống lớn](truc-quan/ben-trong/index.html) | 42 bài: bên trong Kafka, PostgreSQL, Redis, S3, YouTube, Uber và các hệ thống lớn khác, có code rút gọn và số đo thật |
| [Hệ phân tán](truc-quan/phan-tan/index.html) | 17 chương, từ nền tảng, thời gian, nhân bản tới Raft, giao dịch và thiết kế hệ thống |

Mở qua một server tĩnh ở thư mục gốc của repo, ví dụ `python3 -m http.server`.

## Dự án và bài thực hành

| Tệp | Nội dung |
|---|---|
| [ouroboros.html](ouroboros.html) | Dự án ouroboros |
| `ouroboros-*.html`, `ouroboros-*.md` | Tài liệu kiến trúc, sơ đồ, lộ trình, đặc tả, tiến độ của ouroboros |
| [ouroboros-TOM-TAT.md](ouroboros-TOM-TAT.md) | Tóm tắt hệ thống: hệ thống là gì, đầu ra, kiến trúc, kiến thức cần cho từng phần |
| [ouroboros-lab.html](ouroboros-lab.html) | **Bộ lab bản web**: mỗi bài có vấn đề cần giải, kiến thức, lỗi hay gặp, các hướng giải quyết, link đúng trang sách (kèm nút VI/Song ngữ), tick tiến độ |
| [ouroboros-LAB.md](ouroboros-LAB.md) | 38 bài lab học trước khi xây, chia 7 nhóm: lưu trữ, mạng, phân tán và container, dịch vụ, tích hợp và giao hàng (CI/CD, Kafka, tracing), cùng hai nhóm AI tùy chọn |
| [ouroboros-kien-truc-ai.html](ouroboros-kien-truc-ai.html) | Sơ đồ kiến trúc tổng, gồm cả phần AI đề xuất 15/12/2026 |
| [datagrip-mini-SPEC.md](datagrip-mini-SPEC.md) | Thiết kế DataGrip mini (bản nháp, mới có phần đề xuất AI) |
| [ouroboros/](ouroboros/README.md) | Khung code Go của ouroboros: hàm lõi để trống để tự viết, có test và bộ chấm |
| [dbclient/](dbclient/README.md) | Khung code DataGrip mini (Go, Rust, C): hàm lõi để trống để tự viết |
| `iot-bai1/` | Bài thực hành IoT (Wokwi): mã nguồn, mô phỏng, phiếu lab |

## Sách và công cụ

- `sach/`: 65 sách PDF. Danh mục, đường dẫn và số trang xem [LIBRARY.md](LIBRARY.md).
- `nguon-giao-an/`: mã nguồn sinh giáo án (dữ liệu từng môn `s_*.py`, mục lục sách `toc.json`, bộ dựng và bộ kiểm). Xem `nguon-giao-an/README.txt`.

## Ghi chú

- Nhánh `linux` là bản của `main` để chạy trên Linux: link sách ở mọi trang đều trỏ vào `sach/`. Sách nhắc tới mà không có trong repo (Java, APUE, Spring) thì chỉ ghi tên, không gắn link.
- Bản trên máy tác giả giữ bố cục theo chủ đề (`Go/`, `Kubernetes/`...); repo này là bản phẳng sinh bằng `nguon-giao-an/export_repo.py`.
- Tiến độ học lưu trong trình duyệt (localStorage), không nằm trong repo.
