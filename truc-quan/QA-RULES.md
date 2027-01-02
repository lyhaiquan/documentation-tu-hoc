# QA-RULES: quy tắc kiểm giao diện các trang trực quan

Đọc lại file này **trước mỗi lần sửa giao diện** trong `truc-quan/`.
Mỗi lỗi mới được báo thì thêm một quy tắc vào cuối danh sách, ghi rõ lỗi gốc.

## Cách kiểm (bắt buộc trước khi báo "xong")

1. Mở trang qua server cục bộ, chạy `qa-check.js` trong console (hoặc qua javascript_tool):
   `await qaCheck({step: 9, ops: 40})`. Script chạy cảnh ở chế độ tạm dừng, thực hiện một chuỗi thao tác,
   lấy mẫu vị trí **thật** của mọi khối mỗi ~60 ms trong lúc chuyển động, và báo số vi phạm của từng quy tắc dưới đây.
   Kết quả phải là 0 vi phạm.
2. Kiểm ở ít nhất 3 cỡ khung: khung mặc định của pane, 1280×800, 1024×768.
3. Sau khi script báo 0, chụp màn hình để nhìn bằng mắt (màu, cân đối, chữ có thật sự dễ đọc).
4. Kiểm **mọi bước** có cảnh, không chỉ bước vừa sửa, nếu đã đổi code dùng chung (`DRAW`, `prism`, `render`, `fit`).

## Khóa `thuc-chien/` (Bên dưới lớp vỏ)

- Animation dạng từng bước (có `#modes` và `#stepbar`): nạp `thuc-chien/qa/qa-buoc.js` rồi chạy `await qaBuoc()`.
  Script đi qua **mọi chế độ, mọi bước** và báo: chữ đè chữ, chữ tràn khung SVG, chữ tràn khỏi ô chứa nó,
  nhãn mũi tên đè lên ô, chữ nhỏ hơn 12 px. Kết quả `issues` phải rỗng ở 3 cỡ khung.
- Chữ trong SVG vẽ qua `TC.svgKit(svg, rộng_viewBox)`: mỗi chữ tự lớn lên để không nhỏ hơn 12,5 px.
  Vì vậy khi thiết kế phải chừa chỗ cho chữ **ở cỡ phóng to khi khung hẹp**: ô hai dòng cần cao ≥ 56 đơn vị,
  nhãn mũi tên giữa hai cột chỉ nên dài ≤ 3–4 ký tự.
- Lab: nạp `thuc-chien/qa/qa-lab.js`, chạy `await qaLab({ bad: [s => s.replace(…), …] })`. Lời giải mẫu phải qua hết;
  code ban đầu và mỗi bản sai (do mình cố ý cài lỗi) phải trượt ít nhất một bài kiểm. Bản sai lại qua hết → bộ kiểm còn lỗ, thêm bài kiểm.
- Kiểm trọn một bài (2 chế độ × 2 khổ + lab): nạp `thuc-chien/qa/qa-bai.js`, chạy `await qaBai({ bad: [["đoạn đúng", "đoạn sai"], …] })`.
- Trang không được rộng hơn khung (cuộn ngang). Lỗi gốc: đoạn `code` dài trong bảng ở bài 1.1 và 3.1 đẩy cả trang rộng ra. `qaBuoc` nay báo lỗi này.
- Hàng nút chế độ (`.modes`) phải tự xuống dòng, không được cuộn ngang. Lỗi gốc: bài 6.2 có 5 chế độ, khung hẹp hiện thanh cuộn trắng và giấu mất nút cuối.
- Ô terminal hoặc bảng đứng một mình dưới cảnh phải kín cả hàng. Lỗi gốc: các bài chỉ có terminal bỏ trống nửa phải ở khung rộng hơn 700 px. `qaBuoc` nay báo lỗi này.
- Ô trong SVG phải cách mép trái, phải của viewBox ít nhất 3 đơn vị. Lỗi gốc: ô "origin" bài 8.7 dính mép phải, mất viền. `qaBuoc` nay báo lỗi này.
- Chữ trong SVG phải hiện đúng màu và font được đặt, và đủ tương phản với nền (từ 4 trở lên). Lỗi gốc: `.stage text{fill;font-family}` trong `tc.css`
  đè mọi màu chữ, nên chú giải "monolith / microservice" bài 10.1 ra chữ trắng, không biết đường nào của ai. CSS chỉ được đặt giá trị mặc định
  (`:not([fill])`). Chữ có màu dùng sắc `--*-t`, không dùng thẳng màu viền. `qaBuoc` nay báo cả hai lỗi này.
- Kiểm hàng loạt mọi bài ở một cỡ khung: nạp `thuc-chien/qa/qa-tat-ca.js`, chạy `await qaTatCa(1024, 768)`.
- Kiểm **cả hai chế độ**: đặt `localStorage['thuc-chien-theme']` = `'giay'` (Sổ tay) rồi `'toi'` (Phòng tối), chạy `qaTatCa` mỗi chế độ.
  Font Be Vietnam Pro của Sổ tay có khung chữ cao và rộng hơn Inter: dòng phụ viết HOA có dấu chồng (Ộ, Ớ) dễ đè dòng tiêu đề,
  và dấu ✓/✕ (`mark`) dễ đè tên dài. Viết dòng phụ chữ thường; ô có `mark` thì tên phải ngắn hơn hẳn chiều rộng ô.
  Chạy `qaTatCa` không chặn: `window.__qa=null; qaTatCa(w,h).then(r=>window.__qa=r)`, rồi hỏi lại `window.__qa`; chỉ chạy một lượt một lúc.
- Ước lượng chiều rộng chữ khi thiết kế: ở khung hẹp, chữ phóng lên khoảng 19,5 đơn vị viewBox; mỗi ký tự rộng ≈ 0,55 × cỡ
  (chữ đậm ≈ 0,58, chữ mono ≈ 0,6). Ô rộng W chứa được khoảng (W − 28) / 10,7 ký tự thường.

## Khóa `container/` (cảnh 3D)

- Hình khối phải đúng quy ước quen thuộc của Docker và Kubernetes, tắt hết nhãn vẫn nhận ra: node là lục giác (thanh kubelet, containerd ở cạnh),
  pod là đĩa tròn có vòm và địa chỉ IP, volume là trụ tím, container là thùng hàng vách tôn có cửa, thành phần Kubernetes là huy hiệu bảy cạnh, Docker là cá voi chở thùng.
  Lấy khối từ `container/khoi-k8s.js`, không tự chế hình khác. Lỗi gốc: mẫu đầu vẽ node là hộp vuông, pod là viên nang, người dùng báo chưa đúng hình.
- Không được trông như đồ chơi trẻ con. Dùng thép sơn cũ (`thep`), than chì, xanh coban trầm và một màu hổ phách cho thứ đang chạy; có đổ bóng; viền sáng mảnh;
  chữ vừa phải, nét 500. Tránh màu kẹo, nhiều màu sặc sỡ cạnh nhau, vòm bong bóng dày, mắt mũi cho cá voi, quả cầu cắm que, chữ to đậm. Lỗi gốc: bản đầu của `roi-vao-trong.html` bị chê "trông như trẻ con".
- Sơ đồ 2D không được thô cứng: khối, đường đi và khung tầng đều bo tròn, bóng đổ nhẹ, không viền cứng quanh mọi khối; nền tránh nâu xỉn. Trang có 5 theme (`THEME` trong `luong-theo-tang.html`);
  đổi màu thì kiểm lại chữ ở **cả 5 theme**, tương phản từ 4,5. Lỗi gốc: bản đầu nền nâu, ô vuông viền mảnh bị chê "thô cứng, màu xấu".
- Mỗi loại ô một hình riêng (`HINH`, `LOAI` trong `luong-theo-tang.html`): API server lục giác, etcd và db hình trụ, Controller bánh răng, Scheduler hình thoi, Ingress cái phễu, kubelet tấm khiên… Loại mới phải có hình mới.
- Tên tầng không được nằm trên đường dữ liệu: đặt ở chỗ trống trong khung tầng. Lỗi gốc: đường đi cắt ngang chữ "Control plane".
- Bài của khóa vẽ bằng `CT.scene` (`container/assets/ct-tang.js`). Kiểm: mở bài, nạp `../qa/qa-ct.js`, chạy `await qaCT()`; mọi mục phải là `ok`
  (chữ đè chữ, đường cắt tên tầng, tương phản ở 5 bộ màu, cuộn ngang). Chạy ở khung rộng và khung 390 px, rồi xem ảnh vài bước ở cả hai kiểu nhìn.
- Hình, nút bấm và lời dẫn phải vừa **một màn hình**: màn rộng từ 1160 px thì bảng điều khiển nằm bên phải hình, nút ở trên cùng bảng và đứng yên ở mọi bước;
  màn hẹp hơn thì nút nằm ngay sát dưới hình, trước lời dẫn. Lỗi gốc (2026-12-30): nút nằm dưới cả hình lẫn lời dẫn, mỗi lần bấm phải cuộn xuống và hình bị khuất.
  `qaKhung()` trong `qa-ct.js` kiểm điều này ở 7 cỡ màn hình, `kiem-trang.mjs` tự chạy nó.
- Tên tầng không được tràn khỏi mép tấm khi hình hẹp lại. Lỗi gốc: chữ "Điều khiển" ở bài 3.1 lòi ra ngoài ở màn 1280 px.
- Khối chưa tồn tại ở bước đó thì vẽ mờ bằng `an`, không để như đang có sẵn. Lỗi gốc: bản đầu bài 7.2 hiện Service ngay ở bước "chưa có Service".
- Kiểm bằng `MAU.dat(p)` ở mọi bước chẵn và cả nửa bước (0,5; 1,5…): lúc bay xuyên qua là lúc dễ lộ khối cắt nhau nhất. Kiểm thêm khung 390 px.

## Tình trạng `page-replacement.html` (2026-12-18)

- Cả 9 bước có cảnh: 0 vi phạm ở khung pane (595×686) và 1024×768 (15 nhịp mỗi bước).
  Bước 9 thêm 1280×800, 1440×900. Người dùng đã duyệt bố cục.
- Chữ trong cảnh tự phóng to khi khung hẹp để không nhỏ hơn `MINPX` (12,5 px); `fit()` tính cả phần phóng này.
- Nhãn trên sàn dùng `valign` ("top"/"bottom") để khi chữ phóng to thì phóng **ra xa** khối, không đè lên khối.

## Tình trạng `phan-tan/ch01-nen-tang.html` (2026-12-18)

- Chưa chạy được `qa-check.js` trong trình duyệt thật: phiên làm trang không có trình duyệt. **Cần chạy lại** theo mục "Cách kiểm" cho 7 bước có cảnh.
- Đã kiểm thay bằng mô phỏng hình học trong Node, chép logic R1/R2/R4 của `qa-check.js` (khối, nhãn, khung, chú thích, viên trạng thái, cả tin nhắn và viên nhãn đang bay),
  lấy mẫu 5 điểm mỗi lần chuyển cảnh, ở 4 khung: pane 595×686, 1024×768, 1280×800 (sân khấu cao 460 và 524). Kết quả 0 vi phạm, kể cả khi giả định chữ rộng hơn 15%.
- Bộ điều khiển chung `phan-tan/pt-ui.js` tính khung nhìn **một lần cho cả vòng chạy** (`everyFrame`), nên cảnh đổi chế độ không tràn khung.
- Lỗi trang trắng đã sửa: `ch01.js` khai báo `const top` ở cấp ngoài cùng, trùng `window.top` nên cả file không chạy. Đổi tên thành `crown`.

## Tình trạng `phan-tan/ch02-giao-tiep.html` (2026-12-18)

- 17 bước: 8 đơn vị × (khái niệm + "Lỗi và cách sửa") và bài ôn tập. 16 bước có cảnh.
- Cũng **chưa chạy `qa-check.js` trong trình duyệt thật**. Mô phỏng Node như Chương 1, 4 khung, giả định độ rộng chữ 0,60, 0,62 và 0,70 em: 0 vi phạm R1/R2/R4.
- Tên cấp ngoài cùng của `ch02.js` đã kiểm: không trùng `pt-core.js`, `pt-ui.js` hay thuộc tính không ghi được của `window` (`top`, `window`, `document`, `location`…).
- Tiêu đề màn và viên nhãn giữ ngắn (khoảng 25 ký tự): ở khung pane, tiêu đề dài tràn mép phải khi chữ rộng 0,70 em.

## Tình trạng `phan-tan/ch03-thoi-gian.html` (2026-12-18)

- 15 bước: 7 đơn vị × (khái niệm + "Lỗi và cách sửa") và bài ôn tập. 14 bước có cảnh. Từ bản 3D: sơ đồ thời gian, biểu đồ, bảng, đồ thị và cảnh ghép; chỉ hai bước lỗi của 3.3 và 3.4 còn dùng hàng khối `row()`.
- **Chưa chạy `qa-check.js` trong trình duyệt thật.** Mô phỏng Node, giả định độ rộng chữ 0,60, 0,62 và 0,70 em: 0 vi phạm R1/R2/R4. Đã xem ảnh vẽ lại từng khung ở cỡ pane.
- Tên cấp ngoài cùng của `ch03.js` đã kiểm như Chương 2.
- Viên nhãn trên nút bên trái giữ dưới khoảng 18 ký tự: dài hơn thì tràn mép trái ở khung pane.

## Tình trạng `phan-tan/ch04-phat-hien-loi.html` (2026-12-18)

- 11 bước: 5 đơn vị × (khái niệm + "Lỗi và cách sửa") và bài ôn tập. Mọi cảnh 3D, ghép từ sơ đồ thời gian, biểu đồ, bảng và đồ thị (mỗi bước 3 đến 6 phần).
- Mô phỏng `qa3.js`: 800x560 không lỗi; khung điện thoại 360x520 còn 19, 390x520 còn 10, 535x520 còn 5 chỗ sát nhau (Chương 1 đến 3 khoảng 200 đến 320).
- Gói tin trên đồ thị để trống chữ, thông tin đặt ở viên nhãn `tg` pha 2, vì chấm gói tin ở nút xuất phát che tên nút.
- Biểu đồ: để trống chữ cuối đường, ghi số ở nhãn điểm `pt` đặt dưới (dy dương), tránh đè nhãn đường ngang `hl`.

## Tình trạng `phan-tan/ch05-bau-lanh-dao.html` (2026-12-18)

- 11 bước: 5 đơn vị (loại trừ tương hỗ, bầu leader, đa số và split brain, lease và fencing, dịch vụ điều phối) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập. Cảnh 3D ghép sơ đồ thời gian, bảng, biểu đồ và đồ thị.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520.
- Bài học điện thoại: cảnh co theo chiều ngang mà chữ giữ cỡ, nên trên sơ đồ thời gian hai nhãn tin cùng làn phải cách nhau ít nhất khoảng 2 đơn vị thời gian; tên làn ngắn (K1, Khoá, ZK), không có dòng phụ; tin đầu tiên bắt đầu từ t ≥ 0.4; nhiều tin toả ra cùng lúc thì chỉ ghi chữ một tin.
- Bảng so sánh 4 mục dùng `grid` thay `chart`: nhãn trục x của biểu đồ chồng nhau ở khung hẹp. Biểu đồ không để cùng lúc vạch "0" ở cả trục x và trục y.
- Ghi chú cuối hàng (`rn`) bị cắt: thay bằng một cột "ghi chú" hoặc "vai trò".

## Tình trạng `phan-tan/ch06-nhan-ban.html` (2026-12-18)

- 23 bước: 11 đơn vị (leader và follower, failover, log nhân bản, độ trễ nhân bản, nhiều leader, không leader và quorum, quorum lỏng, ghi đồng thời, giao thức nhất quán, nhân bản chuỗi, nhân chứng) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520.
- Bài học điện thoại: tên hàng của bảng nằm ở x = 0 với chữ giữ cỡ, nên tên hàng dài đè ô đầu. Tên hàng ngắn (viết tắt như "bán ĐB", "#1", "RYW") hoặc tăng `X0` lên 150–175. Chữ trong ô quá dài tràn sang ô bên mà `qa3` không bắt được: phải xem ảnh, giữ chữ ô khoảng 12 ký tự với `cw` 110–140.
- Sơ đồ thời gian 4 làn: hai làn trên cùng ở xa nên bị co; diễn biến chính đặt ở các làn gần (dưới). Gộp các làn không tham gia thành một làn ("R2, R3").
- Chú thích dài ở bước có sơ đồ thời gian 4 làn đè nhãn "thời gian →": giữ chú thích dưới khoảng 200 ký tự.
- Đồ thị dạng chuỗi: đừng xếp các nút trên một hàng ngang vì tên nút chồng nhau ở khung hẹp; xếp chéo.

## Tình trạng `phan-tan/ch07-mo-hinh-nhat-quan.html` (2026-12-18)

- 17 bước: 8 đơn vị (phổ nhất quán, tuyến tính hoá, khi nào cần, cách triển khai, CAP và PACELC, tuần tự và nhân quả, phiên và cuối cùng, kiểm tự động) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục trong trình duyệt: không xung đột.
- Bảng: hàng có tên hoặc ô dài đặt ở các hàng gần (dưới) vì hàng xa bị co; tăng `X0` lên 195–215 để nới khoảng giữa tên hàng và ô.
- Sơ đồ thời gian có khách nói với hai bên: đặt làn khách ở giữa, tin nhắn hai phía không cắt nhau.
- Biểu đồ nhiều đường hội tụ về một điểm: bỏ nhãn cuối đường (để chú thích nói), nhãn cuối đường nào còn giữ thì ngắn.
- Tiêu đề màn chờ và tiêu đề từng màn giữ khoảng 34–36 ký tự để không xuống dòng ở 360px.
- Nhãn `tg` của nút đồ thị nằm sát đáy: không dùng `dy` dương lớn vì bị cắt ở mép dưới; đặt nhãn phía trên hoặc đổi chỗ nút.
- Nguồn mỏng ghi trên trang: Porcupine, Lowe và Jepsen/Knossos (chỉ có tài liệu dẫn); PACELC (một đoạn ở DBI và DDIA bản Việt); ABD (một câu ở DDIA); mục thứ tự nhân quả bị bỏ ở DDIA ấn bản 2 (bản Việt).

## Tình trạng `phan-tan/ch08-nhat-quan-cuoi-cung.html` (2026-12-18)

- 11 bước: 5 đơn vị (sửa khi đọc, cây Merkle, vector bitmap, CRDT, KV kiểu Dynamo) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục trong trình duyệt: không xung đột.
- Nhãn của gói tin `pk` đè tên nút lúc gói đi ra hoặc tới: để nhãn gói rỗng, ghi số bước bằng `tg` trên nút.
- Cây (Merkle): lá đặt ở y ≤ 210; giá trị băm ghi bằng `t` của nút thay cho `sub` để không bị cắt ở mép dưới.
- Bảng có nhiều cột hẹp: đưa số vào ô thay vì tiêu đề cột vì tiêu đề sát nhau bị đẩy lệch; ô dài dùng chữ số mũ (10³) cho gọn.
- Biểu đồ có dải `vband` và vạch `vl` gần nhau: bỏ nhãn của dải, ghi bằng `pt` ở đáy dải.
- Chú thích dài đẩy hộp chú thích lên đè nhãn trục x: rút chú thích, hoặc chuyển nhãn đường sang `pt`.
- Nguồn mỏng ghi trên trang: vector bitmap (chỉ DBI, bài Gonçalves không có); tính kết hợp và luỹ đẳng của phép gộp (bài Shapiro không có); OR-Set (chỉ nhắc tên).

## Tình trạng `phan-tan/ch09-phan-vung.html` (2026-12-18)

- 17 bước: 8 đơn vị (theo khoá, băm nhất quán, chỉ mục phụ, cân bằng lại, định tuyến, Chord, sinh ID, KV chia shard) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục trong trình duyệt: không xung đột.
- Bảng tự co theo bề rộng nên tăng `cw` không cứu được ô tràn: rút chữ trong ô (≤ 9–10 ký tự khi có 2 cột trở lên ở 360px), đặt hàng có ô dài ở gần.
- Bảng nhiều cột (5 cột bố cục bit) tràn ở 360px: xoay thành nhiều hàng × 2 cột.
- Sơ đồ thời gian: tin nhắn đầu tiên đi ra từ làn trên cùng đè tên làn nếu bắt đầu sớm; cho bắt đầu từ t ≈ 1.8; hai tin nhắn ngược chiều trên cùng cặp làn cách nhau ≥ 2 đơn vị.
- Hai tin nhắn cùng nhãn tỏa ra hai phía từ làn giữa: bỏ nhãn tin nhắn, ghi một `ev` trên làn giữa.
- Dải `vband` dù nhãn rỗng vẫn bị tính là nhãn đè chú thích ở 360px; bỏ dải, dùng `pt`.
- Vòng nhiều nút (Chord, 9 nút): đặt trên elip tâm (250, 145), rx 185, ry 100, bán kính nút 18; tách tay hai nút sát nhau (20 và 21).
- `pk` chạy giữa hai nút bất kỳ, không cần cạnh; mặc định 3 pha nên một nhịp chỉ chạy được 2 chặng nối tiếp, chia đường dài ra nhiều nhịp.
- Nguồn mỏng ghi trên trang: cách 2 ở 9.5 và toàn bộ 9.8 (lab shardkv MIT 6.5840, không có trong sách); cách xử lý đồng hồ lùi, tràn số thứ tự, cấp mã máy tập trung ở 9.7 (suy luận). Ghi rõ chỗ hai ấn bản DDIA lệch nhau về băm nhất quán và số phân vùng mặc định của Cassandra.

## Tình trạng `phan-tan/ch10-giao-dich.html` (2026-12-19)

- 19 bước: 9 đơn vị (ACID, cô lập yếu, bất thường ghi, khả tuần tự, 2PC, 3PC, XA, Calvin/Spanner/Percolator, tránh phối hợp) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- Sơ đồ thời gian 4 làn quá chật ở 360px: rút về 3 làn. Làn trên cùng bị nén nhiều nhất: với 4 làn, tin nhắn đầu tiên bắt đầu từ t ≈ 2.4.
- Tỏa ra từ làn giữa: chỉ ghi nhãn cho một tin nhắn, ưu tiên tin đi xuống. Không đặt `ev` ở đầu làn giữa vì đè tên làn; `ev` thấp dùng tham số up = 0 để nhãn nằm dưới làn.
- Ba nút thẳng hàng thì cạnh chồng lên nhau: xếp thành tam giác. Cạnh nhiều nhãn trùng ("chờ") thay bằng `tg` trên nút.
- Biểu đồ: chú thích dài cộng nhãn trục x dài gây L3 ở 360px; rút chú thích hoặc nhãn trục.
- Tiêu đề nhịp quá 39 ký tự bị cắt ở 360px; kiểm bằng script liệt kê tiêu đề trên 36 ký tự.
- Nguồn mỏng ghi trên trang: truy vấn dò của Calvin (bài báo SIGMOD 2012, không có trong sách); RAMP và hợp lưu bất biến chỉ có trong Petrov. 2PC, XA lấy DDIA ấn bản 1 Ch.9, bản Việt (ấn bản 2) gộp vào Ch.8.

## Tình trạng `phan-tan/ch11-dong-thuan.html` (2026-12-19)

- 15 bước: 7 đơn vị (bài toán đồng thuận, phát tán toàn phần, đồng bộ ảo, ZAB, Paxos, biến thể Paxos, Byzantine) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- `vl` hai vạch dọc trên cùng sơ đồ: nhãn đặt ở đỉnh nên dài là chồng nhau ở 360px; dùng nhãn ≤ 6 ký tự ("view 1", "view 2").
- `pk` có nhãn đi ra từ một nút dễ đè tên nút ở mọi cỡ; để nhãn rỗng, ghi chữ trong chú thích hoặc `tg`.
- Đồ thị 4 nút hình thoi: nút trên cùng đặt y ≈ 50, hai nút hai bên y ≈ 160, nút dưới y ≈ 260; đặt nút hai bên y ≈ 120 thì phối cảnh làm chúng dính vào nút trên.
- Bảng có tiêu đề cột dài ("vòng nhanh", "vòng lại") lệch nhau ở 360px; rút tiêu đề cột ≤ 6 ký tự.
- Nguồn mỏng ghi trên trang: "Paxos Made Simple" không có trong thư mục nguồn (theo Petrov); cài đặt đồng bộ ảo (Isis) chỉ có trong Tanenbaum và van Steen; EPaxos, Flexible Paxos, lời giải tổng quát chỉ có trong Petrov.

## Tình trạng `phan-tan/ch12-raft.html` (2026-12-19)

- 23 bước: 11 đơn vị (máy trạng thái, bầu leader, sao chép nhật ký, an toàn và Hình 8, lưu bền, khách và đọc, ảnh chụp, đổi thành viên, PreVote/CheckQuorum, hiệu năng, kiểm thử) × (khái niệm + "Lỗi và cách sửa") và bài ôn tập 12 câu.
- Mô phỏng `qa3.js`: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- `ev` ở làn trên cùng (kể cả đặt dưới làn) dễ đè tên làn và nhãn tin nhắn ở 360px: đưa máy chủ động (candidate, leader mới, máy bị cô lập) xuống làn dưới cùng, nơi có chỗ.
- Hai tin nhắn liền nhau cùng chiều (nối đuôi) cần cách ≥ 1,6 đơn vị và nhãn ≤ 7 ký tự ("#6–40").
- Bảng Hình 8 (5 hàng × 3 cột): ch 30, gy 8, cw 84 vừa ở 360px với ô "4 nop".
- Nguồn chính là bài báo Raft bản mở rộng, không có trong thư mục sách: ghi rõ trên trang, số trang theo bản 18 trang. Luận án Ongaro (ReadIndex, đổi từng máy, PreVote), lab MIT 6.5840 và bài Cloudflare 27/11/2020 ghi là nguồn mỏng.

## Tình trạng `phan-tan/ch13-kv-nhan-ban.html` (2026-12-19)

- 17 bước: 8 đơn vị (commit log, máy trạng thái thật, khám phá, cân bằng tải phía khách, bảo mật, quan sát, vòng reconcile, Kubernetes) × (khái niệm + "Lỗi và cách sửa") + ôn tập 12 câu. Kiểu cảnh: lưới, biểu đồ, đồ thị, chuỗi thời gian.
- Mô phỏng: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- Làn bootstrap (proglog-0) đặt dưới cùng để nhãn `ev` không đè tên làn; các máy tham gia gửi tin xuống.
- Ô lưới 1 cột rộng 150: chữ ≤ 9 ký tự ở 360px ("lọc được", không "lọc theo trường"); dấu thời gian rút còn "10:02:11".
- Nguồn chính là DSGO Ch.3, Ch.5 đến Ch.10. Vòng reconcile (13.7) chỉ có một đoạn trong DSGO tr.195: phần còn lại lấy từ ghi chú kiến trúc Ouroboros, ghi "Nguồn mỏng" trên trang.

## Tình trạng `phan-tan/ch14-log-su-kien.html` (2026-12-19)

- 17 bước: 8 đơn vị (nhật ký làm nguồn sự thật, Kafka bên trong, giao nhận tin cậy, consumer group, exactly-once, retry và DLQ, xử lý luồng, nhất quán hướng sự kiện) × (khái niệm + "Lỗi và cách sửa") + ôn tập 12 câu.
- Mô phỏng: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- Thêm sách KAFKA, DEDS, EIP vào `BOOKS` trong `pt-core.js`. Kafka bản Việt chỉ dịch Ch.1, 3, 4, 6, 7, 8 và đánh số trang riêng (236 trang): mỗi trích dẫn ghi `{vi}` riêng. DEDS và EIP bản Việt, song ngữ trùng trang bản gốc.
- Ô lưới 4 cột cw 70: chữ ≤ 4 ký tự ("m3", không "m3 · HW"); 3 cột cw 84 vẫn tràn với "leader", "follow": dùng "L", "F" và giải thích trong chú thích.
- Một hành động `fix` bắt đầu lưới trống: phải liệt kê lại mọi ô, `cp:1` chỉ giữ ô của nhịp trước trong cùng hành động.
- Ứng dụng sập giữa chừng (làn chủ động) đặt ở làn dưới cùng để nhãn `ev` "sập" không đè tên làn.
- Nguồn mỏng: lab LAB-G4 (retry, DLQ) không có trong bản sao đang làm; 14.6 dựa vào Kafka Definitive Guide tr.287 và EIP, ghi rõ trên trang.

## Tình trạng `phan-tan/ch15-giao-dich-da-dich-vu.html` (2026-12-19)

- 13 bước: 6 đơn vị (không 2PC, saga, outbox, event sourcing, CQRS và ghép API, API gateway) × (khái niệm + "Lỗi và cách sửa") + ôn tập 12 câu.
- Mô phỏng: 0 lỗi ở cả 800x560, 360x520, 390x520, 535x520; kiểm phạm vi tên toàn cục: không xung đột.
- Ô lưới 2 cột cw 100 ở 360px: chữ ≤ 6 ký tự ("huỷ", "bù", "pivot"); tên hằng dài như APPROVAL_PENDING để trong chú thích, ô chỉ ghi "chờ".
- Tên hàng dài ("giao dịch A") đè ô đầu ở 360px: viết tắt ("GD A") và giải thích trong chú thích.
- Chú thích dài ở biểu đồ đè nhãn trục ở 360px (lỗi L3 với nhãn rỗng): rút chú thích dưới khoảng 170 ký tự.
- Hai hành động cần làn chủ động khác nhau thì dùng hai view `seq` với thứ tự làn khác nhau.
- Nguồn mỏng: lab LAB-D2, D3, D4 và mã Ouroboros (cloud/compute, outbox, gateway) không có trong bản sao đang làm; ghi rõ trên trang.

## Tình trạng `phan-tan/ch16-chiu-loi.html` (2026-12-19)

- 13 bước: 6 đơn vị (dư thừa và TMR, checkpoint và đường khôi phục, ghi nhật ký tin, recovery-oriented computing, mô hình hệ thống và thực tế, chaos) × (khái niệm + "Lỗi và cách sửa") + ôn tập 12 câu.
- `smoke3.js`: chạy hết, không lỗi. `qa3.js`: 0 lỗi ở 800x560, 535x520, 390x520, 360x520, 380x440. `ROT=1` ở 800x560 còn 724, ngang Ch.14 (912) và Ch.15 (713).
- **Đã kiểm trong trình duyệt thật** (server cục bộ): bước 1 ở khung pane; bước 2, 4, 6, 8, 10, 11, 13 ở 1280×800; bước 2, 4 ở 375×812. Console không lỗi; link sách mở `../../sach/…#page=N`, ôn tập có 12 câu.
- Mọi khung của bước 3, 4, 5, 7, 9, 10, 12 ở 360x520 đã xem bằng mắt qua ảnh SVG do `qa3.js` xuất (ghép thành một trang lưới rồi mở trong trình duyệt). Cách này nhanh hơn bấm từng nhịp.
- Đồ thị 3 hàng × 3 cột (TMR, 9 nút, 12 cạnh): ở 375px hàng trên cùng bị phối cảnh ép, nút và nhãn gần dính nhau. Đặt `cam:{pitch: 1.3}` cho riêng khung nhìn đó (nhìn từ trên cao hơn) là đọc rõ. `qa3` không bắt được lỗi này: phải xem ảnh.
- Tiêu đề màn chờ ≤ 34 ký tự (đã rút "Khởi động lại không phải lúc nào cũng cứu", 41 ký tự). Ô lưới 1 cột cw 150 giữ ≤ 9 ký tự ("bán ĐB", không "bán đồng bộ").
- Biểu đồ có hai `pt` cùng ở đáy (y gần 0) cách nhau dưới 1,5 đơn vị x thì nhãn chồng nhau (L1): đặt điểm thứ hai ở đỉnh đường, nhãn phía trên (dy âm).
- Lỗi có sẵn, không do Ch.16, chưa sửa: ở 375px viên trạng thái "Đang chạy · Space để dừng" bị nút "Góc chuẩn" đè (thấy cả ở Ch.15). Sửa trong `pt.css`/`pt-ui.js` thì phải kiểm lại mọi chương.
- Nguồn mỏng ghi trên trang: Jepsen, Porcupine, các lệnh `make` của Ouroboros không có trong bản sao; chaos dựa vào DDIA Ch.1 và giáo án DIS-15, DIS-19. Không nhắc lại mô hình lỗi (1.5), PBFT (11.7), Chandy–Lamport (3.7), kiểm thử Raft (12.11): trang dẫn sang các mục đó.

## Tình trạng `phan-tan/ch17-thiet-ke.html` (2026-12-19)

- 13 bước: 6 đơn vị (từ một máy tới hàng triệu người dùng, ước lượng nhanh, rate limiter phân tán, chat và thông báo, xử lý theo lô, đọc một hệ thật) × (khái niệm + "Lỗi và cách sửa") + ôn tập 12 câu. Mục lục giờ đủ 17/17 chương.
- `smoke3.js`: chạy hết, không lỗi. `qa3.js`: 0 lỗi ở 800x560, 535x520, 390x520, 360x520, 380x440. `ROT=1` ở 800x560 còn 832, ngang Ch.14 (912) và Ch.16 (724).
- Mọi khung của 12 bước có cảnh ở 360x520 đã xem bằng mắt qua ảnh SVG ghép lưới. Trang thật trong trình duyệt: console không lỗi, link sách mở `../../sach/…#page=N`, ôn tập 12 câu.
- **Chữ trên chấm gói tin (`pk`) ở đồ thị `graph` gây phần lớn lỗi L1** (lần đầu 28 lỗi ở 800x560, 126 ở 380x440): chấm xuất phát ngay trên nút, chữ đè tên nút. Quy tắc: ở `graph`, chữ của `pk` để trống; nghĩa của luồng ghi lên cạnh (`e:{"a-b":{tone, text}}`) hoặc viên nhãn `tg`. Cạnh đã `cut` thì đặt lại `text:""`, nếu không chữ cũ vẫn nằm trên cạnh bị cắt.
- **Biểu đồ: vạch chia trục trùng gốc toạ độ** ("0" của trục x và trục y) chồng nhau; vạch ở đúng đầu mút trục x chồng nhãn trục ("phút →"). Bỏ vạch 0 thừa, nới miền x thêm khoảng 15% để vạch cuối không ở đầu mút. Biểu đồ 5 cột ở khung hẹp: không ghi tên dưới trục, ghi tên trên đầu cột và đưa con số vào chú thích.
- Đồ thị có hàng nút trên cùng (y ≤ 70) dày nút hoặc nút xa nhau theo chiều ngang (luồng tin chat 8 nút, HDFS): đặt `cam:{pitch: 1.3}` như TMR ở Ch.16. Fan-out một nút tới nhiều nút: xếp dọc (nguồn trên, đích dàn hàng ngang ở dưới gần người xem) thay vì dàn đích theo chiều sâu.
- Nguồn mỏng ghi trên trang: paper MapReduce, GFS, Spanner, ZooKeeper, Aurora, FaRM và MIT 6.5840 không có trong kho; Aurora, FaRM không có trong cả 11 cuốn của khoá (đã tra từng cuốn) nên không dạy. Mã `cloud/gateway` của Ouroboros không có trong bản sao. DDIA Ch.10 ấn bản 1 được viết lại thành Ch.11 ở bản Việt ấn bản 2: các mục skewed join, map-side join, Voldemort, preemption 5%, toán tử tất định không còn, nên các trích dẫn đó không có link bản Việt.

## Cảnh 3D của khoá Phân tán (2026-12-18, từ bản này mọi chương đều 3D)

- Mọi cảnh vẽ bằng bộ vẽ 3D chung `phan-tan/pt-3d.js` (SVG phối cảnh, không cần WebGL). Cảnh khối cũ đi qua `fromIso`; sơ đồ thời gian, biểu đồ, bảng, đồ thị dùng `V3("seq"|"chart"|"grid"|"graph", …)`, cảnh nhiều phần dùng `mix3`.
- Mỗi loại có góc nhìn mặc định dễ đọc (`CAM3`): sơ đồ thời gian, bảng nhìn gần từ trên; biểu đồ dựng đứng nhìn chếch; khối nhìn chéo. Chương mới dùng đúng các góc này, không tự đặt góc khác trừ khi cần.
- Sơ đồ thời gian luôn có trục có mũi tên và nhãn "thời gian →". Làn đầu tiên nằm trên cùng màn hình (sàn dùng Z = −Y).
- Thanh camera: "Góc chuẩn", "Từ trên", "Tự xoay". Tự xoay **tắt mặc định**. Kéo để xoay; đổi bước thì về góc chuẩn.
- Khung nhìn tính theo **từng góc nhìn** trên mọi nhịp của cảnh (`fitCam`), để cảnh không lệch hay thừa chỗ trống.
- Nhãn: nhãn cố định đặt trước; nhãn tự do (viên nhãn, chữ trên mũi tên, chữ giữa trên sàn) tìm chỗ ít chồng nhất, nhãn thường dời tối đa 34 px. Nhãn dưới khối bám mép dưới của khối (`under`). Chữ thu theo `TS` nhưng không dưới 0,92 (khoảng 12 px trên điện thoại). Khung hẹp hơn 480 px: nhãn nhiều dòng gộp một dòng.
- Khung gần vuông hay dọc (điện thoại, vùng vẽ cao hơn 0,6 lần bề rộng): `stretchOf` giãn **khoảng cách** giữa các vật theo chiều sâu sàn (tối đa 2,7 lần) hoặc chiều cao tường biểu đồ (tối đa 1,8 lần), không giãn hình dạng vật. Nhờ vậy cảnh dùng phần cao còn trống và các làn, hàng, nút cách nhau xa hơn.
- Chọn kiểu cảnh theo nội dung: diễn biến giữa nhiều nút theo thời gian thì dùng sơ đồ thời gian; so sánh con số thì biểu đồ; trạng thái nhiều ô thì bảng; quan hệ giữa các nút thì đồ thị. Chỉ giữ cảnh khối khi bản thân khối là ý chính (Chương 1: 1.1, 1.6).
- Chấm gói tin (`pk`) xuất phát cùng một nút trong cùng pha thì để chữ trống, chỉ ghi chữ trên chiều trả về; nếu không, các nhãn chồng nhau ngay ở nút gửi.

### Kiểm cảnh 3D (bắt buộc khi đổi `pt-3d.js`, `pt-core.js`, `pt-ui.js` hay cảnh của một chương)

1. `node phan-tan/qa/smoke3.js phan-tan pt-core.js pt-3d.js chNN.js pt-ui.js`: chạy từng bước với DOM giả, bấm thanh camera, kéo xoay. Phải báo "chạy hết, không lỗi".
2. `VIEWS=800x560,535x520,380x440 node phan-tan/qa/qa3.js <thư mục có pt-core.js, pt-3d.js, pt.css, chNN.js> chNN.js <thư mục svg>`: báo chồng nhãn (L1), nhãn trôi xa (L2), nhãn đè chú thích hay thanh camera (L3), vật ra ngoài khung (V1/V2). `ROT=1` kiểm thêm góc xoay và góc từ trên.
3. Kiểm thêm `VIEWS=360x520,390x520` cho điện thoại. Số liệu 2026-12-18 (chữ 0,92, có giãn khung dọc): 800x560 Ch1 11, Ch2 12, Ch3 58; 360x520 Ch1 320, Ch2 312, Ch3 206 (trước đó với chữ 0,8: 247, 291, 236). Phần lớn còn lại là số trên cột và vạch trục biểu đồ ở khung hẹp.
4. Ghép ảnh một khung mỗi bước và nhìn bằng mắt. Lỗi còn lại chấp nhận được: chữ số trục biểu đồ sát nhau, nhãn sát nhau ở khung điện thoại.
5. **Chưa kiểm trong trình duyệt thật** (kéo xoay, nút camera, tốc độ khung hình). Khi có trình duyệt, kiểm lại ở pane, 1280×800 và điện thoại.

## Quy tắc

### R1. Không khối nào chồng lên khối nào (kể cả giữa chừng animation)
- Lỗi gốc: các trang a, c, b trên làn ACTIVE và e, f trên làn INACTIVE đè nhau.
- Với hình chiếu iso của trang này, tia nhìn đi theo hướng (1, 1, 1). Hai khối cùng độ cao, rộng `w`, cao `h`, xếp dọc trục x
  cách nhau `pitch` sẽ **không** che nhau trên màn hình khi `pitch ≥ w + min(d, h)`. Trục y cũng vậy.
- Khối đổi chỗ không được trượt xuyên qua khối khác. Đi theo **hành lang trống**: rời làn → chạy dọc hành lang → vào chỗ mới,
  mỗi đoạn là một pha riêng. Mỗi nhịp chỉ một khối đổi làn.
- Số khối trên một làn không được vượt số ô của làn (`CAP`). Logic mô phỏng phải chặn trước khi tràn.

### R2. Không khối nào che nhãn chữ
- Lỗi gốc: khối đè lên nhãn "ACTIVE · nóng, không bị đuổi" và "INACTIVE · bị đuổi từ đầu bên trái".
- Nhãn đặt ở vùng **không có ô và không có đường bay** (ví dụ: nối dài sau đuôi làn). Không đặt nhãn trên mặt bên của bệ
  mà khối khác bay ngang qua.
- Nhãn chữ thẳng đứng nằm ngang, còn làn chạy chéo: đặt nhãn sao cho phần chữ kéo dài về phía làn **đi xa** khỏi chữ.

### R3. Chữ phải đọc được
- Lỗi gốc: chữ a, b, c, e, f trên mặt khối nhỏ (9.5) và xoay theo mặt nghiêng, gần như không đọc được.
- Chữ định danh trên khối: **thẳng đứng** (không skew theo mặt), đặt ở tâm mặt trên, cỡ hiển thị ≥ 12 px sau khi scale.
- Nhãn dài thì tách dòng: dòng tiêu đề đậm + dòng phụ nhỏ hơn, thay vì một dòng dài.

### R4. Cảnh nằm trọn trong khung, có lề an toàn
- Lỗi gốc: khối đĩa bị cắt ở mép trái, nhãn chỉ còn chữ "a".
- `fit()` phải tính cả nhãn chữ, mũi tên, bóng đổ, chứ không chỉ khung các khối.
- Lề tính bằng **pixel màn hình**: ≥ 24 px hai bên, chừa chỗ cho viên trạng thái ở trên và bong bóng chú thích ở dưới.
- Không vật thể nào (kể cả lúc đang bay) nằm ngoài khung sân khấu hoặc dưới bong bóng chú thích.

### R5. Mũi tên phải có nghĩa
- Lỗi gốc: các vạch »» / «« trang trí trôi lơ lửng, không rõ luồng nào đi đâu.
- Không dùng mũi tên trang trí. Mỗi mũi tên nối **từ nguồn tới đích** của một luồng có thật (ví dụ: đầu inactive → đĩa),
  và có chữ nói luồng đó là gì.

### R6. Không lộ ký hiệu soạn thảo ra trang

`[[x]]`, dấu backtick, `*x*`, `&lt;/code>` chỉ được đổi thành thẻ trong khối code; viết trong bảng hay đoạn văn thì hiện nguyên chữ.
Viết thẳng `<b>`, `<code>`, `<em>`. Kiểm mọi khóa: `python3 truc-quan/qa-chu-lo.py`. Lỗi gốc: 64 chỗ ở ba khóa (2027-01-02).

### R7. Dockerfile không có chú thích cuối dòng

Docker chỉ hiểu `#` ở đầu dòng. `COPY . .  # ...` làm hỏng build, `CMD ["node"]  # ...` âm thầm thành dạng shell. Đặt chú thích ở dòng riêng phía trên. Cùng script trên kiểm.

## Khóa `he-thong/` (Lập trình hệ thống và kernel)

- Người dùng chê kiểu "ô hộp nối dây" là xấu (2026-12-25) và chọn **khối 3D**. Animation của khóa này vẽ bằng `HT.scene`
  (`he-thong/assets/ht-3d.js`), không dùng `TC.stepper`. Mỗi bước phải có thứ chuyển động có nghĩa: khối bay, hạt chạy trên dây, tia ngắt, đồng hồ quay.
- Màu chủ đạo: nâu sô cô la, vàng bơ, xanh coban (`he-thong/assets/ht.css`). Đỏ chỉ cho lỗi, xanh lá chỉ cho "đã đúng".
- Kiểm: `node truc-quan/he-thong/qa/kiem-trang.mjs <file bài> <thư mục ảnh>`: mọi mục phải `ok`, rồi mở ảnh ghép nhìn bằng mắt.
- Khối bay (`from`) phải đi trong khe trống: chọn `lift` để không xuyên qua khối đang đứng. Lỗi gốc: bản chép ở bài 2.1 bay lẩn sau khối bên cạnh.

## Khóa "Mổ xẻ hệ thống lớn" (`ben-trong/`, kiểu "hành trình")

- Kiểm: `node ben-trong/qa/kiem-hanh-trinh.mjs <bài.html> [thư_mục_ảnh]`. Phải ra `ĐẠT`: không chữ đè chữ, message không che chữ,
  không tràn khung, chữ từ 12 px ở 4 cỡ màn hình, đủ tương phản ở hai nền. Sau đó vẫn phải xem ảnh.
- Hình là hàm của nhịp `T` (`ve(T)`), nên kiểm được mọi nhịp và cả lúc đang bay. Không dùng trạng thái ẩn ngoài `T`.
- Sơ đồ system design phải dùng ký hiệu quen thuộc, mỗi loại một hình: database hình trụ, hàng đợi ống nằm, load balancer vòng tròn chia mũi tên,
  cache trụ có tia sét, dịch vụ lục giác, worker bánh răng, object storage cái xô, hệ thống ngoài tòa nhà có cột… Lấy từ `HINH` trong `ben-trong/assets/dung-dan.js`. Không vẽ toàn hộp chữ nhật.
- Dây không được cắt chữ hay xuyên qua khối khác, chấm chạy phải đi đúng trên dây đang hiện (`KIEM_THEM` kiểm việc này).
- Khối bị khung nhìn cắt thì làm mờ và giấu tên, không để chữ cụt ở mép.
- Link ra tài liệu, sách, trang ngoài phải mở ở tab mới (`target="_blank" rel="noopener"`). `tao-bai.py` tự thêm. Lỗi gốc: bấm nguồn là mất trang đang học.
- Đầu dây nào cũng phải chạm một khối đang hiện, hoặc nhập vào dây khác. `KIEM_THEM` báo "dây hở đầu". Lỗi gốc: khối trôi dần giữa hai mốc vị trí xa nhau nên dây trỏ vào chỗ trống.
