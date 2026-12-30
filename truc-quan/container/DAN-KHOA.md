# Khóa "Container và Kubernetes"

Mỗi bài trả lời một câu hỏi thật ("vì sao…", "chuyện gì xảy ra khi…") và đi qua ba bậc trên cùng một câu hỏi:

| Bậc | Người học có được | Nằm ở mục nào của bài |
|---|---|---|
| **Cơ bản** | Hiểu vấn đề, dùng được cách làm thường gặp | Vấn đề (kèm animation), Giải pháp ban đầu |
| **Nâng cao** | Biết làm đúng khi chạy thật và biết đánh đổi | Giải pháp nâng cao |
| **Đào sâu** | Nhìn thấy cơ chế: cờ, file, thuật toán, cấu trúc dữ liệu | Cơ chế chi tiết |

Sau ba bậc là Lab (viết code ngay trên web trên mô hình thu nhỏ, kèm phần làm lại bằng `docker`, `kubectl`), Code và YAML, rồi Đọc sâu: sách trong `sach/`, mở thẳng PDF trên ổ.

**Khuôn chung cho mọi bài** (rút ra từ bài thử 7.2):

- Mục ①② gắn nhãn Cơ bản, ③ Nâng cao, ④ Đào sâu. `tao-bai.py` tự gắn.
- Mục ④ dài khoảng 900–1.100 từ, có ít nhất một chỗ dễ hỏng khi chạy thật và cách nhận ra nó.
- Bài nào có Hard Way trong phần Nguồn thì chỉ rõ file hoặc tài liệu số mấy, và nói phần nào đã thử, phần nào chỉ mới đọc.
- Chủ đề đã có ở khóa khác thì dẫn thẳng tới bài đó, chỉ viết phần mới.

**Quy mô:** 10 phần, 73 bài.

| Phần | Tên | Số bài |
|---|---|---|
| 1 | Container và image | 9 |
| 2 | Mạng và dữ liệu của container | 6 |
| 3 | Dùng Kubernetes | 6 |
| 4 | Bên trong Kubernetes | 8 |
| 5 | Dựng cụm bằng tay | 9 |
| 6 | Chạy ứng dụng | 10 |
| 7 | Mạng của cụm | 7 |
| 8 | An toàn | 6 |
| 9 | Mở rộng và phát hành | 5 |
| 10 | Bắt bệnh | 7 |

**Phong cách:** sơ đồ theo tầng như `luong-theo-tang.html`: 5 bộ màu, hai kiểu nhìn (phẳng 2D, nghiêng 3D), mỗi loại ô một hình riêng, container là một cái hộp, dữ liệu chạy thành luồng. Mỗi bài chỉ mở những tầng cần cho câu hỏi của bài.

**Quan hệ với các khóa khác:** chỗ nào đã giải thích thì dẫn sang, không dạy lại.

| Chủ đề | Đã có ở | Khóa này làm gì |
|---|---|---|
| Namespace, cgroup trong kernel | `he-thong` 8.4, 8.5 | Nhìn từ phía containerd, runc và kubelet |
| Image tối giản, distroless | `thuc-chien` 1.7 | Đi vào layer, digest, registry, BuildKit |
| Rolling update, canary, secret, limit, autoscaling | `thuc-chien` Phần 12 | Kubernetes làm việc đó bằng controller nào, theo thứ tự nào |
| Số đo, log, trace | `thuc-chien` Phần 13 | Chỉ nói số đo riêng của cụm |
| NAT, conntrack, DNS | `thuc-chien` 4.6, 4.8 | Áp vào đường đi của gói tin giữa pod, Service và node |
| Đồng thuận, bầu leader, vòng reconcile | `phan-tan` | Dùng lại để hiểu etcd và controller |

**Nguồn và viết tắt:** số trang là trang của file PDF bản tiếng Anh trong `sach/`.

- DDD = *Docker Deep Dive*, 2020
- CS = *Container Security* 2nd Ed
- KUAR = *Kubernetes: Up and Running* 3rd Ed, bản Early Release (chương 6 nằm ở đầu file)
- CND = *Cloud Native DevOps with Kubernetes*, 2019
- Hard Way NN = file `docs/NN` của repo [Kubernetes The Hard Way](https://github.com/kelseyhightower/kubernetes-the-hard-way) (Kelsey Hightower, giấy phép CC BY-NC-SA 4.0). Dẫn nguồn và viết lại bằng lời của mình, không chép đoạn dài.

**Cụm của Hard Way là cụm để học:** Kubernetes 1.32, containerd 2.1, etcd 3.6; một control plane, etcd một máy nói HTTP trong máy, kube-proxy chế độ iptables, route thêm tay. Bài nào dựa vào nó phải nói rõ chỗ khác với cụm chạy thật. Lab trên web là mô phỏng; bản làm thật cần 4 máy Debian 12 (tổng khoảng 6,5 GB RAM, 70 GB đĩa), để tùy chọn và phải hỏi người dùng trước khi tải.

**Phiên bản** (đối chiếu tài liệu chính thức ngày 2026-12-29, bản Kubernetes mới nhất là 1.38). Sách trong kho cũ hơn, nên bài phải nói rõ những điểm đã đổi:

- kubelet không còn dùng Docker Engine trực tiếp (bỏ dockershim từ 1.24); PodSecurityPolicy đã bị gỡ (1.25).
- Sidecar gốc ổn định từ 1.33; đổi tài nguyên pod tại chỗ ổn định từ 1.35; user namespace cho pod ổn định từ 1.36.
- kube-proxy: iptables vẫn là mặc định trên Linux, tài liệu nói sẽ chuyển sang nftables; IPVS bị đánh dấu bỏ từ 1.35.
- API Endpoints đã lỗi thời, dùng EndpointSlice.
- API Ingress đã đóng băng, dự án khuyên dùng Gateway API; ingress-nginx đã được công bố ngừng bảo trì từ tháng 3/2026.
- `node-monitor-grace-period` mặc định là 50 giây (tài liệu cũ ghi 40).

**Nguồn mỏng:** kho sách gần như không nói về bên trong etcd, API server và scheduler, CNI, CSI, BuildKit, Gateway API. Các bài đó dựa vào Hard Way, tài liệu chính thức và mã nguồn, và phải ghi rõ trên trang.

---

## Phần 1. Container và image (9 bài)
*Đọc sâu: DDD ch5–9; CS ch3–6; KUAR ch1; CND ch2*

1. "Chạy trên máy tôi": container giải quyết đúng chuyện gì, và khác máy ảo ở đâu
   - **Cơ bản:** app mang theo thư viện của mình; so chép tay, cài script, máy ảo, container
   - **Nâng cao:** khi nào vẫn cần máy ảo: khác kernel, cách ly mạnh, chạy code của người lạ
   - **Đào sâu:** container chỉ là tiến trình có namespace, cgroup và root riêng; đối chiếu `/proc/<pid>/ns` trong và ngoài
   - **Luồng:** cùng một app qua ba máy khác thư viện, hỏng hai; đóng hộp rồi đi lại
   - **Lab:** viết bộ tìm thư viện của app, cho thấy khác máy là khác kết quả
   - **Nguồn:** CS ch4 (tr. 54–77), ch5 (tr. 88); DDD ch7 (tr. 85); CND ch1 (tr. 34)
2. Vòng đời một container: tạo, chạy, dừng, xóa, và lúc nào dữ liệu mất
   - **Cơ bản:** `run`, `stop`, `start`, `rm`; dừng khác xóa
   - **Nâng cao:** chính sách khởi động lại `no`, `on-failure`, `unless-stopped`, `always`
   - **Đào sâu:** mã thoát 0, 1, 126, 127, 137, 143 đến từ đâu; 128 cộng số tín hiệu
   - **Luồng:** máy trạng thái của container, mỗi lệnh đẩy sang một trạng thái
   - **Lab:** viết máy trạng thái kèm bộ khởi động lại
   - **Nguồn:** DDD ch7 (tr. 88–98)
3. Viết Dockerfile đầu tiên: mỗi dòng để lại cái gì trong image
   - **Cơ bản:** `FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD`; build và chạy
   - **Nâng cao:** `ENTRYPOINT` với `CMD`, dạng exec với dạng shell, `.dockerignore`, `USER`
   - **Đào sâu:** lệnh nào tạo lớp, lệnh nào chỉ ghi vào cấu hình image; đọc JSON cấu hình theo OCI
   - **Luồng:** từng dòng Dockerfile chạy, lớp và cấu hình hiện dần
   - **Lab:** viết bộ dịch Dockerfile nhỏ ra danh sách lớp và cấu hình
   - **Nguồn:** DDD ch8 (tr. 102–112); KUAR ch1 (tr. 28); CS ch6 (tr. 90–95); CND ch2 (tr. 52)
4. Image là các lớp chồng lên nhau: tải 1 GB mà chỉ thật sự kéo 20 MB
   - **Cơ bản:** image gồm nhiều lớp chỉ đọc; lớp giống nhau chỉ lưu một lần
   - **Nâng cao:** sắp lớp để dùng chung nhiều nhất; vì sao xóa file ở lớp sau không làm image nhỏ đi
   - **Đào sâu:** manifest, cấu hình, blob nén; DiffID (chưa nén) khác digest của blob (đã nén)
   - **Luồng:** hai image chung ba lớp, node chỉ kéo lớp còn thiếu
   - **Lab:** viết `pull` biết bỏ qua lớp đã có, tính số byte phải tải
   - **Nguồn:** DDD ch6 (tr. 62–75); KUAR ch1 (tr. 26, 30)
5. OverlayFS và copy-on-write: xóa file trong container mà image vẫn còn nguyên
   - **Cơ bản:** lớp ghi được nằm trên cùng, image ở dưới không đổi
   - **Nâng cao:** lần ghi đầu vào file lớn thì chậm; khi nào phải chuyển sang volume
   - **Đào sâu:** `lowerdir`, `upperdir`, `workdir`, `merged`; whiteout, opaque directory, copy-up
   - **Luồng:** đọc rơi xuyên các lớp, ghi chép lên trên, xóa để lại dấu che
   - **Lab:** viết `read`, `write`, `unlink`, `readdir` trên các lớp chồng
   - **Nguồn:** DDD ch6 (tr. 71); CS ch4 (tr. 61–64); tài liệu kernel về overlayfs
6. Tag, digest và registry: hôm qua chạy, hôm nay cùng tag lại hỏng
   - **Cơ bản:** tag là nhãn dán lại được; digest là dấu vân tay của nội dung
   - **Nâng cao:** ghim digest, đặt tag theo commit; vì sao tránh `latest`
   - **Đào sâu:** giao thức phân phối của OCI: hỏi manifest, xin token, kéo blob; image index cho nhiều kiến trúc
   - **Luồng:** cùng một tag trỏ sang image khác; máy ARM và máy AMD nhận hai manifest khác nhau
   - **Lab:** viết kho lưu theo nội dung, băm lớp và manifest, chọn đúng kiến trúc
   - **Nguồn:** DDD ch6 (tr. 65–80); CS ch6 (tr. 101–103); CND ch8 (tr. 164–166)
7. Cache khi build: đổi một dòng code mà phải cài lại mọi thư viện
   - **Cơ bản:** thứ tự dòng quyết định cái gì được dùng lại
   - **Nâng cao:** tách bước chép file khai báo thư viện; cache mount; cache dùng chung cho CI
   - **Đào sâu:** khóa cache tính từ lệnh, lớp cha và nội dung file được chép
   - **Luồng:** hai Dockerfile cùng nội dung, khác thứ tự, chạy đua
   - **Lab:** viết bộ tính lớp nào dùng lại được, rồi sắp lại Dockerfile
   - **Nguồn:** DDD ch8 (tr. 115); KUAR ch1 (tr. 30); tài liệu Docker về build cache
8. Multi-stage và BuildKit: image nhỏ đi hàng chục lần, build chạy song song
   - **Cơ bản:** tách nơi biên dịch với nơi chạy
   - **Nâng cao:** build nhiều kiến trúc, secret mount để khóa không lọt vào lớp
   - **Đào sâu:** LLB: Dockerfile thành đồ thị; nhánh không ai cần thì bị bỏ, nhánh độc lập chạy song song
   - **Luồng:** đồ thị các bước build, nhánh thừa mờ đi, các nhánh còn lại chạy cùng lúc
   - **Lab:** duyệt đồ thị build, chạy song song, đo thời gian
   - **Nguồn:** DDD ch8 (tr. 112); KUAR ch1 (tr. 32); CS ch6 (tr. 95–100); tài liệu BuildKit
9. Từ `docker run` tới tiến trình: dockerd, containerd, shim, runc
   - **Cơ bản:** ai nhận lệnh, ai thật sự tạo container
   - **Nâng cao:** nâng cấp daemon mà container vẫn chạy; gỡ lỗi bằng `ctr` và `crictl`
   - **Đào sâu:** OCI bundle, `config.json`; runc gọi `clone`, `pivot_root`, bỏ capability, `execve` rồi thoát; shim giữ stdio và mã thoát
   - **Luồng:** lệnh đi qua bốn chương trình; runc dựng xong thì biến mất, shim ở lại
   - **Lab:** tự dựng container theo `config.json` trên mô hình syscall; tắt containerd giữa chừng
   - **Nguồn:** DDD ch5 (tr. 44–51); CS ch4 (tr. 54–66); `he-thong` 8.4

## Phần 2. Mạng và dữ liệu của container (6 bài)
*Đọc sâu: DDD ch9, ch11–13; CS ch3–4, ch12; CND ch8*

1. veth và bridge: container có card mạng riêng từ đâu ra
   - **Cơ bản:** mỗi container một network namespace, nối ra ngoài bằng một cặp dây ảo
   - **Nâng cao:** các kiểu mạng `bridge`, `host`, `none`, `macvlan`; chọn kiểu nào
   - **Đào sâu:** bridge học MAC, ARP, bảng định tuyến trong namespace; làm lại bằng `ip link`, `ip netns`
   - **Luồng:** gói tin từ hộp A qua veth, bridge, sang hộp B
   - **Lab:** viết một bridge biết học địa chỉ MAC
   - **Nguồn:** DDD ch11 (tr. 162–173); CS ch4 (tr. 66), ch12 (tr. 186–190)
2. `-p 8080:80`: gói tin bị đổi địa chỉ hai lần
   - **Cơ bản:** mở cổng ra ngoài; vì sao không có `-p` thì ngoài không vào được
   - **Nâng cao:** chỉ mở ở `127.0.0.1`; vì sao cổng của Docker đi vòng qua luật tường lửa của ufw
   - **Đào sâu:** DNAT ở PREROUTING, MASQUERADE ở POSTROUTING, conntrack nhớ để đổi ngược
   - **Luồng:** request vào, bị đổi đích, tới container, trả lời đi ngược về đúng người
   - **Lab:** viết bảng NAT và theo dõi kết nối
   - **Nguồn:** DDD ch11 (tr. 166–173); CS ch12 (tr. 191); `thuc-chien` 4.8
3. Compose: năm container gọi nhau bằng tên
   - **Cơ bản:** một file mô tả cả ứng dụng; gọi nhau bằng tên thay cho IP
   - **Nâng cao:** `healthcheck`, `depends_on` có điều kiện, nhiều mạng để tách tầng
   - **Đào sâu:** DNS nhúng ở `127.0.0.11`; vì sao mạng `bridge` mặc định không phân giải tên
   - **Luồng:** web hỏi tên `db`, nhận IP; `db` dựng lại với IP mới, hỏi lại vẫn đúng
   - **Lab:** viết bộ phân giải tên theo từng mạng và thứ tự khởi động theo phụ thuộc
   - **Nguồn:** DDD ch9 (tr. 120–135), ch11 (tr. 180)
4. Container ở hai máy khác nhau nói chuyện: mạng overlay và VXLAN
   - **Cơ bản:** vì sao bridge chỉ sống trong một máy
   - **Nâng cao:** bọc gói hay định tuyến thẳng; MTU giảm 50 byte và lỗi "ping được mà tải file thì treo"
   - **Đào sâu:** khung Ethernet nằm trong UDP cổng 4789, VNI, VTEP, bảng FDB
   - **Luồng:** một gói tin được bọc, đi qua mạng thật, mở ra ở máy kia
   - **Lab:** viết bước bọc và mở gói, tìm MTU đúng
   - **Nguồn:** DDD ch12 (tr. 186–197); CS ch12 (tr. 186–190)
5. Volume: xóa container mà dữ liệu còn nguyên
   - **Cơ bản:** volume, bind mount, tmpfs; cái nào còn sau `rm`
   - **Nâng cao:** quyền file lệch UID giữa máy và container; sao lưu một volume
   - **Đào sâu:** mount namespace và bind mount: volume đi vòng qua OverlayFS thế nào
   - **Luồng:** cùng một lần ghi: vào lớp ghi được thì mất, vào volume thì còn
   - **Lab:** thử ba kiểu gắn qua ba lần dựng lại, sửa lỗi quyền
   - **Nguồn:** DDD ch13 (tr. 200–208); CS ch4 (tr. 64); CND ch8 (tr. 174)
6. PID 1: vì sao `docker stop` hay mất đúng 10 giây
   - **Cơ bản:** SIGTERM trước, hết hạn thì SIGKILL
   - **Nâng cao:** dạng exec thay cho dạng shell, `--init`, tự xử lý tín hiệu
   - **Đào sâu:** kernel bỏ qua tín hiệu mà PID 1 không đăng ký xử lý; tiến trình mồ côi và zombie về tay PID 1
   - **Luồng:** SIGTERM tới shell rồi dừng ở đó, app không hay biết, hết giờ thì SIGKILL
   - **Lab:** viết một init nhỏ biết chuyển tín hiệu và dọn zombie
   - **Nguồn:** DDD ch7 (tr. 91–95); CS ch4 (tr. 58); `he-thong` Phần 2

## Phần 3. Dùng Kubernetes (6 bài)
*Đọc sâu: KUAR ch3–5; CND ch4, ch5, ch7, ch9*

1. Vì sao một máy với Docker là chưa đủ: việc Kubernetes nhận làm thay bạn
   - **Cơ bản:** năm việc phải làm tay khi có mười máy: xếp chỗ, dựng lại, nối mạng, cập nhật, mở rộng
   - **Nâng cao:** khi nào không cần Kubernetes; Compose, dịch vụ quản lý sẵn, cụm tự dựng
   - **Đào sâu:** mô hình khai báo so với ra lệnh; mức kích (level-triggered) so với cạnh kích (edge-triggered)
   - **Luồng:** một máy chết lúc nửa đêm: làm tay và để cụm tự làm, đặt cạnh nhau
   - **Lab:** viết script triển khai kiểu ra lệnh, làm hỏng giữa chừng, rồi viết lại kiểu khai báo
   - **Nguồn:** KUAR ch2 (tr. 40, 52); CND ch1 (tr. 37–41), ch3 (tr. 60–77); DDD ch10 (tr. 138, chỉ để so với Swarm)
2. kubectl và YAML: mọi thứ trong cụm đều là object
   - **Cơ bản:** `get`, `describe`, `apply`, `logs`, `exec`; bốn phần `apiVersion`, `kind`, `metadata`, `spec`
   - **Nâng cao:** `explain`, `-o jsonpath`, `diff`, `--dry-run=server`
   - **Đào sâu:** kubectl chỉ là client HTTP: nhóm API, phiên bản, đường dẫn REST; xem bằng `-v=8`
   - **Luồng:** một lệnh kubectl biến thành request HTTP rồi thành bảng trên màn hình
   - **Lab:** viết kubectl tí hon: từ kind ra đường dẫn API, in bảng
   - **Nguồn:** KUAR ch3 (tr. 55–66), ch13 (tr. 212); CND ch7 (tr. 138–148)
3. `kubectl apply` gộp thay đổi thế nào, và vì sao sửa tay hay bị ghi đè
   - **Cơ bản:** `create`, `replace`, `apply` khác nhau ở đâu
   - **Nâng cao:** Server-Side Apply, xung đột quyền sở hữu trường, `--force-conflicts`
   - **Đào sâu:** gộp ba bên với annotation `last-applied-configuration`; `managedFields` theo từng trường
   - **Luồng:** ba bản YAML (cũ, mới, đang chạy) gộp thành một, trường nào thắng hiện rõ
   - **Lab:** viết gộp ba bên, rồi thêm chủ sở hữu cho từng trường
   - **Nguồn:** CND ch4 (tr. 87), ch7 (tr. 143–146); tài liệu Server-Side Apply
4. Label và selector: sợi dây nối mọi thứ mà không ai nắm tên ai
   - **Cơ bản:** gắn nhãn, chọn theo nhãn; annotation khác label
   - **Nâng cao:** bộ nhãn khuyến nghị; tách một pod lỗi ra để xem bằng cách đổi nhãn
   - **Đào sâu:** `ownerReferences` với selector; nhận nuôi pod mồ côi; xóa dây chuyền
   - **Luồng:** đổi nhãn một pod, Service buông ra, ReplicaSet dựng pod khác thế chỗ
   - **Lab:** viết bộ khớp selector (`=`, `in`, `notin`, `exists`) và nhận nuôi
   - **Nguồn:** KUAR ch5 (tr. 96–104), ch8 (tr. 127); CND ch9 (tr. 180–184)
5. Namespace, context và hạn mức: nhiều đội dùng chung một cụm
   - **Cơ bản:** chia phòng trong cụm; đổi context để khỏi gõ nhầm cụm
   - **Nâng cao:** ResourceQuota, LimitRange; namespace không tự chặn mạng
   - **Đào sâu:** object nào thuộc namespace, object nào thuộc cụm; vì sao xóa namespace kẹt ở Terminating (finalizer)
   - **Luồng:** hai đội cùng xin tài nguyên, đội vượt hạn mức bị từ chối ở cửa
   - **Lab:** viết bộ xét hạn mức có điền giá trị mặc định
   - **Nguồn:** KUAR ch3 (tr. 56–57); CND ch5 (tr. 104–108), ch7 (tr. 153)
6. Pod: vì sao đơn vị nhỏ nhất không phải là container
   - **Cơ bản:** các container luôn sống chết cùng chỗ thì chung một pod
   - **Nâng cao:** init container và sidecar gốc (`restartPolicy: Always` trong init container)
   - **Đào sâu:** containerd ghim network namespace bằng một file, `pause` là chỗ container khác bám vào; vì sao app chết mà IP pod vẫn còn
   - **Luồng:** pause vào trước, init chạy xong, sidecar lên, app lên; app chết, IP ở lại
   - **Lab:** xếp tiến trình vào pod, rồi viết trình tự khởi động có init và sidecar
   - **Nguồn:** KUAR ch4 (tr. 69–82); CND ch8 (tr. 160–163); CS ch4 (tr. 75), ch11 (tr. 179)

## Phần 4. Bên trong Kubernetes (8 bài)
*Đọc sâu: KUAR ch2, ch8, ch13; CND ch3–4; `phan-tan` các bài đồng thuận và reconcile; tài liệu chính thức*

1. Từ `kubectl apply` tới hộp chạy được: không ai ra lệnh cho ai
   - **Cơ bản:** các thành phần và việc của từng cái
   - **Nâng cao:** đọc sự kiện để biết đang kẹt ở khâu nào
   - **Đào sâu:** mỗi thành phần chỉ watch API server; Deployment, ReplicaSet, Pod, binding là các lần ghi riêng
   - **Luồng:** YAML qua API server, etcd, Controller, Scheduler, kubelet, containerd
   - **Lab:** xếp lại thứ tự sự kiện, rồi tắt từng thành phần xem kẹt ở đâu
   - **Nguồn:** KUAR ch2 (tr. 52), ch9 (tr. 141); CND ch3 (tr. 60–62), ch4 (tr. 80–85)
2. API server: xác thực, phân quyền, admission, rồi mới được ghi
   - **Cơ bản:** ba trạm kiểm trước khi một object tồn tại
   - **Nâng cao:** audit log; Priority and Fairness để một client ồn ào không làm nghẽn cả cụm
   - **Đào sâu:** chuỗi xử lý: mutating, kiểm schema, validating, đổi phiên bản lưu, ghi etcd; mã lỗi 401, 403, 409, 422 sinh ở trạm nào
   - **Luồng:** một request qua từng trạm, bị sửa hoặc bị chặn
   - **Lab:** viết chuỗi admission: một bước thêm mặc định, một bước từ chối
   - **Nguồn:** KUAR ch13 (tr. 212–216), ch15 (tr. 252); tài liệu API server
3. etcd: trí nhớ duy nhất của cụm
   - **Cơ bản:** mất etcd là mất cụm; mọi thứ khác dựng lại được
   - **Nâng cao:** ba hay năm máy; vì sao đĩa chậm làm cả cụm chập chờn
   - **Đào sâu:** khóa `/registry/<loại>/<namespace>/<tên>`, revision, MVCC, Raft, compaction và defrag
   - **Luồng:** ghi qua Raft trên ba máy; mất một vẫn ghi, mất hai thì dừng
   - **Lab:** viết kho khóa nhiều phiên bản, từ chối ghi đè bằng `resourceVersion` cũ
   - **Nguồn:** CND ch11 (tr. 233); `phan-tan` bài Raft; tài liệu etcd; Hard Way 07, 12
4. Watch và informer: hàng nghìn kubelet biết tin mà API server không gục
   - **Cơ bản:** hỏi liên tục so với list một lần rồi watch
   - **Nâng cao:** đứt kết nối thì tiếp từ đâu; lỗi `410 Gone` và list lại
   - **Đào sâu:** watch cache của API server; Reflector, hàng đợi FIFO (RealFIFO từ 1.36, trước là DeltaFIFO), Indexer, workqueue; bookmark
   - **Luồng:** hỏi liên tục làm API server nóng lên; chuyển sang watch thì chỉ còn thay đổi chảy qua
   - **Lab:** viết informer có bộ nhớ đệm, chịu được đứt kết nối
   - **Nguồn:** KUAR ch13 (tr. 220); mã nguồn client-go
5. Vòng reconcile: controller không nhớ mình đã làm gì
   - **Cơ bản:** so mong muốn với thực tế, sửa phần lệch
   - **Nâng cao:** chạy lại nhiều lần vẫn cùng kết quả; hàng đợi có giãn cách khi lỗi
   - **Đào sâu:** `generation` với `observedGeneration`; bầu leader bằng Lease để chỉ một bản làm việc
   - **Luồng:** sửa 3 thành 5, xóa tay một pod, controller kéo về đúng số
   - **Lab:** viết controller ReplicaSet chịu được cache cũ và chạy lại
   - **Nguồn:** KUAR ch8 (tr. 126–135); CND ch4 (tr. 83–84); `phan-tan` bài vòng reconcile
6. Scheduler: lọc rồi chấm điểm, vì sao pod Pending dù cụm còn trống
   - **Cơ bản:** xét theo request, không xét theo mức dùng thật
   - **Nâng cao:** taint, toleration, affinity, topology spread, priority và preemption
   - **Đào sâu:** các điểm cắm của scheduling framework: Filter, Score, Reserve, Bind; hàng đợi active, backoff, unschedulable
   - **Luồng:** một pod qua các bộ lọc, node rớt dần, node còn lại được chấm điểm
   - **Lab:** viết bộ lọc tài nguyên, taint, affinity, hàm chấm điểm và chiếm chỗ
   - **Nguồn:** CND ch4 (tr. 85), ch9 (tr. 184–190); KUAR ch10 (tr. 168); tài liệu scheduler
7. kubelet: từ một bản ghi tới tiến trình thật
   - **Cơ bản:** kubelet nhận pod của node mình và giữ cho nó sống
   - **Nâng cao:** static pod; dọn image; giãn cách khi container chết liên tục (10 giây, gấp đôi, tối đa 5 phút)
   - **Đào sâu:** syncLoop, PLEG, pod worker; các lời gọi CRI `RunPodSandbox`, `CreateContainer`, `StartContainer`
   - **Luồng:** kubelet nhận pod, gọi containerd, container chết, khoảng chờ dài dần
   - **Lab:** viết vòng đồng bộ của kubelet có giãn cách
   - **Nguồn:** KUAR ch1 (tr. 36), ch4 (tr. 77–83); CND ch3 (tr. 62); tài liệu CRI; Hard Way 09
8. Node chết: gần một phút im lặng, năm phút chờ, rồi mới dựng lại
   - **Cơ bản:** nhịp tim ngừng thì chuyện gì xảy ra, theo thứ tự
   - **Nâng cao:** chỉnh `tolerationSeconds`; đổi giữa phục hồi nhanh và báo động nhầm
   - **Đào sâu:** Lease trong `kube-node-lease`, `node-monitor-grace-period` (mặc định 50 giây), taint `unreachable`, đuổi pod sau 300 giây
   - **Luồng:** nhịp tim ngừng, node thành Unknown, pod bị đuổi, pod mới ở node khác
   - **Lab:** chỉnh các mốc thời gian, đo thời gian gián đoạn và số lần báo nhầm
   - **Nguồn:** CND ch6 (tr. 122–135); tài liệu Node và taint

## Phần 5. Dựng cụm bằng tay (9 bài)
*Đọc sâu: Kubernetes The Hard Way (docs 01–12); CS ch13; CND ch3, ch11; KUAR ch2*

1. Bản vẽ của cụm: bốn máy, mười chương trình, ai nói chuyện với ai
   - **Cơ bản:** chương trình nào nằm ở máy nào: jumpbox, server, node-0, node-1
   - **Nâng cao:** kubeadm, kind, k3s, dịch vụ quản lý sẵn đã làm hộ bạn những bước nào
   - **Đào sâu:** bảng cổng 6443, 2379, 2380, 10250; ba dải địa chỉ node, pod, Service
   - **Luồng:** các máy trống hiện lên, từng chương trình được đặt vào, đường nối sáng dần
   - **Lab:** đặt chương trình vào máy và nối đường gọi cho đúng, sai thì cụm không lên
   - **Nguồn:** Hard Way 01–03; CND ch3 (tr. 60–73); KUAR ch2 (tr. 40–47)
2. Tự làm nhà cấp chứng chỉ: mỗi thành phần có một căn cước
   - **Cơ bản:** vì sao mọi đường nối đều cần TLS hai chiều
   - **Nâng cao:** SAN: thiếu một tên hay một IP là client từ chối; thời hạn và xoay chứng chỉ
   - **Đào sâu:** CN thành tên người dùng, O thành nhóm: `system:node:node-0`, `system:nodes`, `system:masters`; vì sao API server cần SAN `10.32.0.1`
   - **Luồng:** CA ký từng tờ, mỗi thành phần cầm một căn cước, một tờ sai tên bị chặn
   - **Lab:** viết bộ kiểm chứng chỉ: chuỗi ký, thời hạn, SAN, rồi rút ra tên và nhóm
   - **Nguồn:** Hard Way 04 và `ca.conf`; CS ch13 (tr. 206–210)
3. kubeconfig và Node authorizer: kubelet chỉ được đọc đồ của node mình
   - **Cơ bản:** kubeconfig gồm cụm, người dùng, context
   - **Nâng cao:** vì sao `admin` thuộc `system:masters` là chìa khóa không khóa lại được
   - **Đào sâu:** Node authorizer và NodeRestriction: kubelet chỉ đọc Secret của pod đang ở node đó
   - **Luồng:** node-0 bị chiếm, thử đọc Secret của node-1, bị chặn ở API server
   - **Lab:** viết Node authorizer dựa trên đồ thị node, pod, Secret
   - **Nguồn:** Hard Way 05; CND ch11 (tr. 226–229); tài liệu Node authorization
4. Bật etcd rồi control plane: đọc từng cờ trong file dịch vụ
   - **Cơ bản:** thứ tự bật: etcd, API server, controller-manager, scheduler
   - **Nâng cao:** nhóm cờ theo việc: TLS, etcd, ServiceAccount, admission, dải IP Service
   - **Đào sâu:** `--authorization-mode=Node,RBAC`, `--service-account-signing-key-file`, `--service-cluster-ip-range`; sai cờ nào thì hỏng gì
   - **Luồng:** từng dịch vụ bật lên, dòng log quan trọng hiện ra, cụm trả lời lần đầu
   - **Lab:** cho năm file dịch vụ sai một cờ, đọc log để sửa
   - **Nguồn:** Hard Way 07–08; tài liệu kube-apiserver
5. Bật một worker: containerd, CNI, kubelet, kube-proxy
   - **Cơ bản:** bốn chương trình biến một máy trống thành node
   - **Nâng cao:** tắt swap, `br_netfilter`, `SystemdCgroup = true`; quên từng cái thì lỗi hiện ra thế nào
   - **Đào sâu:** `containerRuntimeEndpoint`, `/etc/cni/net.d`, `/opt/cni/bin`; kubelet tự ghi tên với API server
   - **Luồng:** máy trống, từng lớp được lắp vào, node chuyển từ NotReady sang Ready
   - **Lab:** sửa một node NotReady có ba lỗi cấu hình chồng nhau
   - **Nguồn:** Hard Way 09; CS ch3 (tr. 47–49); `he-thong` 8.5
6. Plugin CNI: kubelet gọi một chương trình, pod có mạng
   - **Cơ bản:** CNI chỉ là chạy một file thực thi với JSON ở đầu vào
   - **Nâng cao:** chuỗi plugin; IPAM `host-local` cấp địa chỉ và rò địa chỉ
   - **Đào sâu:** lệnh `ADD`, `DEL`, `CHECK`; plugin `bridge` tạo veth, gắn `cni0`, thêm route và masquerade
   - **Luồng:** sandbox tạo ra, plugin được gọi, veth cắm vào, IP hiện lên
   - **Lab:** viết plugin CNI tối giản: `ADD` cấp IP, `DEL` trả lại, gọi trùng không hỏng
   - **Nguồn:** Hard Way 09 (`10-bridge.conf`); tài liệu CNI
7. Đường đi giữa hai node: vài dòng `ip route`
   - **Cơ bản:** pod khác node chưa gọi được nhau vì thiếu đường
   - **Nâng cao:** route tĩnh không theo kịp khi thêm node; CNI thật dùng VXLAN hoặc BGP
   - **Đào sâu:** bảng định tuyến khớp tiền tố dài nhất; mỗi node một dải `/24` trong `10.200.0.0/16`
   - **Luồng:** gói tin rơi ở node-0 vì không có đường, thêm một dòng, gói tin tới nơi
   - **Lab:** viết bảng định tuyến và bộ thêm route khi có node mới
   - **Nguồn:** Hard Way 11; CS ch12 (tr. 188–191)
8. Nghiệm thu cụm: phá từng thứ rồi đọc triệu chứng
   - **Cơ bản:** sáu phép thử: Secret, Deployment, port-forward, log, exec, NodePort
   - **Nâng cao:** mỗi phép thử đi qua thành phần nào, nên hỏng thì nghi ai
   - **Đào sâu:** `exec` và `logs` đi ngược từ API server vào kubelet cổng 10250; đọc `k8s:enc:aescbc:v1:key1` trong etcd
   - **Luồng:** sáu phép thử thắp sáng sáu đường khác nhau trên bản vẽ
   - **Lab:** cụm hỏng một chỗ ngẫu nhiên, dùng ít phép thử nhất để khoanh vùng
   - **Nguồn:** Hard Way 12; KUAR ch3 (tr. 63)
9. Từ cụm để học tới cụm chạy thật: những gì Hard Way không làm
   - **Cơ bản:** Hard Way chỉ có một control plane, etcd một máy nói HTTP, không có DNS cụm
   - **Nâng cao:** nhiều control plane sau bộ cân bằng tải, etcd ba máy có TLS, CoreDNS, tự xoay chứng chỉ
   - **Đào sâu:** nâng cấp theo thứ tự và độ lệch phiên bản cho phép; chụp và khôi phục etcd
   - **Luồng:** nâng cấp từng máy trong khi vẫn phục vụ; rồi mất etcd và dựng lại từ bản chụp
   - **Lab:** viết trình tự nâng cấp không vi phạm độ lệch phiên bản, có bước sao lưu
   - **Nguồn:** CND ch3 (tr. 62–67), ch11 (tr. 233–235); Hard Way 07–08; tài liệu nâng cấp cụm

## Phần 6. Chạy ứng dụng (10 bài)
*Đọc sâu: KUAR ch4, ch8–12; CND ch5, ch8–10, ch13; `thuc-chien` Phần 12*

1. Deployment và rolling update: thay hết pod mà không rớt request
   - **Cơ bản:** đổi image, pod mới lên dần, pod cũ xuống dần; quay lui
   - **Nâng cao:** `maxSurge`, `maxUnavailable`, `minReadySeconds`, `progressDeadlineSeconds`; khi nào chọn Recreate
   - **Đào sâu:** băm mẫu pod thành `pod-template-hash`; mỗi phiên bản một ReplicaSet, quay lui là chỉnh lại số
   - **Luồng:** ReplicaSet cũ giảm, mới tăng, số pod sẵn sàng không xuống dưới ngưỡng
   - **Lab:** viết vòng rolling update, dừng lại khi bản mới không Ready
   - **Nguồn:** KUAR ch9 (tr. 139–158); CND ch13 (tr. 266–269)
2. Ba loại probe: liveness đặt sai làm sập cả hệ thống
   - **Cơ bản:** startup, readiness, liveness trả lời ba câu hỏi khác nhau
   - **Nâng cao:** không cho liveness phụ thuộc database; chọn ngưỡng và thời gian chờ
   - **Đào sâu:** ai thăm (kubelet), kết quả đi đâu: readiness vào EndpointSlice, liveness vào quyết định giết
   - **Luồng:** tải cao, probe hết giờ, pod bị giết, pod còn lại gánh thêm rồi chết theo
   - **Lab:** chọn probe cho bốn tình huống, xem hệ thống sống hay sập
   - **Nguồn:** KUAR ch4 (tr. 83–85); CND ch5 (tr. 99–102)
3. Tắt êm: vì sao lần deploy nào cũng rớt vài request
   - **Cơ bản:** SIGTERM, thời gian ân hạn 30 giây, SIGKILL
   - **Nâng cao:** `preStop`, ngừng nhận kết nối mới, xả kết nối giữ lâu
   - **Đào sâu:** gỡ địa chỉ và gửi SIGTERM chạy song song, không ai chờ ai
   - **Luồng:** hai đường chạy đua: tín hiệu tới app, và tin gỡ địa chỉ tới từng node
   - **Lab:** viết trình tự tắt êm cho server, đo số request rớt
   - **Nguồn:** KUAR ch6 (tr. 8–9), ch9 (tr. 156); CND ch5 (tr. 102); `thuc-chien` Phần 11–12
4. Request và limit: CPU bị kìm, RAM thì bị giết
   - **Cơ bản:** request để xếp chỗ, limit để chặn
   - **Nâng cao:** ba hạng QoS; đổi tài nguyên mà không dựng lại pod; có nên đặt limit CPU
   - **Đào sâu:** request thành `cpu.weight`, limit thành `cpu.max` và `memory.max`; `oom_score_adj`; kubelet đuổi pod khi node cạn
   - **Luồng:** hai pod tranh một node; quá CPU thì chậm lại, quá RAM thì OOMKilled
   - **Lab:** xếp hạng QoS, chọn pod bị đuổi khi node thiếu RAM
   - **Nguồn:** KUAR ch4 (tr. 86–88); CND ch5 (tr. 96–110); CS ch3 (tr. 46–51); `he-thong` 8.5; `thuc-chien` 12.4
5. ConfigMap và Secret: sửa cấu hình rồi mà app vẫn chạy giá trị cũ
   - **Cơ bản:** đưa cấu hình vào bằng biến môi trường hoặc file
   - **Nâng cao:** băm cấu hình vào annotation để tự rollout; ConfigMap bất biến
   - **Đào sâu:** volume cập nhật bằng cách đổi liên kết `..data` một lần; vì sao `subPath` không được cập nhật
   - **Luồng:** một thay đổi đi hai đường: file đổi sau một lúc, biến môi trường thì không bao giờ
   - **Lab:** viết bộ đổi file nguyên tử bằng liên kết và bộ băm cấu hình
   - **Nguồn:** CND ch10 (tr. 206–217)
6. PersistentVolume và CSI: xin một cái đĩa mà không cần biết đĩa ở đâu
   - **Cơ bản:** PVC là tờ đơn, PV là cái đĩa, StorageClass là nơi cấp
   - **Nâng cao:** `WaitForFirstConsumer` để đĩa và pod cùng vùng; `Retain` hay `Delete`; mở rộng và chụp nhanh
   - **Đào sâu:** controller tạo và gắn đĩa, node plugin định dạng và mount: `CreateVolume`, `ControllerPublish`, `NodeStage`, `NodePublish`
   - **Luồng:** đơn xin nộp vào, đĩa được tạo, gắn vào node, mount vào pod
   - **Lab:** viết bộ ghép PVC với PV theo kích thước, lớp và vùng
   - **Nguồn:** KUAR ch12 (tr. 190–201); CND ch8 (tr. 174–175); tài liệu CSI
7. StatefulSet: database chạy trên thứ có thể biến mất bất cứ lúc nào
   - **Cơ bản:** tên cố định, đĩa riêng, thứ tự khởi động
   - **Nâng cao:** headless Service; cập nhật theo `partition`; vì sao nên cân nhắc operator
   - **Đào sâu:** vì sao node mất liên lạc thì không tự dựng `db-0` thứ hai: tránh hai bản cùng ghi một đĩa
   - **Luồng:** `db-0` chết, dựng lại đúng tên, gắn lại đúng đĩa
   - **Lab:** viết controller StatefulSet giữ thứ tự và không bao giờ có hai bản cùng tên
   - **Nguồn:** KUAR ch12 (tr. 196–208); CND ch9 (tr. 192)
8. DaemonSet, Job, CronJob: không phải việc nào cũng là web server
   - **Cơ bản:** mỗi node một bản; chạy xong thì thôi; chạy theo giờ
   - **Nâng cao:** chạy song song, hàng đợi việc, `backoffLimit`, `concurrencyPolicy`
   - **Đào sâu:** đếm pod đã xong bằng finalizer; CronJob lỡ giờ thì sao (`startingDeadlineSeconds`); nên việc phải chạy lại được
   - **Luồng:** ba kiểu việc trên cùng một cụm; một lần cron bị trễ rồi chạy chồng
   - **Lab:** viết controller Job có số việc song song và giới hạn thử lại
   - **Nguồn:** KUAR ch10–11 (tr. 162–188); CND ch9 (tr. 191–194)
9. Bảo trì mà không gián đoạn: drain, PodDisruptionBudget, trải đều
   - **Cơ bản:** cordon và drain một node để nâng cấp
   - **Nâng cao:** PDB, trải pod qua node và vùng; PDB quá chặt làm drain kẹt mãi
   - **Đào sâu:** Eviction API xét PDB ở API server; gián đoạn chủ động khác gián đoạn bất ngờ
   - **Luồng:** rút lần lượt ba node, PDB giữ lại một pod cho tới khi có pod thay
   - **Lab:** viết bộ xét đuổi pod theo PDB, tìm cấu hình gây kẹt
   - **Nguồn:** CND ch5 (tr. 103), ch9 (tr. 186–190); tài liệu về gián đoạn
10. Autoscaling: thêm pod, thêm node, và vì sao luôn đến muộn
   - **Cơ bản:** HPA theo CPU; vì sao phải có request
   - **Nâng cao:** số đo tùy chỉnh, co về 0, VPA, bộ thêm node
   - **Đào sâu:** công thức `ceil(số pod × đo được / mục tiêu)`, vùng đệm 10%, cửa sổ ổn định khi giảm 5 phút; đường đi của số đo
   - **Luồng:** tải tăng vọt, số đo tới trễ, pod Pending, node mới khởi động
   - **Lab:** viết HPA có vùng đệm và cửa sổ ổn định để khỏi nhấp nhô
   - **Nguồn:** KUAR ch8 (tr. 135); CND ch5 (tr. 111), ch6 (tr. 122–128), ch9 (tr. 194); `thuc-chien` 12.5

## Phần 7. Mạng của cụm (7 bài)
*Đọc sâu: KUAR ch6–7; CS ch12–13; CND ch9; tài liệu chính thức về CNI, Service, Gateway API*

1. Mỗi pod một IP: ba cách nối mạng giữa các node
   - **Cơ bản:** luật chơi: pod gọi pod không qua NAT
   - **Nâng cao:** overlay, định tuyến BGP, IP thật của đám mây; đổi giữa dễ dựng và nhanh
   - **Đào sâu:** đường gói tin qua từng card mạng; MTU theo từng kiểu; nơi chạy của agent CNI
   - **Luồng:** cùng một gói tin đi ba kiểu mạng, đếm số lần bọc và số chặng
   - **Lab:** viết ba bộ chuyển gói, so độ trễ và phần dữ liệu phụ
   - **Nguồn:** CS ch12 (tr. 186–191); Hard Way 11; tài liệu về mạng của cụm
2. Service: địa chỉ IP không máy nào sở hữu
   - **Cơ bản:** tên và IP cố định đứng trước các pod hay đổi
   - **Nâng cao:** ClusterIP, NodePort, LoadBalancer, headless; giữ khách ở một pod; `externalTrafficPolicy` và IP thật của khách
   - **Đào sâu:** DNAT ngay ở node gửi, chọn pod theo xác suất, conntrack đổi ngược; kết nối giữ lâu làm tải lệch
   - **Luồng:** gói tin tới IP ảo, kernel đổi sang IP một pod, trả lời được đổi ngược
   - **Lab:** viết bộ chọn pod và theo dõi kết nối; thử với kết nối giữ lâu để thấy tải lệch
   - **Nguồn:** KUAR ch6 (tr. 4–13); CS ch12 (tr. 191); CND ch4 (tr. 87); Hard Way 12
3. EndpointSlice và kube-proxy: pod mới nhận request từ lúc nào
   - **Cơ bản:** probe đạt thì địa chỉ vào danh sách
   - **Nâng cao:** iptables, nftables, IPVS; định tuyến ưu tiên cùng vùng
   - **Đào sâu:** chuỗi `KUBE-SERVICES`, `KUBE-SVC`, `KUBE-SEP`; cờ `ready`, `serving`, `terminating`; chia lát 100 địa chỉ
   - **Luồng:** probe đạt, danh sách đổi, luật mạng tới từng node vào lúc khác nhau
   - **Lab:** viết bộ đồng bộ luật, đo khoảng thời gian các node hiểu khác nhau
   - **Nguồn:** KUAR ch6 (tr. 8–9); CS ch12 (tr. 191–194); tài liệu về Service proxy
4. DNS trong cụm: một lần gọi `api.example.com` hóa ra nhiều câu hỏi
   - **Cơ bản:** `ten-service.namespace.svc.cluster.local` và tên ngắn
   - **Nâng cao:** `ndots:5` và danh sách `search`; dấu chấm cuối; NodeLocal DNSCache
   - **Đào sâu:** CoreDNS watch Service rồi trả lời từ bộ nhớ; A và AAAA hỏi cùng lúc; UDP qua conntrack rớt thì chờ 5 giây
   - **Luồng:** tên ngoài thử lần lượt qua từng đuôi, trượt hết rồi mới hỏi đúng
   - **Lab:** viết bộ phân giải theo `resolv.conf`, giảm số câu hỏi
   - **Nguồn:** KUAR ch6 (tr. 7–8); CND ch5 (tr. 106); tài liệu về DNS của cụm
5. Ingress và Gateway API: một cửa vào cho hàng chục dịch vụ
   - **Cơ bản:** một địa chỉ, chia theo tên miền và đường dẫn
   - **Nâng cao:** kết thúc TLS, chia 10% cho bản mới; vì sao bài mới nên học Gateway API
   - **Đào sâu:** controller đọc object rồi sinh cấu hình proxy; GatewayClass, Gateway, HTTPRoute tách vai người vận hành và người viết app
   - **Luồng:** TLS kết thúc ở cửa, đọc tên miền và đường dẫn, chọn Service
   - **Lab:** viết bộ khớp luật theo tên miền, đường dẫn dài nhất và trọng số
   - **Nguồn:** KUAR ch7 (tr. 108–122); CND ch9 (tr. 198–200); CS ch13 (tr. 217); tài liệu Gateway API
6. NetworkPolicy: mặc định pod nào cũng gọi được pod nào
   - **Cơ bản:** chặn hết rồi mở từng đường
   - **Nâng cao:** quên mở DNS; chính sách đi ra ngoài; luật tầng 7 của một số CNI
   - **Đào sâu:** luật cộng dồn, không có thứ tự; CNI thực thi chứ không phải API server, nên CNI không hỗ trợ thì luật vô tác dụng
   - **Luồng:** pod bị chiếm dò khắp cụm, rồi từng luật chặn dần
   - **Lab:** viết bộ xét luật: không có luật thì mở, có luật thì chỉ cho cái được nêu
   - **Nguồn:** CS ch12 (tr. 195–202); KUAR ch14 (tr. 242)
7. eBPF và service mesh: đi vòng qua iptables, và khi nào không cần mesh
   - **Cơ bản:** iptables phải dò luật; eBPF tra bảng
   - **Nâng cao:** mesh cho mTLS, thử lại, đo đạc; giá phải trả; kiểu sidecar và kiểu không sidecar
   - **Đào sâu:** điểm móc XDP, tc, socket; bảng băm trong kernel; danh tính SPIFFE
   - **Luồng:** cùng một request đi ba đường: iptables, eBPF, qua proxy của mesh
   - **Lab:** so dò luật tuần tự với tra bảng băm khi có 10.000 Service
   - **Nguồn:** CS ch12 (tr. 194–200), ch13 (tr. 214–216); CND ch9 (tr. 201–202); KUAR ch14 (tr. 246); `he-thong` 8.6

## Phần 8. An toàn (6 bài)
*Đọc sâu: CS ch1–2, ch7–11, ch14–15; KUAR ch14–15; CND ch8, ch10–11*

1. root trong container là root ở đâu: capability, seccomp, user namespace
   - **Cơ bản:** chạy bằng người dùng thường; vì sao `--privileged` là mở toang cửa
   - **Nâng cao:** bỏ hết capability rồi thêm lại; hệ thống file chỉ đọc; user namespace cho pod
   - **Đào sâu:** bitmap capability trong `/proc/<pid>/status`, bộ lọc BPF của seccomp, ánh xạ UID, `no_new_privs`
   - **Luồng:** một syscall nguy hiểm qua từng lớp chặn; `--privileged` gỡ hết các lớp
   - **Lab:** chọn tập quyền nhỏ nhất đủ cho app chạy
   - **Nguồn:** CS ch2 (tr. 36–45), ch10 (tr. 153–156), ch11 (tr. 164–178); CND ch8 (tr. 168–172)
2. SecurityContext và Pod Security Admission: chặn pod nguy hiểm ở cửa
   - **Cơ bản:** đặt SecurityContext cho pod và container
   - **Nâng cao:** ba mức privileged, baseline, restricted; ba chế độ enforce, audit, warn; chuyển cả namespace mà không làm hỏng app
   - **Đào sâu:** kiểm ở admission nên pod đang chạy không bị đụng tới; lịch sử thay PodSecurityPolicy
   - **Luồng:** mười pod đi qua cửa, từng mức chặn từng loại
   - **Lab:** viết bộ xét ba mức, sửa một pod cho qua mức restricted
   - **Nguồn:** KUAR ch14 (tr. 225–236); CND ch8 (tr. 172); tài liệu Pod Security Standards
3. RBAC và ServiceAccount: token trong pod mở được những gì
   - **Cơ bản:** Role, ClusterRole, RoleBinding, ServiceAccount
   - **Nâng cao:** tắt tự gắn token; quyền `create pods`, `escalate`, `bind`, `impersonate` nguy hiểm ngầm
   - **Đào sâu:** token có hạn, gắn với pod và đối tượng nhận, ký bằng khóa của API server; RBAC chỉ có cho phép, không có cấm
   - **Luồng:** pod bị chiếm dùng token gọi API server, quyền rộng thì lấy được cả cụm
   - **Lab:** viết bộ xét quyền, rồi tìm đường leo thang quyền
   - **Nguồn:** CND ch11 (tr. 226–231); KUAR ch14 (tr. 237–238); Hard Way 08
4. Secret trong etcd chỉ là base64: mã hóa, xoay khóa, kho bên ngoài
   - **Cơ bản:** base64 không phải mã hóa; ai đọc được etcd là đọc được mật khẩu
   - **Nâng cao:** mã hóa khi lưu, KMS, kho bên ngoài; gắn file thay cho biến môi trường
   - **Đào sâu:** `EncryptionConfiguration`: nhà cung cấp đầu danh sách dùng để ghi, các nhà sau để đọc; mã hóa phong bì với KMS v2
   - **Luồng:** đường đi của mật khẩu từ kho tới app, từng chỗ có thể rò sáng lên
   - **Lab:** mã hóa phong bì, xoay khóa chính mà không ghi lại dữ liệu
   - **Nguồn:** Hard Way 06, 12; CS ch14 (tr. 220–228); CND ch10 (tr. 214–223)
5. Chuỗi cung ứng: tin một image lạ bằng cách nào
   - **Cơ bản:** quét lỗ hổng, image nền nhỏ, ghim digest
   - **Nâng cao:** SBOM, ký image, chứng thực quá trình build, chặn ở admission
   - **Đào sâu:** chữ ký lưu cạnh image trong registry, gắn theo digest; các mức SLSA
   - **Luồng:** từ mã nguồn tới node, kẻ gian chen vào từng khâu, từng lớp kiểm chặn lại
   - **Lab:** kiểm chữ ký, digest và nguồn build trước khi cho chạy
   - **Nguồn:** CS ch7–8 (tr. 106–141); CND ch11 (tr. 231); `thuc-chien` 1.7
6. Khi kẻ xấu đã vào trong: sandbox mạnh hơn và phát hiện lúc chạy
   - **Cơ bản:** các đường thoát ra máy chủ: mount nhạy cảm, socket Docker, dùng chung namespace
   - **Nâng cao:** RuntimeClass với gVisor, Kata; luật phát hiện bất thường; cách ly pod để điều tra
   - **Đào sâu:** gVisor chặn syscall ở người dùng, Kata chạy kernel riêng; công cụ eBPF móc vào kernel để thấy từng `execve`
   - **Luồng:** một cuộc tấn công đi từng bước, mỗi lớp phòng thủ bắt được ở đâu
   - **Lab:** viết luật phát hiện trên dòng sự kiện syscall, giảm báo nhầm
   - **Nguồn:** CS ch10 (tr. 157–161), ch11 (tr. 177–181), ch15 (tr. 230–246); KUAR ch14 (tr. 239)

## Phần 9. Mở rộng và phát hành (5 bài)
*Đọc sâu: CND ch9, ch12–14; KUAR ch13, ch15–16; CS ch9*

1. Helm và Kustomize: một ứng dụng, năm môi trường, không chép YAML
   - **Cơ bản:** mẫu có biến so với vá chồng lên bản gốc
   - **Nâng cao:** chart, giá trị, phụ thuộc, hook; nâng cấp và quay lui
   - **Đào sâu:** Helm lưu mỗi bản phát hành thành một Secret trong cụm; Kustomize gộp theo khóa của danh sách
   - **Luồng:** một bản gốc đi qua hai công cụ, ra YAML cho từng môi trường
   - **Lab:** viết bộ vá chồng, rồi bộ thay biến; tìm lỗi thụt dòng của mẫu
   - **Nguồn:** CND ch4 (tr. 91–94), ch12 (tr. 246–260)
2. CRD và operator: dạy Kubernetes một loại object mới
   - **Cơ bản:** thêm một `kind` của riêng mình
   - **Nâng cao:** operator là CRD cộng controller; khi nào nên viết, khi nào nên dùng sẵn
   - **Đào sâu:** kiểm schema OpenAPI, subresource `status`, finalizer để dọn trước khi xóa, đổi phiên bản
   - **Luồng:** tạo một object `Database`, operator dựng StatefulSet, Service, lịch sao lưu
   - **Lab:** viết operator nhỏ có `status` và finalizer
   - **Nguồn:** CND ch9 (tr. 197); KUAR ch13 (tr. 214–220); tài liệu CRD
3. Admission webhook và policy: luật của công ty viết thành code
   - **Cơ bản:** chặn image lạ, bắt buộc có nhãn và limit
   - **Nâng cao:** webhook, Gatekeeper, ValidatingAdmissionPolicy bằng CEL
   - **Đào sâu:** gọi AdmissionReview qua TLS; `failurePolicy` sai có thể khóa cứng cả cụm; phạm vi loại trừ
   - **Luồng:** webhook chết, không pod nào tạo được, kể cả pod của chính webhook
   - **Lab:** viết webhook sửa và chặn, xử lý lúc chính nó chết
   - **Nguồn:** KUAR ch15 (tr. 250–268); CS ch7 (tr. 122); tài liệu admission
4. GitOps: Git là sự thật, cụm tự kéo về
   - **Cơ bản:** đẩy từ CI so với kéo từ trong cụm
   - **Nâng cao:** phát hiện lệch, tự sửa, thứ tự triển khai; canary dừng tự động theo số đo
   - **Đào sâu:** vòng reconcile thêm một tầng: Git với cụm; ai giữ khóa của cụm
   - **Luồng:** sửa tay trong cụm, bộ đồng bộ kéo về như trong Git
   - **Lab:** viết bộ đồng bộ có phát hiện lệch và dọn object thừa
   - **Nguồn:** CS ch9 (tr. 144–149); CND ch14 (tr. 274–286); `thuc-chien` 12.1
5. Nhiều cụm, nhiều vùng: khi một cụm không còn đủ
   - **Cơ bản:** vì sao có người chạy nhiều cụm: vùng, đội, cách ly sự cố
   - **Nâng cao:** bản sao độc lập, chia dữ liệu theo vùng, dồn tải khi một vùng chết
   - **Đào sâu:** cân bằng tải toàn cầu, dữ liệu là phần khó; tìm dịch vụ qua nhiều cụm
   - **Luồng:** một vùng chết, người dùng được chuyển sang vùng khác, dữ liệu theo kịp tới đâu
   - **Lab:** chọn kiểu triển khai cho ba công ty, xem kết quả khi mất một vùng
   - **Nguồn:** KUAR ch16 (tr. 270–281); CND ch6 (tr. 122–125); `phan-tan` phần nhân bản

## Phần 10. Bắt bệnh (7 bài)
*Đọc sâu: CND ch5–7, ch15–16; KUAR ch3; CS ch11; tài liệu gỡ lỗi chính thức*

1. Pod kẹt Pending: đọc sự kiện để biết ai đang chặn
   - **Cơ bản:** `describe` và sự kiện của scheduler
   - **Nâng cao:** đọc câu "0/5 nodes are available" theo từng nguyên nhân
   - **Đào sâu:** điều kiện `PodScheduled`; request cộng dồn so với `allocatable`, không phải `capacity`
   - **Luồng:** năm nguyên nhân, mỗi nguyên nhân dừng ở một tầng khác nhau
   - **Lab:** ba cụm hỏng: thiếu CPU, taint, PVC không ghép được
   - **Nguồn:** CND ch7 (tr. 143), ch11 (tr. 238–240); KUAR ch3 (tr. 63)
2. ImagePullBackOff và CrashLoopBackOff: hai cái tên giống nhau, hai tầng khác nhau
   - **Cơ bản:** một cái hỏng trước khi có hộp, một cái hỏng sau khi hộp chạy
   - **Nâng cao:** `logs --previous`, mã thoát, sai quyền registry
   - **Đào sâu:** trạng thái `waiting`, `terminated`, `lastState`; bảng mã thoát và người gửi tín hiệu
   - **Luồng:** hai pod cùng lỗi, một dừng ở registry, một quay vòng ở kubelet
   - **Lab:** dùng mã thoát và log của lần chạy trước để tìm lỗi
   - **Nguồn:** CND ch7 (tr. 146–152), ch8 (tr. 167, 176); KUAR ch4 (tr. 78–81)
3. OOMKilled: app báo còn RAM mà vẫn bị giết
   - **Cơ bản:** giới hạn là của cả cgroup, không phải của heap
   - **Nâng cao:** chỉnh heap theo giới hạn; rò rỉ hay thiếu thật; đọc biểu đồ
   - **Đào sâu:** `memory.current`, `memory.stat`, `memory.events`; page cache; vì sao `kubectl top` lấy working set
   - **Luồng:** heap, bộ nhớ ngoài heap và page cache cùng dâng tới vạch
   - **Lab:** đọc số liệu cgroup, chọn giữa sửa rò rỉ và tăng limit
   - **Nguồn:** CND ch5 (tr. 96–98), ch11 (tr. 240); CS ch3 (tr. 46–51); `he-thong` 8.5
4. Service không tới được pod: đi lần theo từng chặng
   - **Cơ bản:** tên, Service, danh sách địa chỉ, cổng, app
   - **Nâng cao:** chia đôi đường đi để tìm nhanh; app chỉ nghe ở `127.0.0.1`
   - **Đào sâu:** đọc luật nftables và iptables, conntrack, bắt gói trong network namespace của pod
   - **Luồng:** DNS, Service, EndpointSlice, NetworkPolicy, cổng của app, từng chặng sáng hoặc tối
   - **Lab:** năm lỗi giấu ở năm chặng, tìm bằng ít lệnh nhất
   - **Nguồn:** KUAR ch6 (tr. 6–10); CND ch7 (tr. 148–152); CS ch12 (tr. 191–202); Hard Way 12
5. Container không có shell: `kubectl debug` và ephemeral container
   - **Cơ bản:** ghép một hộp đồ nghề vào pod đang chạy
   - **Nâng cao:** sao chép pod để gỡ lỗi; gỡ lỗi cả node; ai được phép làm
   - **Đào sâu:** dùng chung network và PID namespace; vào hệ thống file qua `/proc/<pid>/root`; vì sao không gỡ ra được
   - **Luồng:** hộp gỡ lỗi ghép vào pod, nhìn thấy tiến trình và cổng của app
   - **Lab:** chọn đúng công cụ cho pod đang chạy, pod chết liên tục và node hỏng
   - **Nguồn:** CS ch11 (tr. 182); CND ch7 (tr. 149–152); tài liệu gỡ lỗi pod
6. Cụm ốm: chứng chỉ hết hạn, etcd đầy, DNS chập chờn
   - **Cơ bản:** triệu chứng ở app nhưng bệnh nằm ở control plane
   - **Nâng cao:** số đo nên theo dõi: độ trễ ghi đĩa của etcd, độ trễ API server, tỉ lệ lỗi DNS, hạn chứng chỉ
   - **Đào sâu:** báo động `NOSPACE` khiến etcd chỉ cho đọc và xóa; compaction rồi defrag; chứng chỉ kubelet hết hạn làm node NotReady đồng loạt
   - **Luồng:** ba bệnh, ba kiểu lan ra khắp cụm
   - **Lab:** cứu ba cụm theo đúng thứ tự an toàn, sao lưu trước khi sửa
   - **Nguồn:** CND ch11 (tr. 233–244), ch15–16 (tr. 299–313); Hard Way 04, 07; tài liệu vận hành etcd
7. Diễn tập tổng: cụm hỏng ba chỗ cùng lúc lúc hai giờ sáng
   - **Cơ bản:** cứu dịch vụ trước, tìm nguyên nhân sau
   - **Nâng cao:** giữ dấu vết, thông báo, quyết định quay lui
   - **Đào sâu:** viết lại dòng thời gian từ sự kiện, audit log và số đo; ba lỗi che nhau thế nào
   - **Luồng:** toàn khóa trên một sơ đồ đủ năm tầng, sự cố lan theo thời gian
   - **Lab:** có đồng hồ, có người dùng đang chờ; chấm theo thời gian gián đoạn
   - **Nguồn:** CND ch6 (tr. 134–136), ch16 (tr. 307–324); `thuc-chien` Phần 17

---

## Thứ tự làm

- Người dùng duyệt dàn ý này.
- Làm bộ khung chung: tách sơ đồ theo tầng thành thư viện dùng lại (khối, đường đi, theme, hai kiểu nhìn).
- Bài thử: **7.2 Service**. Bài này dùng đủ thứ cần kiểm: nhiều tầng, gói tin đổi địa chỉ hai chiều, lab viết code, và một chỗ hiểu lầm rất phổ biến.
- Người dùng duyệt bài thử, rồi viết lần lượt từ Phần 1, commit sau mỗi bài.
