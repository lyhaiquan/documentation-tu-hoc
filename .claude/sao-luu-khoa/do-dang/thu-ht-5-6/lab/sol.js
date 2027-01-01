// 1. Gửi một giá trị
function* send(v) {
  yield store("du_lieu", v);
  yield storeRel("co", 1);                 // dữ liệu phải tới trước cờ
}
function* recv() {
  while ((yield loadAcq("co")) !== 1) { }  // thấy cờ rồi mới được đọc dữ liệu
  return yield load("du_lieu");
}

// 2. Seqlock
function* seqWrite(a, b) {
  const s = yield load("seq");
  yield store("seq", s + 1);
  yield wmb();                             // "lẻ" tới trước dữ liệu
  yield store("a", a);
  yield store("b", b);
  yield storeRel("seq", s + 2);            // dữ liệu tới trước "chẵn"
}
function* seqRead() {
  while (true) {
    const s1 = yield loadAcq("seq");       // đọc seq rồi mới đọc dữ liệu
    if (s1 % 2 === 1) continue;
    const a = yield load("a");
    const b = yield load("b");
    yield rmb();                           // đọc xong dữ liệu rồi mới đọc lại seq
    const s2 = yield load("seq");
    if (s1 === s2) return [a, b];
  }
}

// 3. Khóa Peterson
function* lock(i) {
  const j = 1 - i;
  yield store("flag" + i, 1);
  yield storeRel("turn", j);               // flag tới trước turn
  yield mb();                              // hai lệnh ghi ra tới RAM rồi mới đọc (store → load)
  while ((yield loadAcq("flag" + j)) === 1 && (yield loadAcq("turn")) === j) { }
}
function* unlock(i) {
  yield storeRel("flag" + i, 0);           // việc trong vùng găng tới trước lời nhả
}
