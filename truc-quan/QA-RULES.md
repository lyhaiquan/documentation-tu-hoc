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

## Tình trạng `page-replacement.html` (2026-12-18)

- Cả 9 bước có cảnh: 0 vi phạm ở khung pane (595×686) và 1024×768 (15 nhịp mỗi bước).
  Bước 9 thêm 1280×800, 1440×900. Người dùng đã duyệt bố cục.
- Chữ trong cảnh tự phóng to khi khung hẹp để không nhỏ hơn `MINPX` (12,5 px); `fit()` tính cả phần phóng này.
- Nhãn trên sàn dùng `valign` ("top"/"bottom") để khi chữ phóng to thì phóng **ra xa** khối, không đè lên khối.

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

## Khóa `he-thong/` (Lập trình hệ thống và kernel)

- Người dùng chê kiểu "ô hộp nối dây" là xấu (2026-12-25) và chọn **khối 3D**. Animation của khóa này vẽ bằng `HT.scene`
  (`he-thong/assets/ht-3d.js`), không dùng `TC.stepper`. Mỗi bước phải có thứ chuyển động có nghĩa: khối bay, hạt chạy trên dây, tia ngắt, đồng hồ quay.
- Màu chủ đạo: nâu sô cô la, vàng bơ, xanh coban (`he-thong/assets/ht.css`). Đỏ chỉ cho lỗi, xanh lá chỉ cho "đã đúng".
- Kiểm: `node truc-quan/he-thong/qa/kiem-trang.mjs <file bài> <thư mục ảnh>`: mọi mục phải `ok`, rồi mở ảnh ghép nhìn bằng mắt.
- Khối bay (`from`) phải đi trong khe trống: chọn `lift` để không xuyên qua khối đang đứng. Lỗi gốc: bản chép ở bài 2.1 bay lẩn sau khối bên cạnh.
