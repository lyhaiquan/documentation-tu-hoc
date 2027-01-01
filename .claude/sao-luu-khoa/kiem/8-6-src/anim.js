const QX = i => 20 + i * 146;
const LOOP = [
  { q: [["GET p:1", "10 µs"], ["GET p:2", "10 µs"], ["SET c:9", "10 µs"], ["GET p:3", "10 µs"]], run: "GET p:7", sub: "10 µs rồi lệnh kế", wait: "hàng gần như trống", p: "luồng chính bận 20%", st: "ok",
    term: [T("20.000 lệnh/s × 10 µs = 20% một core", "ok")],
    n: "Một luồng lấy lệnh từ các kết nối, chạy xong lệnh này mới sang lệnh kia. Mỗi lệnh cỡ 10 µs nên hàng chờ gần như không tồn tại, dù chỉ có một luồng." },
  { q: [["GET p:1", "chờ"], ["GET p:2", "chờ"], ["SET c:9", "chờ"], ["GET p:3", "chờ"]], run: "KEYS cart:tmp:*", sub: "duyệt 5 triệu key", wait: "bắt đầu dồn", p: "0 ms / 700 ms", st: "bad",
    term: [T("cron-cleanup: KEYS cart:tmp:*", "warn")],
    n: "Cron gửi KEYS. Lệnh này phải xem từng key trong 5 triệu key rồi mới trả lời. Không có cơ chế nào tạm dừng nó để chạy GET trước." },
  { q: [["GET p:1", "chờ"], ["GET p:2", "chờ"], ["SET c:9", "chờ"], ["GET p:3", "chờ"], ["GET p:4", "chờ"], ["…", "thêm"]], run: "KEYS cart:tmp:*", sub: "vẫn đang duyệt", wait: "7.000 lệnh đang chờ", p: "350 ms / 700 ms", st: "bad",
    term: [T("hàng chờ: 7.000 lệnh", "err")],
    n: "Request vẫn đến 20.000 mỗi giây, còn số lệnh được chạy là không. Nửa chặng đã có 7.000 lệnh nằm trong bộ đệm của các kết nối." },
  { q: [["GET p:1", "700 ms"], ["GET p:2", "700 ms"], ["SET c:9", "699 ms"], ["GET p:3", "699 ms"], ["GET p:4", "698 ms"], ["…", "14.000"]], run: "trả kết quả KEYS", sub: "xong sau 0,7 s", wait: "14.000 lệnh đã chờ", p: "max 703 ms, p99 102 ms", st: "warn",
    term: [T("SLOWLOG: KEYS 702114 µs (không có GET nào)", "err")],
    n: "KEYS xong thì hàng chờ được xả. SLOWLOG chỉ thấy KEYS, vì thời gian xếp hàng của GET không tính vào thời gian chạy của GET." },
  { q: [["SCAN 0", "100 key"], ["GET p:1", "chờ ít"], ["GET p:2", "chờ ít"], ["SCAN 312", "100 key"], ["GET p:3", "chờ ít"], ["SET c:9", "chờ ít"]], run: "SCAN 0 COUNT 100", sub: "vài chục µs", wait: "GET chen giữa được", p: "p99 về cỡ 1 ms", st: "ok", good: 1,
    term: [T("SCAN 0 MATCH cart:tmp:* COUNT 100", "p"), T("50.000 lượt ngắn, không lượt nào vào slowlog", "ok")],
    n: "SCAN chia cùng công việc thành khoảng 50.000 lượt nhỏ. Tổng CPU không giảm, nhưng giữa hai lượt luồng chính phục vụ được các lệnh khác." },
];
const RH = (a, b, n, o = {}) => ({ a, b, n, ...o });
const REHASH = [
  RH(["a, e", "b", "c", "d, f"], null, "Bảng 4 ô đã có 6 key, các ô bắt đầu nối chuỗi. Tra một key phải duyệt chuỗi trong ô, chuỗi càng dài càng chậm.", { v: "6 key trên 4 ô: cần bảng lớn hơn", term: [T("load factor vượt 1", "warn")] }),
  RH(["a, e", "b", "c", "d, f"], ["", "", "", "", "", "", "", ""], "Redis cấp bảng 8 ô nhưng chưa chuyển gì. Từ giờ tới khi xong, cả hai bảng cùng nằm trong RAM.", { at: 0, v: "Hai bảng cùng tồn tại", term: [T("cấp bảng mới, rehashidx = 0", "p")] }),
  RH(["đã chuyển", "b", "c", "d, f"], ["a", "", "", "", "e", "", "", ""], "Lệnh kế tiếp đụng vào bảng làm thêm một việc nhỏ: chuyển ô 0 sang. Công việc lớn được trả góp qua hàng triệu lệnh.", { at: 1, hl: [0, 4], v: "Mỗi lệnh chuyển một ô", term: [T("GET x → chuyển thêm ô 0", "ok")] }),
  RH(["đã chuyển", "đã chuyển", "c", "d, f"], ["a", "b", "", "", "e", "", "", ""], "Tra cứu trong lúc này phải ngó bảng cũ rồi bảng mới. Key mới thì chỉ thêm vào bảng mới, nên bảng cũ chỉ vơi đi.", { at: 2, hl: [1], v: "Tra cứu ngó cả hai bảng", term: [T("GET b → bảng cũ trống ô 1 → bảng mới", "p")] }),
  RH(null, ["a", "b", "c", "d", "e", "f", "", ""], "Ô cuối chuyển xong thì bỏ bảng cũ. Không lệnh nào phải dừng lâu để chờ việc mở rộng.", { hl: [0, 1, 2, 3, 4, 5], v: "Xong, giải phóng bảng cũ", good: 1, term: [T("rehash xong", "ok")] }),
];
const FK = (c, k, ram, table, v, n, term, o = {}) => ({ c, k, ram, table, v, n, term, ...o });
const S4 = ["chung", "chung", "chung", "chung", "chung", "chung"];
const FORK = [
  FK(S4, null, "thêm 0", "20 MiB phải sao", "Trước BGSAVE: một tiến trình, 10 GiB", "Dữ liệu 10 GiB nằm trong khoảng 2,6 triệu trang 4 KiB. Ở đây vẽ sáu trang cho dễ nhìn.", [T("used_memory_human:10.00G", "p")]),
  FK(S4, S4, "thêm ≈ 0", "đã sao 20 MiB", "fork: chặn luồng chính một lúc ngắn", "fork không sao dữ liệu, chỉ sao bảng trang để tiến trình con nhìn thấy cùng các trang. Việc sao bảng vẫn chặn luồng chính, lâu hơn khi dữ liệu lớn hơn.", [T("BGSAVE → fork()", "p"), T("latest_fork_usec:150000 (minh họa)", "warn")]),
  FK(["chung", "bản mới", "chung", "chung", "chung", "chung"], ["chung", "bản cũ", "chung", "chung", "chung", "chung"], "thêm 1 trang", "con vẫn đọc ảnh cũ", "Cha ghi vào trang 2: kernel sao trang đó", "Một lệnh SET rơi vào trang 2. Kernel sao trang trước khi cho cha ghi, nên con vẫn thấy dữ liệu đúng như lúc fork.", [T("SET p:2 … → page fault, sao 4 KiB", "p")]),
  FK(["chung", "bản mới", "chung", "bản mới", "bản mới", "chung"], ["chung", "bản cũ", "chung", "bản cũ", "bản cũ", "chung"], "thêm 1,1 GiB", "300.000 lệnh ghi", "Sau 60 giây: khoảng 283.000 trang bị sao", "Ghi rải đều 5.000 lệnh mỗi giây trong 60 giây đụng khoảng 283.000 trang khác nhau. Máy phải còn chừng đó RAM trống, tính với mỗi lệnh đụng một trang.", [T("rdb_last_cow_size ≈ 1,1 GiB", "ok")], { good: 1 }),
  FK(["bản mới", "bản mới", "bản mới", "bản mới", "bản mới", "bản mới"], ["bản cũ", "bản cũ", "bản cũ", "bản cũ", "bản cũ", "bản cũ"], "thêm gần 10 GiB", "huge page 2 MiB", "Huge page: cùng số lệnh ghi, sao gần hết", "Với trang 2 MiB, 10 GiB chỉ có 5.120 trang và một byte đổi là sao cả 2 MiB. 300.000 lệnh ghi đụng gần như mọi trang, RAM cần gần gấp đôi.", [T("THP bật → RAM ~20 GiB → nguy cơ OOM killer", "err")]),
];
const LS = (m, k, d, st, lost, n, term, o = {}) => ({ m, k, d, st, lost, n, term, ...o });
const LOSS = [
  LS("có lệnh 101", "có lệnh 101", "đến lệnh 90", ["ok", "warn", ""], "chưa mất gì", "AOF everysec: lệnh được write() xuống bộ đệm của kernel rồi client mới nhận OK. Đĩa thật chỉ được fsync mỗi giây một lần, nên nó đang đi sau.", [T("SET k v → +OK (write xong, chưa fsync)", "p")]),
  LS("✕ tiến trình chết", "có lệnh 101", "đến lệnh 90", ["bad", "ok", ""], "không mất", "Redis bị giết nhưng kernel còn sống. Dữ liệu trong bộ đệm của kernel vẫn sẽ xuống đĩa, khởi động lại đọc được đủ.", [T("kill -9 redis → khởi động lại: đủ lệnh 101", "ok")], { good: 1 }),
  LS("✕ mất điện", "✕ mất", "đến lệnh 90", ["bad", "bad", "warn"], "mất ~1 giây ghi", "Máy tắt thì bộ đệm kernel mất theo. Còn lại phần đã fsync. Với 5.000 lệnh ghi mỗi giây, đó là khoảng 5.000 lệnh đã trả OK.", [T("mất điện → mất lệnh sau lần fsync cuối", "err")]),
  LS("chờ fsync", "có lệnh 101", "có lệnh 101", ["hl", "ok", "ok"], "không mất lệnh đã OK", "Với always, Redis fsync xong mới gửi câu trả lời. Đổi lại mọi lệnh ghi chờ tốc độ đĩa, và một lần fsync chậm làm cả luồng chính chậm.", [T("appendfsync always: fsync rồi mới +OK", "ok")], { good: 1 }),
  LS("có lệnh 101", "không dùng", "ảnh cũ 3 phút", ["ok", "ghost", "bad"], "mất tới ~3 phút", "Chỉ có RDB thì đĩa chỉ có ảnh hoàn chỉnh gần nhất. Ảnh đang chụp dở không dùng được, nên khoảng mất có thể bằng một lần chờ cộng hai lần chụp.", [T("chỉ RDB, chết ngay trước khi ảnh mới xong", "err")]),
];
const EV = (keys, v, n, term, o = {}) => ({ keys, v, n, term, ...o });
const IDLE = { a: "40 s", b: "3 s", c: "95 s", d: "1 s", e: "60 s", f: "12 s", g: "200 s", h: "7 s" };
const KS = (st = {}, sub = {}, drop = []) => Object.keys(IDLE).map(k => drop.includes(k) ? null : [k, sub[k] || IDLE[k], st[k] || ""]);
const EVICT = [
  EV(KS({ c: "warn" }, { c: "hết TTL" }), "c đã hết hạn nhưng vẫn chiếm RAM", "Số dưới mỗi key là thời gian kể từ lần dùng cuối. c đã quá TTL, nhưng chưa ai chạm tới nên nó vẫn nằm đó.", [T("c: TTL 0, chưa xóa", "warn")]),
  EV(KS({ c: "bad" }, { c: "bị xóa" }), "GET c → (nil): hết hạn lười", "Có lệnh đọc c. Redis kiểm hạn trước khi trả, thấy đã quá thì xóa và trả rỗng. Key không ai đọc thì chờ vòng quét định kỳ nhặt.", [T("GET c → (nil) · expired_keys +1", "ok")], { good: 1 }),
  EV(KS({ a: "hl", b: "hl", e: "hl", f: "hl", h: "hl" }, {}, ["c"]), "Chạm trần: lấy ngẫu nhiên 5 key", "Lần ghi kế tiếp thấy bộ nhớ vượt maxmemory. Redis không xếp hạng mọi key, chỉ bốc 5 key ngẫu nhiên. Key g cũ nhất lần này không được bốc.", [T("maxmemory-samples 5: a, b, e, f, h", "p")]),
  EV(KS({ a: "hl", b: "hl", e: "bad", f: "hl", h: "hl" }, {}, ["c"]), "Đuổi e: cũ nhất TRONG MẪU", "e nằm yên 60 giây, lâu nhất trong năm key được bốc. LRU chính xác sẽ đuổi g. Sai một chút, đổi lại không phải duy trì thứ tự của mọi key.", [T("evicted_keys +1 (e)", "warn")]),
  EV(KS({ g: "bad", a: "hl", d: "hl", f: "hl", h: "hl" }, {}, ["c", "e"]), "Lần sau bốc trúng g và đuổi", "Key càng lâu không dùng càng khó thoát qua nhiều lần bốc mẫu. Redis còn nhớ các ứng viên tốt của lần trước nên kết quả sát LRU hơn mô hình này.", [T("mẫu a, d, f, g, h → đuổi g", "ok")], { good: 1 }),
];
TC.stepper({
  el: "#demo", vb: [900, 400], aria: "Một luồng chạy lệnh, rehash dần, fork copy-on-write, AOF và đuổi key",
  term: true,
  legend: [["hl", "đang xử lý"], ["ok", "xong, an toàn"], ["warn", "tốn thêm hoặc sắp mất"], ["fail", "chặn, mất hoặc bị đuổi"]],
  modes: [
    { name: "Một luồng", sub: "KEYS và SCAN", steps: LOOP },
    { name: "Rehash dần", sub: "hai bảng băm", steps: REHASH },
    { name: "fork và RDB", sub: "copy-on-write", steps: FORK },
    { name: "Mất gì", sub: "AOF, RDB", steps: LOSS },
    { name: "Hết hạn, đuổi", sub: "lấy mẫu", steps: EVICT },
  ],
  draw(g, S, M, i, m) {
    const head = (y, t) => g.text(20, y, t, { size: 15, weight: 700 });
    const verdict = (t, good) => g.text(450, 384, t, { anchor: "middle", size: 15, weight: 700, color: good ? "ok" : "bad" });
    if (m === 0) {
      head(34, "lệnh đã đến, theo thứ tự");
      S.q.forEach(([t, s], k) => g.box(QX(k), 48, 140, 60, { title: t, sub: s, center: true, ts: 13, state: t.startsWith("SCAN") ? "hl" : s === "chờ ít" || s === "10 µs" ? "" : "warn", key: "q" + k + t }));
      g.arrow([450, 114], [450, 170], "");
      g.box(230, 176, 440, 70, { title: S.run, sub: S.sub, center: true, mono: true, state: S.st === "bad" ? "bad" : "hl", key: "r" + S.run });
      g.text(20, 216, "luồng chính", { size: 14, weight: 700, color: "mu" });
      g.box(20, 280, 420, 64, { title: S.wait, sub: "hàng chờ", center: true, state: S.st, key: "w" + S.wait });
      g.box(460, 280, 420, 64, { title: S.p, sub: "tác động", center: true, state: S.st, key: "p" + S.p });
    } else if (m === 1) {
      head(34, "bảng cũ, 4 ô");
      if (S.a) S.a.forEach((t, k) => g.box(20 + k * 217, 48, 208, 60, { title: t, sub: "ô " + k, center: true, state: t === "đã chuyển" ? "ghost" : S.at === k ? "hl" : "", key: "a" + k + t }));
      else g.box(20, 48, 859, 60, { title: "đã giải phóng", center: true, state: "ghost", key: "gone" });
      head(184, "bảng mới, 8 ô");
      if (S.b) S.b.forEach((t, k) => g.box(20 + k * 108, 198, 102, 60, { title: t || "–", sub: "ô " + k, center: true, state: (S.hl || []).includes(k) ? "ok" : t ? "" : "ghost", key: "b" + k + t }));
      else g.box(20, 198, 859, 60, { title: "chưa cấp", center: true, state: "ghost", key: "nob" });
      verdict(S.v, S.good || S.at !== undefined);
    } else if (m === 2) {
      const row = (y, a, key) => a.forEach((t, k) => g.box(20 + k * 146, y, 140, 60, { title: "trang " + (k + 1), sub: t, center: true, state: t === "bản mới" ? "warn" : t === "bản cũ" ? "ok" : "", key: key + k + t }));
      head(30, "Redis (cha) thấy");
      row(42, S.c, "c");
      head(140, "tiến trình con đang ghi RDB thấy");
      if (S.k) row(152, S.k, "k"); else g.box(20, 152, 870, 60, { title: "chưa có tiến trình con", center: true, state: "ghost", key: "nokid" });
      g.box(20, 262, 420, 64, { title: S.ram, sub: "RAM", center: true, state: i === 4 ? "bad" : i === 3 ? "warn" : "ok", key: "ram" + S.ram });
      g.box(460, 262, 420, 64, { title: S.table, sub: i < 2 ? "bảng trang" : "trong lúc chụp", center: true, key: "tb" + S.table });
      verdict(S.v, i !== 4);
    } else if (m === 3) {
      const at = [["RAM của Redis", S.m], ["đệm của kernel", S.k], ["đĩa", S.d]];
      at.forEach(([t, s], k) => g.box(20 + k * 310, 80, 240, 70, { title: t, sub: s, center: true, state: S.st[k], key: "l" + k + s }));
      head(46, "đường đi của một lệnh ghi");
      g.arrow([264, 115], [326, 115], "");
      g.arrow([574, 115], [636, 115], "");
      g.text(295, 180, "write()", { anchor: "middle", size: 14, mono: true, color: "mu" });
      g.text(605, 180, "fsync()", { anchor: "middle", size: 14, mono: true, color: "mu" });
      g.box(200, 240, 500, 70, { title: S.lost, sub: i === 4 ? "chỉ RDB" : i === 3 ? "appendfsync always" : "appendfsync everysec", center: true, state: S.good ? "ok" : i === 0 ? "hl" : "bad", key: "x" + S.lost });
    } else {
      head(34, "key trong RAM, số = lâu chưa dùng");
      S.keys.forEach((c, k) => {
        if (!c) return g.box(20 + k * 109, 80, 102, 66, { title: "trống", center: true, state: "ghost", key: "e" + k });
        g.box(20 + k * 109, 80, 102, 66, { title: c[0], sub: c[1], center: true, state: c[2], key: "s" + k + c[1] + c[2] });
      });
      g.text(450, 220, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "acc" });
    }
  },
});
