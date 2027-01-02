/* Sinh tự động bởi lap-khoa.py từ DAN-KHOA.md: đừng sửa tay. */
window.KHOA = [
 {
  "no": 1,
  "title": "Container và image",
  "read": "DDD ch5–9; CS ch3–6; KUAR ch1; CND ch2",
  "lessons": [
   {
    "id": "1.1",
    "title": "\"Chạy trên máy tôi\": container giải quyết đúng chuyện gì, và khác máy ảo ở đâu",
    "star": false,
    "slug": "1-1-container-la-gi.html",
    "lab": true
   },
   {
    "id": "1.2",
    "title": "Vòng đời một container: tạo, chạy, dừng, xóa, và lúc nào dữ liệu mất",
    "star": false,
    "slug": "1-2-vong-doi-container.html",
    "lab": true
   },
   {
    "id": "1.3",
    "title": "Viết Dockerfile đầu tiên: mỗi dòng để lại cái gì trong image",
    "star": false,
    "slug": "1-3-dockerfile-dau-tien.html",
    "lab": true
   },
   {
    "id": "1.4",
    "title": "Image là các lớp chồng lên nhau: tải 1 GB mà chỉ thật sự kéo 20 MB",
    "star": false,
    "slug": "1-4-lop-image.html",
    "lab": true
   },
   {
    "id": "1.5",
    "title": "OverlayFS và copy-on-write: xóa file trong container mà image vẫn còn nguyên",
    "star": false,
    "slug": "1-5-overlayfs.html",
    "lab": true
   },
   {
    "id": "1.6",
    "title": "Tag, digest và registry: hôm qua chạy, hôm nay cùng tag lại hỏng",
    "star": false,
    "slug": "1-6-tag-digest-registry.html",
    "lab": true
   },
   {
    "id": "1.7",
    "title": "Cache khi build: đổi một dòng code mà phải cài lại mọi thư viện",
    "star": false,
    "slug": "1-7-build-cache.html",
    "lab": true
   },
   {
    "id": "1.8",
    "title": "Multi-stage và BuildKit: image nhỏ đi hàng chục lần, build chạy song song",
    "star": false,
    "slug": "1-8-multi-stage-buildkit.html",
    "lab": true
   },
   {
    "id": "1.9",
    "title": "Từ `docker run` tới tiến trình: dockerd, containerd, shim, runc",
    "star": false,
    "slug": "1-9-docker-run-toi-tien-trinh.html",
    "lab": true
   }
  ]
 },
 {
  "no": 2,
  "title": "Mạng và dữ liệu của container",
  "read": "DDD ch9, ch11–13; CS ch3–4, ch12; CND ch8",
  "lessons": [
   {
    "id": "2.1",
    "title": "veth và bridge: container có card mạng riêng từ đâu ra",
    "star": false,
    "slug": "2-1-veth-bridge.html",
    "lab": true
   },
   {
    "id": "2.2",
    "title": "`-p 8080:80`: gói tin bị đổi địa chỉ hai lần",
    "star": false,
    "slug": "2-2-publish-port-nat.html",
    "lab": true
   },
   {
    "id": "2.3",
    "title": "Compose: năm container gọi nhau bằng tên",
    "star": false,
    "slug": "2-3-compose-dns.html",
    "lab": true
   },
   {
    "id": "2.4",
    "title": "Container ở hai máy khác nhau nói chuyện: mạng overlay và VXLAN",
    "star": false,
    "slug": "2-4-overlay-vxlan.html",
    "lab": true
   },
   {
    "id": "2.5",
    "title": "Volume: xóa container mà dữ liệu còn nguyên",
    "star": false,
    "slug": "2-5-volume.html",
    "lab": true
   },
   {
    "id": "2.6",
    "title": "PID 1: vì sao `docker stop` hay mất đúng 10 giây",
    "star": false,
    "slug": "2-6-pid1-tin-hieu.html",
    "lab": true
   }
  ]
 },
 {
  "no": 3,
  "title": "Dùng Kubernetes",
  "read": "KUAR ch3–5; CND ch4, ch5, ch7, ch9",
  "lessons": [
   {
    "id": "3.1",
    "title": "Vì sao một máy với Docker là chưa đủ: việc Kubernetes nhận làm thay bạn",
    "star": false,
    "slug": "3-1-vi-sao-kubernetes.html",
    "lab": true
   },
   {
    "id": "3.2",
    "title": "kubectl và YAML: mọi thứ trong cụm đều là object",
    "star": false,
    "slug": "3-2-kubectl-yaml-object.html",
    "lab": true
   },
   {
    "id": "3.3",
    "title": "`kubectl apply` gộp thay đổi thế nào, và vì sao sửa tay hay bị ghi đè",
    "star": false,
    "slug": "3-3-apply-gop-ba-ben.html",
    "lab": true
   },
   {
    "id": "3.4",
    "title": "Label và selector: sợi dây nối mọi thứ mà không ai nắm tên ai",
    "star": false,
    "slug": "3-4-label-selector.html",
    "lab": true
   },
   {
    "id": "3.5",
    "title": "Namespace, context và hạn mức: nhiều đội dùng chung một cụm",
    "star": false,
    "slug": "3-5-namespace-quota.html",
    "lab": true
   },
   {
    "id": "3.6",
    "title": "Pod: vì sao đơn vị nhỏ nhất không phải là container",
    "star": false,
    "slug": "3-6-pod.html",
    "lab": true
   }
  ]
 },
 {
  "no": 4,
  "title": "Bên trong Kubernetes",
  "read": "KUAR ch2, ch8, ch13; CND ch3–4; `phan-tan` các bài đồng thuận và reconcile; tài liệu chính thức",
  "lessons": [
   {
    "id": "4.1",
    "title": "Từ `kubectl apply` tới hộp chạy được: không ai ra lệnh cho ai",
    "star": false,
    "slug": "4-1-apply-toi-container.html",
    "lab": true
   },
   {
    "id": "4.2",
    "title": "API server: xác thực, phân quyền, admission, rồi mới được ghi",
    "star": false,
    "slug": "4-2-api-server.html",
    "lab": true
   },
   {
    "id": "4.3",
    "title": "etcd: trí nhớ duy nhất của cụm",
    "star": false,
    "slug": "4-3-etcd.html",
    "lab": true
   },
   {
    "id": "4.4",
    "title": "Watch và informer: hàng nghìn kubelet biết tin mà API server không gục",
    "star": false,
    "slug": "4-4-watch-informer.html",
    "lab": true
   },
   {
    "id": "4.5",
    "title": "Vòng reconcile: controller không nhớ mình đã làm gì",
    "star": false,
    "slug": "4-5-vong-reconcile.html",
    "lab": true
   },
   {
    "id": "4.6",
    "title": "Scheduler: lọc rồi chấm điểm, vì sao pod Pending dù cụm còn trống",
    "star": false,
    "slug": "4-6-scheduler.html",
    "lab": true
   },
   {
    "id": "4.7",
    "title": "kubelet: từ một bản ghi tới tiến trình thật",
    "star": false,
    "slug": "4-7-kubelet.html",
    "lab": true
   },
   {
    "id": "4.8",
    "title": "Node chết: gần một phút im lặng, năm phút chờ, rồi mới dựng lại",
    "star": false,
    "slug": "4-8-node-chet.html",
    "lab": true
   }
  ]
 },
 {
  "no": 5,
  "title": "Dựng cụm bằng tay",
  "read": "Kubernetes The Hard Way (docs 01–12); CS ch13; CND ch3, ch11; KUAR ch2",
  "lessons": [
   {
    "id": "5.1",
    "title": "Bản vẽ của cụm: bốn máy, mười chương trình, ai nói chuyện với ai",
    "star": false,
    "slug": "5-1-ban-ve-cum.html",
    "lab": true
   },
   {
    "id": "5.2",
    "title": "Tự làm nhà cấp chứng chỉ: mỗi thành phần có một căn cước",
    "star": false,
    "slug": "5-2-chung-chi.html",
    "lab": true
   },
   {
    "id": "5.3",
    "title": "kubeconfig và Node authorizer: kubelet chỉ được đọc đồ của node mình",
    "star": false,
    "slug": "5-3-node-authorizer.html",
    "lab": true
   },
   {
    "id": "5.4",
    "title": "Bật etcd rồi control plane: đọc từng cờ trong file dịch vụ",
    "star": false,
    "slug": "5-4-bat-control-plane.html",
    "lab": true
   },
   {
    "id": "5.5",
    "title": "Bật một worker: containerd, CNI, kubelet, kube-proxy",
    "star": false,
    "slug": "5-5-bat-worker.html",
    "lab": true
   },
   {
    "id": "5.6",
    "title": "Plugin CNI: kubelet gọi một chương trình, pod có mạng",
    "star": false,
    "slug": "5-6-plugin-cni.html",
    "lab": true
   },
   {
    "id": "5.7",
    "title": "Đường đi giữa hai node: vài dòng `ip route`",
    "star": false,
    "slug": "5-7-route-giua-node.html",
    "lab": true
   },
   {
    "id": "5.8",
    "title": "Nghiệm thu cụm: phá từng thứ rồi đọc triệu chứng",
    "star": false,
    "slug": "5-8-nghiem-thu-cum.html",
    "lab": true
   },
   {
    "id": "5.9",
    "title": "Từ cụm để học tới cụm chạy thật: những gì Hard Way không làm",
    "star": false,
    "slug": "5-9-cum-chay-that.html",
    "lab": true
   }
  ]
 },
 {
  "no": 6,
  "title": "Chạy ứng dụng",
  "read": "KUAR ch4, ch8–12; CND ch5, ch8–10, ch13; `thuc-chien` Phần 12",
  "lessons": [
   {
    "id": "6.1",
    "title": "Deployment và rolling update: thay hết pod mà không rớt request",
    "star": false,
    "slug": "6-1-deployment-rolling.html",
    "lab": true
   },
   {
    "id": "6.2",
    "title": "Ba loại probe: liveness đặt sai làm sập cả hệ thống",
    "star": false,
    "slug": "6-2-ba-loai-probe.html",
    "lab": true
   },
   {
    "id": "6.3",
    "title": "Tắt êm: vì sao lần deploy nào cũng rớt vài request",
    "star": false,
    "slug": "6-3-tat-em.html",
    "lab": true
   },
   {
    "id": "6.4",
    "title": "Request và limit: CPU bị kìm, RAM thì bị giết",
    "star": false,
    "slug": "6-4-request-limit.html",
    "lab": true
   },
   {
    "id": "6.5",
    "title": "ConfigMap và Secret: sửa cấu hình rồi mà app vẫn chạy giá trị cũ",
    "star": false,
    "slug": "6-5-configmap-secret.html",
    "lab": true
   },
   {
    "id": "6.6",
    "title": "PersistentVolume và CSI: xin một cái đĩa mà không cần biết đĩa ở đâu",
    "star": false,
    "slug": "6-6-pv-csi.html",
    "lab": true
   },
   {
    "id": "6.7",
    "title": "StatefulSet: database chạy trên thứ có thể biến mất bất cứ lúc nào",
    "star": false,
    "slug": "6-7-statefulset.html",
    "lab": true
   },
   {
    "id": "6.8",
    "title": "DaemonSet, Job, CronJob: không phải việc nào cũng là web server",
    "star": false,
    "slug": "6-8-job-cronjob-daemonset.html",
    "lab": true
   },
   {
    "id": "6.9",
    "title": "Bảo trì mà không gián đoạn: drain, PodDisruptionBudget, trải đều",
    "star": false,
    "slug": "6-9-drain-pdb.html",
    "lab": true
   },
   {
    "id": "6.10",
    "title": "Autoscaling: thêm pod, thêm node, và vì sao luôn đến muộn",
    "star": false,
    "slug": "6-10-autoscaling.html",
    "lab": true
   }
  ]
 },
 {
  "no": 7,
  "title": "Mạng của cụm",
  "read": "KUAR ch6–7; CS ch12–13; CND ch9; tài liệu chính thức về CNI, Service, Gateway API",
  "lessons": [
   {
    "id": "7.1",
    "title": "Mỗi pod một IP: ba cách nối mạng giữa các node",
    "star": false,
    "slug": "7-1-mang-giua-node.html",
    "lab": true
   },
   {
    "id": "7.2",
    "title": "Service: địa chỉ IP không máy nào sở hữu",
    "star": false,
    "slug": "7-2-service.html",
    "lab": true
   },
   {
    "id": "7.3",
    "title": "EndpointSlice và kube-proxy: pod mới nhận request từ lúc nào",
    "star": false,
    "slug": "7-3-endpointslice-kube-proxy.html",
    "lab": true
   },
   {
    "id": "7.4",
    "title": "DNS trong cụm: một lần gọi `api.example.com` hóa ra nhiều câu hỏi",
    "star": false,
    "slug": "7-4-dns-trong-cum.html",
    "lab": true
   },
   {
    "id": "7.5",
    "title": "Ingress và Gateway API: một cửa vào cho hàng chục dịch vụ",
    "star": false,
    "slug": "7-5-ingress-gateway.html",
    "lab": true
   },
   {
    "id": "7.6",
    "title": "NetworkPolicy: mặc định pod nào cũng gọi được pod nào",
    "star": false,
    "slug": "7-6-network-policy.html",
    "lab": true
   },
   {
    "id": "7.7",
    "title": "eBPF và service mesh: đi vòng qua iptables, và khi nào không cần mesh",
    "star": false,
    "slug": "7-7-ebpf-service-mesh.html",
    "lab": true
   }
  ]
 },
 {
  "no": 8,
  "title": "An toàn",
  "read": "CS ch1–2, ch7–11, ch14–15; KUAR ch14–15; CND ch8, ch10–11",
  "lessons": [
   {
    "id": "8.1",
    "title": "root trong container là root ở đâu: capability, seccomp, user namespace",
    "star": false,
    "slug": "8-1-root-trong-container.html",
    "lab": true
   },
   {
    "id": "8.2",
    "title": "SecurityContext và Pod Security Admission: chặn pod nguy hiểm ở cửa",
    "star": false,
    "slug": "8-2-pod-security-admission.html",
    "lab": true
   },
   {
    "id": "8.3",
    "title": "RBAC và ServiceAccount: token trong pod mở được những gì",
    "star": false,
    "slug": "8-3-rbac-serviceaccount.html",
    "lab": true
   },
   {
    "id": "8.4",
    "title": "Secret trong etcd chỉ là base64: mã hóa, xoay khóa, kho bên ngoài",
    "star": false,
    "slug": "8-4-ma-hoa-secret.html",
    "lab": true
   },
   {
    "id": "8.5",
    "title": "Chuỗi cung ứng: tin một image lạ bằng cách nào",
    "star": false,
    "slug": "8-5-chuoi-cung-ung.html",
    "lab": true
   },
   {
    "id": "8.6",
    "title": "Khi kẻ xấu đã vào trong: sandbox mạnh hơn và phát hiện lúc chạy",
    "star": false,
    "slug": "8-6-sandbox-phat-hien.html",
    "lab": true
   }
  ]
 },
 {
  "no": 9,
  "title": "Mở rộng và phát hành",
  "read": "CND ch9, ch12–14; KUAR ch13, ch15–16; CS ch9",
  "lessons": [
   {
    "id": "9.1",
    "title": "Helm và Kustomize: một ứng dụng, năm môi trường, không chép YAML",
    "star": false,
    "slug": "9-1-helm-kustomize.html",
    "lab": true
   },
   {
    "id": "9.2",
    "title": "CRD và operator: dạy Kubernetes một loại object mới",
    "star": false,
    "slug": "9-2-crd-operator.html",
    "lab": true
   },
   {
    "id": "9.3",
    "title": "Admission webhook và policy: luật của công ty viết thành code",
    "star": false,
    "slug": "9-3-admission-webhook.html",
    "lab": true
   },
   {
    "id": "9.4",
    "title": "GitOps: Git là sự thật, cụm tự kéo về",
    "star": false,
    "slug": "9-4-gitops.html",
    "lab": true
   },
   {
    "id": "9.5",
    "title": "Nhiều cụm, nhiều vùng: khi một cụm không còn đủ",
    "star": false,
    "slug": "9-5-nhieu-cum-nhieu-vung.html",
    "lab": true
   }
  ]
 },
 {
  "no": 10,
  "title": "Bắt bệnh",
  "read": "CND ch5–7, ch15–16; KUAR ch3; CS ch11; tài liệu gỡ lỗi chính thức",
  "lessons": [
   {
    "id": "10.1",
    "title": "Pod kẹt Pending: đọc sự kiện để biết ai đang chặn",
    "star": false,
    "slug": "10-1-pod-pending.html",
    "lab": true
   },
   {
    "id": "10.2",
    "title": "ImagePullBackOff và CrashLoopBackOff: hai cái tên giống nhau, hai tầng khác nhau",
    "star": false,
    "slug": "10-2-imagepull-crashloop.html",
    "lab": true
   },
   {
    "id": "10.3",
    "title": "OOMKilled: app báo còn RAM mà vẫn bị giết",
    "star": false,
    "slug": "10-3-oomkilled.html",
    "lab": true
   },
   {
    "id": "10.4",
    "title": "Service không tới được pod: đi lần theo từng chặng",
    "star": false,
    "slug": "10-4-service-khong-toi-pod.html",
    "lab": true
   },
   {
    "id": "10.5",
    "title": "Container không có shell: `kubectl debug` và ephemeral container",
    "star": false,
    "slug": "10-5-kubectl-debug.html",
    "lab": true
   },
   {
    "id": "10.6",
    "title": "Cụm ốm: chứng chỉ hết hạn, etcd đầy, DNS chập chờn",
    "star": false,
    "slug": "10-6-cum-om.html",
    "lab": true
   },
   {
    "id": "10.7",
    "title": "Diễn tập tổng: cụm hỏng ba chỗ cùng lúc lúc hai giờ sáng",
    "star": false,
    "slug": "10-7-dien-tap-tong.html",
    "lab": true
   }
  ]
 }
];
