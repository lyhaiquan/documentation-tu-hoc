# Khóa "Container và Kubernetes"

Mỗi bài trả lời một câu hỏi thật ("vì sao…", "chuyện gì xảy ra khi…") theo cùng khuôn với hai khóa trước:

1. Vấn đề, kèm animation kể lại cả quá trình
2. Giải pháp ban đầu
3. Giải pháp nâng cao (nếu có)
4. Cơ chế chi tiết
5. Lab: viết code ngay trên web trên mô hình thu nhỏ, kèm phần làm lại trên máy thật (`docker`, `kubectl`)
6. Code và YAML, rồi Đọc sâu: sách trong `sach/`, mở thẳng PDF trên ổ

**Quy mô:** 7 phần, 45 bài.

**Phong cách:** sơ đồ theo tầng như `luong-theo-tang.html`: 5 bộ màu, hai kiểu nhìn (phẳng 2D, nghiêng 3D), mỗi loại ô một hình riêng, container là một cái hộp, dữ liệu chạy thành luồng. Mỗi bài chỉ mở những tầng cần cho câu hỏi của bài.

**Quan hệ với các khóa khác:** chỗ nào đã giải thích thì dẫn sang, không dạy lại.

| Chủ đề | Đã có ở | Khóa này làm gì |
|---|---|---|
| Namespace, cgroup trong kernel | `he-thong` 8.4, 8.5 | Nhìn từ phía containerd, runc và kubelet |
| Image tối giản, distroless | `thuc-chien` 1.7 | Đi vào layer, digest, registry, BuildKit |
| Rolling update, canary, secret, limit, autoscaling | `thuc-chien` Phần 12 | Kubernetes làm việc đó bằng controller nào, theo thứ tự nào |
| NAT, conntrack, DNS | `thuc-chien` 4.6, 4.8 | Áp vào đường đi của gói tin giữa pod, Service và node |
| Đồng thuận, bầu leader, vòng reconcile | `phan-tan` | Dùng lại để hiểu etcd và controller |

**Phiên bản:** sách trong kho đã cũ ở vài chỗ. *Docker Deep Dive* là bản 2020 và không nói về BuildKit; *Cloud Native DevOps with Kubernetes* là bản 2019; *Kubernetes: Up and Running* là bản Early Release. Khi viết phải đối chiếu tài liệu chính thức và nói rõ điểm đã đổi, ít nhất là:

- kubelet không còn dùng Docker Engine trực tiếp (bỏ dockershim từ 1.24).
- PodSecurityPolicy đã bị gỡ (1.25), thay bằng Pod Security Admission.
- EndpointSlice thay cho Endpoints; Gateway API là hướng mới bên cạnh Ingress.

**Nguồn mỏng:** kho sách gần như không nói về bên trong etcd và API server, CNI, BuildKit, Gateway API. Các bài đó dựa vào tài liệu chính thức và mã nguồn, và phải ghi rõ trên trang.

**Viết tắt:** DDD = *Docker Deep Dive*; CS = *Container Security* 2nd Ed; KUAR = *Kubernetes: Up and Running* 3rd Ed; CND = *Cloud Native DevOps with Kubernetes*.

---

## Phần 1. Image và runtime (7 bài)
*Đọc sâu: DDD ch5–8; CS ch4, ch6; KUAR ch1*

1. "Chạy trên máy tôi": container giải quyết đúng chuyện gì, và khác máy ảo ở đâu
   - Luồng: cùng một app đi qua ba máy khác thư viện, hỏng hai; đóng hộp rồi đi lại
   - Lab: viết bộ tìm thư viện cho một app, cho thấy vì sao khác máy là khác kết quả
2. Image là các lớp chồng lên nhau: tải 1 GB mà chỉ thật sự kéo 20 MB
   - Luồng: hai image chung ba lớp, node chỉ kéo lớp còn thiếu
   - Lab: viết `pull` biết bỏ qua lớp đã có, tính số byte phải tải
3. OverlayFS và copy-on-write: xóa file trong container mà image vẫn còn nguyên
   - Luồng: đọc rơi xuyên các lớp, ghi chép lên lớp trên cùng, xóa để lại dấu che
   - Lab: viết `read`, `write`, `unlink` trên các lớp chồng
4. Từ `docker run` tới tiến trình: dockerd, containerd, shim, runc
   - Luồng: lệnh đi qua bốn chương trình; runc dựng xong thì thoát, shim ở lại
   - Lab: tắt containerd giữa chừng, giải thích vì sao container vẫn sống
5. Tag và digest: hôm qua chạy, hôm nay cùng tag lại hỏng
   - Luồng: tag bị trỏ sang image khác; digest thì không đổi được
   - Lab: viết kho lưu theo nội dung, băm lớp và manifest
6. Cache khi build: đổi một dòng code mà phải cài lại mọi thư viện
   - Luồng: hai Dockerfile cùng nội dung, khác thứ tự, chạy đua
   - Lab: viết bộ tính lớp nào dùng lại được, rồi sắp lại Dockerfile cho nhanh
7. Multi-stage và BuildKit: image từ 1,2 GB xuống 20 MB, build song song
   - Luồng: đồ thị các bước build, nhánh không ai cần thì bị bỏ
   - Lab: duyệt đồ thị build, chạy song song các nhánh độc lập

## Phần 2. Mạng và dữ liệu của một container (5 bài)
*Đọc sâu: DDD ch11–13; CS ch3, ch4, ch12; CND ch8*

1. veth và bridge: container có card mạng riêng từ đâu ra
   - Luồng: gói tin đi từ hộp A qua veth, bridge, sang hộp B
   - Lab: viết một bridge học địa chỉ MAC
2. `-p 8080:80`: gói tin bị đổi địa chỉ hai lần
   - Luồng: request từ ngoài vào, DNAT, tới container, trả lời đi ngược về đúng người
   - Lab: viết bảng NAT và theo dõi kết nối
3. Gọi nhau bằng tên: DNS của Docker, và vì sao mạng `bridge` mặc định không có
   - Luồng: container web hỏi tên `db`, nhận IP, rồi `db` đổi IP
   - Lab: viết bộ phân giải tên theo từng mạng
4. Volume: xóa container mà dữ liệu còn nguyên
   - Luồng: cùng một lần ghi, vào lớp ghi được thì mất, vào volume thì còn
   - Lab: thử ba kiểu gắn (volume, bind mount, tmpfs) qua ba lần khởi động lại
5. PID 1: vì sao `docker stop` luôn mất đúng 10 giây
   - Luồng: SIGTERM tới shell rồi biến mất, app không hay biết, hết giờ thì SIGKILL
   - Lab: viết một init nhỏ biết chuyển tín hiệu và dọn tiến trình zombie

## Phần 3. Bên trong Kubernetes (8 bài)
*Đọc sâu: KUAR ch2, ch4, ch8; CND ch3–4; `phan-tan` các bài đồng thuận và reconcile; tài liệu chính thức*

1. Từ `kubectl apply` tới hộp chạy được: bảy bước, không ai ra lệnh cho ai
   - Luồng: YAML đi qua API server, etcd, Controller, Scheduler, kubelet, containerd
   - Lab: xếp lại đúng thứ tự sự kiện, rồi tắt từng thành phần xem kẹt ở đâu
2. API server: xác thực, phân quyền, admission, rồi mới được ghi
   - Luồng: một request qua từng trạm kiểm, bị sửa hoặc bị chặn
   - Lab: viết chuỗi admission: một bước thêm giá trị mặc định, một bước từ chối
3. etcd: trí nhớ duy nhất của cụm, và chuyện gì xảy ra khi mất nó
   - Luồng: ghi qua Raft trên ba máy, mất một máy vẫn ghi, mất hai máy thì dừng
   - Lab: viết kho khóa có số phiên bản, từ chối ghi đè bằng `resourceVersion` cũ
4. Watch và informer: hàng nghìn kubelet biết tin mà API server không gục
   - Luồng: so hỏi liên tục với list một lần rồi watch
   - Lab: viết informer có bộ nhớ đệm, chịu được đứt kết nối giữa chừng
5. Vòng reconcile: controller không nhớ mình đã làm gì, chỉ so mong muốn với thực tế
   - Luồng: sửa 3 thành 5, xóa tay một pod, controller tự kéo về đúng số
   - Lab: viết controller ReplicaSet, chạy lại nhiều lần vẫn cho cùng kết quả
6. Scheduler: lọc rồi chấm điểm, vì sao pod Pending dù cụm còn trống
   - Luồng: một pod đi qua các bộ lọc, node rớt dần, node còn lại được chấm điểm
   - Lab: viết bộ lọc tài nguyên, taint, affinity và hàm chấm điểm
7. kubelet: giữ pod sống bằng CRI, probe và nhịp tim
   - Luồng: kubelet nhận pod, gọi containerd, thăm khám, khởi động lại có giãn cách
   - Lab: viết vòng đồng bộ của kubelet, có backoff khi container chết liên tục
8. Node chết: gần một phút im lặng, 5 phút chờ, rồi mới dựng lại
   - Luồng: nhịp tim ngừng, NotReady, thu hồi pod, tạo pod mới ở node khác
   - Lab: chỉnh các mốc thời gian, xem đổi giữa phục hồi nhanh và báo động nhầm

## Phần 4. Chạy ứng dụng (8 bài)
*Đọc sâu: KUAR ch4, ch8–13; CND ch5, ch8–10, ch13; `thuc-chien` Phần 12*

1. Pod: vì sao đơn vị nhỏ nhất không phải là container
   - Luồng: container `pause` giữ mạng, app và sidecar cùng dùng một IP; app chết, IP vẫn còn
   - Lab: xếp các tiến trình vào pod, quyết định cái nào nên chung, cái nào nên tách
2. Deployment và rolling update: thay hết pod mà không rớt request nào
   - Luồng: ReplicaSet cũ giảm, mới tăng, theo `maxSurge` và `maxUnavailable`
   - Lab: viết vòng rolling update, rồi rollback khi bản mới không Ready
3. Ba loại probe: liveness đặt sai làm sập cả hệ thống
   - Luồng: tải cao, probe hết giờ, pod bị giết, pod còn lại gánh thêm rồi chết theo
   - Lab: chọn đúng startup, readiness, liveness cho bốn tình huống
4. Tắt êm: vì sao lần deploy nào cũng rớt vài request
   - Luồng: SIGTERM và việc gỡ địa chỉ khỏi Service chạy song song, ai tới trước
   - Lab: viết trình tự tắt êm cho server, đo số request rớt
5. Request và limit: CPU bị kìm, RAM thì bị giết
   - Luồng: hai pod tranh một node; quá CPU thì chậm lại, quá RAM thì OOMKilled
   - Lab: xếp hạng QoS và chọn pod bị đuổi khi node thiếu RAM
6. ConfigMap và Secret: sửa cấu hình rồi mà app vẫn chạy giá trị cũ
   - Luồng: đường đi của thay đổi qua biến môi trường và qua file gắn vào
   - Lab: viết bộ băm cấu hình để tự kích hoạt rolling update
7. StatefulSet và PersistentVolume: database chạy trên thứ có thể biến mất bất cứ lúc nào
   - Luồng: `db-0` chết, dựng lại đúng tên, gắn lại đúng đĩa
   - Lab: viết bộ ghép PVC với PV theo kích thước, lớp lưu trữ và vùng
8. Autoscaling: HPA thêm pod, bộ mở rộng cụm thêm node, và vì sao luôn đến muộn
   - Luồng: tải tăng vọt, số đo tới trễ, pod Pending, node mới khởi động
   - Lab: viết công thức HPA có vùng đệm và thời gian ổn định để khỏi nhấp nhô

## Phần 5. Mạng của cụm (7 bài)
*Đọc sâu: KUAR ch6, ch7; CS ch12, ch13; CND ch9; tài liệu chính thức về CNI, EndpointSlice, Gateway API*

1. Mỗi pod một IP: CNI nối các node lại thế nào
   - Luồng: gói tin từ pod ở node 1 sang pod ở node 3, bọc VXLAN hoặc định tuyến thẳng
   - Lab: viết bảng định tuyến và bước bọc, mở gói; xem vì sao MTU sai thì treo
2. Service: địa chỉ IP không máy nào sở hữu
   - Luồng: gói tin tới IP ảo, kernel đổi sang IP của một pod, trả lời đổi ngược lại
   - Lab: viết bộ chọn pod và theo dõi kết nối; thử với kết nối giữ lâu để thấy tải lệch
3. EndpointSlice và kube-proxy: pod mới được nhận request từ lúc nào
   - Luồng: probe đạt, địa chỉ vào danh sách, luật mạng tới từng node vào lúc khác nhau
   - Lab: viết bộ đồng bộ luật, đo khoảng thời gian các node hiểu khác nhau
4. DNS trong cụm: một lần gọi `api.example.com` hóa ra nhiều câu hỏi
   - Luồng: tên ngắn thử lần lượt qua các đuôi `search` vì `ndots:5`
   - Lab: viết bộ phân giải theo `resolv.conf`, giảm số câu hỏi
5. Ingress và Gateway API: một cửa vào cho hàng chục dịch vụ
   - Luồng: TLS kết thúc ở cửa, đọc tên miền và đường dẫn, chọn Service, chia 10% cho bản mới
   - Lab: viết bộ khớp luật theo tên miền, đường dẫn dài nhất và trọng số
6. NetworkPolicy: mặc định pod nào cũng gọi được pod nào
   - Luồng: pod bị chiếm dò khắp cụm, rồi từng luật chặn dần
   - Lab: viết bộ xét luật: không có luật thì mở, có luật thì chỉ cho cái được nêu
7. eBPF và service mesh: đi vòng qua iptables, và khi nào không cần mesh
   - Luồng: so ba đường đi của cùng một request: iptables, eBPF, qua proxy của mesh
   - Lab: so tra luật tuần tự với tra bảng băm khi có 10.000 Service

## Phần 6. An toàn (4 bài)
*Đọc sâu: CS ch1, ch2, ch7–11, ch14, ch15; KUAR ch14, ch15; CND ch10, ch11*

1. root trong container là root ở đâu: capability, user namespace, seccomp
   - Luồng: một syscall nguy hiểm đi qua từng lớp chặn; `--privileged` gỡ hết các lớp
   - Lab: chọn tập quyền nhỏ nhất đủ cho app chạy
2. RBAC và ServiceAccount: token nằm sẵn trong pod mở được những gì
   - Luồng: pod bị chiếm dùng token gọi API server, quyền rộng thì lấy được cả cụm
   - Lab: viết bộ xét quyền Role và RoleBinding, tìm quyền thừa
3. Chuỗi cung ứng: tin một image lạ bằng cách nào
   - Luồng: từ mã nguồn tới node, kẻ gian chen vào từng khâu; SBOM, chữ ký và admission chặn lại
   - Lab: kiểm chữ ký và digest trước khi cho chạy
4. Secret trong etcd chỉ là base64: mã hóa, xoay khóa, kho bên ngoài
   - Luồng: đường đi của mật khẩu từ kho tới app, những chỗ có thể rò
   - Lab: mã hóa phong bì: khóa dữ liệu được bọc bởi khóa chính, rồi xoay khóa chính

## Phần 7. Bắt bệnh (6 bài)
*Đọc sâu: CND ch5–7, ch15, ch16; KUAR ch3; CS ch11 (debug container)*

*Phần này lab là chính: mỗi bài cho một cụm mô phỏng đang hỏng, có `kubectl` giả lập, người học tự tìm nguyên nhân.*

1. Pod kẹt Pending: đọc sự kiện để biết ai đang chặn
   - Luồng: năm nguyên nhân, mỗi nguyên nhân dừng ở một tầng khác nhau
   - Lab: ba cụm hỏng: thiếu CPU, taint, PVC không ghép được
2. ImagePullBackOff và CrashLoopBackOff: hai cái tên giống nhau, hai tầng khác nhau
   - Luồng: một cái hỏng trước khi có hộp, một cái hỏng sau khi hộp chạy
   - Lab: dùng mã thoát và log của lần chạy trước để tìm lỗi
3. OOMKilled: app báo còn RAM mà vẫn bị giết
   - Luồng: bộ nhớ của app, page cache và giới hạn cgroup cùng dâng lên
   - Lab: đọc số liệu cgroup, chọn giữa sửa rò rỉ và tăng limit
4. Service không tới được pod: đi lần theo từng chặng
   - Luồng: DNS, Service, EndpointSlice, NetworkPolicy, cổng của app
   - Lab: năm lỗi giấu ở năm chặng, tìm bằng ít lệnh nhất
5. Container không có shell: `kubectl debug` và ephemeral container
   - Luồng: một hộp gỡ lỗi ghép vào pod đang chạy, dùng chung mạng và tiến trình
   - Lab: chọn đúng công cụ cho pod đang chạy, pod chết liên tục và node hỏng
6. Diễn tập tổng: cụm hỏng ba chỗ cùng lúc lúc hai giờ sáng
   - Luồng: xem lại toàn khóa trên một sơ đồ đủ năm tầng
   - Lab: có đồng hồ, có người dùng đang chờ; cứu dịch vụ trước, tìm nguyên nhân sau

---

## Thứ tự làm

- Duyệt dàn ý này.
- Làm bộ khung chung: tách sơ đồ theo tầng thành thư viện dùng lại (khối, đường đi, theme, hai kiểu nhìn).
- Bài thử: **5.2 Service**. Bài này dùng đủ thứ cần kiểm: nhiều tầng, gói tin đổi địa chỉ hai chiều, lab viết code, và một chỗ hiểu lầm rất phổ biến.
- Người dùng duyệt bài thử, rồi viết lần lượt từ Phần 1, commit sau mỗi bài.
