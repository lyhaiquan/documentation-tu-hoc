// Mỗi lệnh bộ nhớ phải viết với yield:
//   const v = yield load("co");     yield store("co", 1);
//   loadAcq(a)  storeRel(a, v)  mb()  rmb()  wmb()
// Bản này đúng khi chỉ có một CPU. Sửa cho đúng trên máy yếu, mà không thừa rào.

// 1. Gửi một giá trị (CPU 0 gọi send, CPU 1 gọi recv)
function* send(v) {
  yield store("du_lieu", v);
  yield store("co", 1);
}
function* recv() {
  while ((yield load("co")) !== 1) { }
  return yield load("du_lieu");
}

// 2. Seqlock: một người ghi, người đọc không khóa. seq lẻ = đang ghi.
function* seqWrite(a, b) {
  const s = yield load("seq");
  yield store("seq", s + 1);
  yield store("a", a);
  yield store("b", b);
  yield store("seq", s + 2);
}
function* seqRead() {
  while (true) {
    const s1 = yield load("seq");
    if (s1 % 2 === 1) continue;
    const a = yield load("a");
    const b = yield load("b");
    const s2 = yield load("seq");
    if (s1 === s2) return [a, b];
  }
}

// 3. Khóa Peterson cho hai CPU (i là 0 hoặc 1)
function* lock(i) {
  const j = 1 - i;
  yield store("flag" + i, 1);      // tôi muốn vào
  yield store("turn", j);          // nhường bạn
  while ((yield load("flag" + j)) === 1 && (yield load("turn")) === j) { }
}
function* unlock(i) {
  yield store("flag" + i, 0);
}
