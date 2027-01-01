// Máy chạy từng lệnh. LUÔN viết yield trước mỗi lệnh m.…
//   m.load(o), m.store(o, v), m.storeRelease(o, v), m.doiDen(o, v => điều_kiện)
//   m.khoa(), m.mo()          khóa của grace period
//   m.xep(n), m.layHet()      hàng đợi callback; m.giaiPhong(n) trả nút n
// Ô của CPU c: "doc" + c = goi(số tầng lồng, pha). Đọc lại bằng soLong(v), phaCua(v).
// Pha chung: "pha". Danh sách: "next0" là đầu; nút n có "next" + n, "val" + n.
// Bản này chạy đúng khi không ai đọc trong lúc người khác sửa.

function* docBatDau(m, cpu) {}

function* docKetThuc(m, cpu) {}

function* gan(m, o, n) {
  yield m.store(o, n);
}

function* dongBo(m) {}

function* goiSau(m, n) {
  yield m.giaiPhong(n);
}

function* xuLy(m) {}

function* themSau(m, truoc, n, val) {
  const sau = yield m.load("next" + truoc);
  yield* gan(m, "next" + truoc, n);
  yield m.store("val" + n, val);
  yield m.store("next" + n, sau);
}

function* go(m, truoc, n) {
  yield m.store("next" + truoc, yield m.load("next" + n));
  yield m.store("next" + n, 0);
}
