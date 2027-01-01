// Ô của CPU c: m.load("doc" + c), giá trị = goi(số tầng lồng, pha)
// Pha chung: "pha" (0 hoặc 1). Danh sách: "next0" là đầu, nút n có "next" + n và "val" + n.

function* docBatDau(m, cpu) {                       // rcu_read_lock
  const v = yield m.load("doc" + cpu);
  if (soLong(v) > 0) {
    yield m.store("doc" + cpu, goi(soLong(v) + 1, phaCua(v)));   // lồng: giữ pha cũ
  } else {
    const p = yield m.load("pha");
    yield m.store("doc" + cpu, goi(1, p));
  }
}

function* docKetThuc(m, cpu) {                      // rcu_read_unlock
  const v = yield m.load("doc" + cpu);
  yield m.store("doc" + cpu, goi(soLong(v) - 1, phaCua(v)));
}

function* gan(m, o, n) {                            // rcu_assign_pointer
  yield m.storeRelease(o, n);
}

function* dongBo(m) {                               // synchronize_rcu
  yield m.khoa();                                   // mỗi lúc một grace period
  for (let lan = 0; lan < 2; lan++) {               // phải lật HAI lần
    const moi = 1 - (yield m.load("pha"));
    yield m.store("pha", moi);
    for (let c = 0; c < m.soCpu; c++)
      yield m.doiDen("doc" + c, v => soLong(v) === 0 || phaCua(v) === moi);
  }
  yield m.mo();
}

function* goiSau(m, n) {                            // call_rcu: xếp hàng rồi về ngay
  yield m.xep(n);
}

function* xuLy(m) {                                 // luồng RCU xử lý một lô
  const lo = yield m.layHet();                      // chốt lô TRƯỚC khi đợi
  if (lo.length === 0) return;
  yield* dongBo(m);
  for (const n of lo) yield m.giaiPhong(n);
}

function* themSau(m, truoc, n, val) {               // list_add_rcu
  yield m.store("val" + n, val);
  yield m.store("next" + n, yield m.load("next" + truoc));
  yield* gan(m, "next" + truoc, n);                 // xuất bản SAU CÙNG
}

function* go(m, truoc, n) {                         // list_del_rcu
  yield m.store("next" + truoc, yield m.load("next" + n));
  // next của n giữ nguyên: người đang đứng ở n còn đi tiếp được
}
