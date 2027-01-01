const node = (g, x, y, w, t, sub, st) => g.box(x, y, w, 58, { title: t, sub, state: st, center: true, key: t + sub });
const POS = { gateway: [344, 6], home: [8, 98], search: [232, 98], cart: [456, 98], checkout: [680, 98], product: [8, 190], inventory: [232, 190], payment: [456, 190], user: [680, 190], recommend: [8, 282], "product-db": [232, 282] };
const EDGES = [["gateway", "home"], ["gateway", "search"], ["gateway", "cart"], ["gateway", "checkout"], ["home", "product"], ["search", "product"], ["cart", "product"], ["cart", "inventory"], ["product", "recommend"], ["product", "product-db"]];
const base = { gateway: "500/s", home: "150/s", search: "100/s", cart: "100/s", checkout: "20/s", product: "4 pod", inventory: "100 chỗ", payment: "50 chỗ", user: "200 chỗ", recommend: "30 ms", "product-db": "17/150 q/s" };
const ST = ["ok", "warn", "bad"];
const BAD = ["recommend", "home", "product", "search", "cart", "gateway"];
const full = n => Object.fromEntries(BAD.slice(0, n).map(k => [k, ["bad", k === "recommend" ? "chậm 8 s" : "cạn chỗ"]]));
const CHAIN = ["recommend", "product", "home…cart", "gateway"];
const RS = [6, 29, 24, 0, 0, 0, 0, 0], DL = [6, 15, 31, 31, 51, 75, 100, 100];
TC.stepper({
  el: "#demo", vb: [900, 400], aria: "Một dịch vụ chậm kéo sập cả hệ thống, vì sao không tự hồi phục, cắt ở đâu và dập thế nào",
  legend: [["ok", "khỏe"], ["warn", "lỗi hoặc đang chịu"], ["fail", "cạn chỗ, chậm hoặc chết"]],
  term: true,
  modes: [
    { name: "Lửa lan", sub: "không phòng thủ", steps: [
      { s: {}, v: "giây 0–10: trả lời kịp 100%", good: 1, term: [T("0-10 s   ok 100%", "ok")],
        n: "Mười dịch vụ, request vào gateway 500 mỗi giây. product hỏi recommend để vẽ ô “sản phẩm liên quan” và chờ tối đa 5 giây. Lúc recommend trả lời trong 30 ms thì không ai để ý con số 5 giây đó." },
      { s: full(1), v: "giây 10,5: recommend cạn chỗ", term: [T("10.5 s  recommend cạn chỗ", "warn")],
        n: "Bản phát hành lỗi làm recommend mất 8 giây mỗi request. Nó có 100 chỗ, nhận 330 request mỗi giây, nên đầy sau 0,3 giây. Mới hỏng đúng một dịch vụ phụ." },
      { s: full(3), v: "giây 11,1: product giữ hết 200 chỗ để chờ", term: [T("10.8 s  home cạn chỗ", "err"), T("11.1 s  product cạn chỗ", "err")],
        n: "product chờ recommend 5 giây cho mỗi request, cần 330 × 5 = 1.650 chỗ mà chỉ có 200. home chờ product quá 2 giây rồi thử lại, còn đầy sớm hơn cả product. Bên gọi không cần bên kia sập, chỉ cần bên kia chậm." },
      { s: full(6), v: "giây 13,8: tới lượt gateway", term: [T("11.9 s  search cạn chỗ", "err"), T("12.6 s  cart cạn chỗ", "err"), T("13.8 s  gateway cạn chỗ", "err")],
        n: "Lỗi đi ngược chiều mũi gọi, từng tầng một. gateway đầy thì cả inventory, payment, user vẫn xanh cũng không còn ai gọi tới được." },
      { s: { ...full(6), product: ["bad", "0/4 pod"] }, v: "giây 22–26: liveness giết cả 4 pod product", term: [T("22-26 s  restart product pod 2,3,4,1", "err")],
        n: "Health check của product đi chung hàng với request nên chờ quá 1 giây ba lần liền (bài 11.7). Pod bị giết thì phần của nó dồn sang pod còn lại. Pod mới lên với cache trong RAM trống." },
      { s: { ...full(6), "product-db": ["bad", "330/150 q/s"] }, v: "giây 32: thêm product-db quá tải", term: [T("32.1 s  product-db cạn chỗ", "err")],
        n: "Cache trống nên gần như mọi request xuống product-db: khoảng 330 truy vấn mỗi giây, sức nó 150. Ngoài đời còn thêm cảnh bốn pod cùng mở connection một lúc (bài 11.8), mô phỏng không tính phần đó." },
      { s: { gateway: ["bad", "cạn chỗ"], home: ["bad", "cạn chỗ"], product: ["bad", "chờ DB"], "product-db": ["bad", "hàng 1.230"], search: ["warn", "lỗi"], cart: ["warn", "lỗi"] }, v: "giây 70: đã rollback recommend, vẫn không hồi phục", term: [T("70 s  recommend về 30 ms", "ok"), T("170-180 s  ok 0%  db_hang 21211", "err")],
        n: "Nguyên nhân đầu đã hết, recommend khỏe lại. Nhưng product-db ứ truy vấn, truy vấn nào cũng quá 500 ms nên bị bỏ, không ghi được vào cache. Một trăm giây sau tỉ lệ thành công vẫn là 0." },
    ] },
    { name: "Không tự tắt", sub: "vòng tự nuôi", steps: [
      { k: 0, a: ["cache", "trúng 95%", "ok"], b: ["DB nhận", "17 q/s", "ok"], c: ["truy vấn", "40 ms", "ok"], d: ["ghi vào cache", "có", "ok"], v: "Trạng thái ổn định 1: cache nóng", good: 1, term: [T("330 × 5% = 17 q/s < 150", "ok")],
        n: "Bình thường 95% request trúng cache trong RAM, DB chỉ thấy khoảng 17 truy vấn mỗi giây. Nhìn biểu đồ CPU thì DB có vẻ thừa sức gấp nhiều lần." },
      { a: ["cache", "trống", "bad"], b: ["DB nhận", "330 q/s", "bad"], c: ["truy vấn", "chờ hàng", "warn"], d: ["ghi vào cache", "được ít", "warn"], v: "Khởi động lại: tải lên DB gấp 20 lần", term: [T("330 q/s > 150 q/s", "err")],
        n: "Sức chứa thật của hệ từ trước tới giờ là nhờ cache. Mất cache, DB phải gánh toàn bộ, hơn hai lần sức của nó. Hàng ở DB bắt đầu dài ra ngay." },
      { a: ["cache", "vẫn trống", "bad"], b: ["DB nhận", "330 q/s", "bad"], c: ["truy vấn", "quá 500 ms", "bad"], d: ["ghi vào cache", "không", "bad"], v: "Trạng thái ổn định 2: cache lạnh mãi", term: [T("bỏ truy vấn, DB vẫn chạy nó", "err"), T("db_hang tăng khoảng 220 mỗi giây", "err")],
        n: "Chưa tới nửa giây, truy vấn đã chờ quá 500 ms. product bỏ đi, DB vẫn chạy cho xong, kết quả không ai ghi vào cache. Cache lạnh làm DB chậm, DB chậm làm cache lạnh." },
      { a: ["product", "chờ recommend", "bad"], b: ["gọi", "100% request", "warn"], c: ["recommend", "chờ product", "bad"], d: ["gọi ngược", "20% request", "warn"], v: "Vòng khác: hai dịch vụ chờ lẫn nhau", term: [T("probe,vong: ok 0% tới giây 180", "err")],
        n: "Thử thêm cạnh recommend gọi ngược product. Tắt liveness, cache vẫn nóng, DB không ứ, vậy mà sau rollback hệ vẫn chết. product giữ chỗ chờ recommend, recommend giữ chỗ chờ product, request mới đổ vào nuôi cả hai." },
    ] },
    { name: "Cắt ở đâu", sub: "đo từng lớp", steps: [
      { cut: -1, d: "8–46%", a: "0%", v: "Không có gì", term: [T("không phòng thủ: sau khi sửa vẫn 0%", "err")],
        n: "Mốc so sánh. Cột trái là tỉ lệ thành công trong lúc recommend còn chậm, cột phải là mười giây cuối, hơn 100 giây sau khi đã sửa nó." },
      { cut: 0, d: "8–46%", a: "0%", v: "Chỉ đánh dấu phụ thuộc là mềm", term: [T("mem: giống hệt không làm gì", "err")],
        n: "Code có nhánh dự phòng nhưng vẫn chờ đủ 5 giây mới dùng tới. Chỗ bị giữ y như cũ, pool vẫn cạn. “Mềm” chỉ nói về lỗi, không nói gì về chờ." },
      { cut: 0, d: "46–49%", a: "99%", v: "Chỉ timeout 200 ms (bài 11.1)", term: [T("timeout: 46-49% lúc lỗi", "warn")],
        n: "product thả chỗ sau 200 ms nên không cạn tới mức chết. Nhưng cạnh này còn cứng: mọi request qua product vẫn lỗi. 47% còn lại là request không chạm tới product." },
      { cut: 0, d: "100%", a: "99%", v: "Timeout 200 ms và cạnh mềm", good: 1, term: [T("timeout,mem: 100% lúc lỗi", "ok")],
        n: "Đủ cả hai thì người dùng chỉ mất ô gợi ý. recommend vẫn cạn chỗ suốt một phút và không kéo theo ai. Đây là thứ nên làm trước nhất." },
      { cut: 0, d: "45–47%", a: "100%", v: "Chỉ breaker (bài 11.3)", term: [T("breaker: hỏng nhanh, vẫn là hỏng", "warn")],
        n: "Breaker ngừng gọi recommend nên product thôi cạn. Không có câu trả lời dự phòng thì product vẫn trả lỗi, giống trường hợp chỉ có timeout." },
      { cut: 1, d: "47–49%", a: "99%", v: "Chỉ hàng chờ có trần (bài 11.5)", term: [T("shed: DB không bao giờ bị ứ", "warn")],
        n: "Pod đầy thì từ chối ngay, hàng không dài ra, health check không bị nghẽn, pod không bị giết và cache không mất. Cắt được vòng tự nuôi, không cứu được request cần recommend." },
      { cut: 2, d: "12–47%", a: "49%", v: "Chỉ tắt thử lại (bài 11.2)", term: [T("retry: sau khi sửa kẹt ở 49%", "err")],
        n: "Bớt được tải nhân lên nhưng DB vẫn ứ. Retry khuếch đại đám cháy chứ không phải thứ duy nhất nuôi nó." },
    ] },
    { name: "Dập lửa", sub: "thứ tự thao tác", steps: [
      { r: 1, m: 0, v: "Khởi động lại tất cả ở giây 100", term: [T("khoi-dong-lai: 29 24 0 0 0", "err")],
        n: "Hàng ứ biến mất, được vài giây dễ thở. Rồi toàn bộ tải đổ vào những pod có cache trống, DB lại ứ, và hệ sập lần hai." },
      { r: 1, m: 3, v: "Bước 1–3: chặn 70%, tắt thử lại, rồi mới khởi động lại", term: [T("100 s  chặn 70%, tắt thử lại, restart", "p")],
        n: "Giảm tải trước để DB nhận ít hơn sức lúc cache lạnh: 330 × 30% = 99 truy vấn mỗi giây, dưới 150. Lúc đó vứt hàng ứ mới có tác dụng. Được nhận bao nhiêu thì làm xong bấy nhiêu." },
      { r: 1, m: 5, v: "Bước 4: cache ấm dần, mở dần 50% rồi 75%", good: 1, term: [T("130 s  nhận 50%", "p"), T("140 s  nhận 75%", "p")],
        n: "Mỗi nấc chỉ mở khi hàng ở DB vẫn gần bằng 0. Cache càng ấm, mỗi request càng rẻ, nên nấc sau mở được rộng hơn nấc trước." },
      { r: 1, m: 8, v: "Giây 150: mở hết, trở lại 100%", good: 1, term: [T("150-160 s  ok 100%  db_hang 12", "ok")],
        n: "Cả quá trình mất chưa tới một phút trong mô phỏng. Ngoài đời lâu hơn, và thời gian ấm cache là thứ quyết định mỗi nấc chờ bao lâu." },
    ] },
  ],
  draw(g, S, M, i, m) {
    const say = () => g.text(450, 388, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "bad" });
    if (m === 0) {
      for (const [a, b] of EDGES) g.line([POS[a][0] + 106, POS[a][1] + 58], [POS[b][0] + 106, POS[b][1]], { color: S.s[b] && S.s[b][0] === "bad" ? "bad" : "line" });
      for (const k in POS) { const [st, sub] = S.s[k] || ["ok", base[k]]; node(g, POS[k][0], POS[k][1], 212, k, sub, st); }
      say();
    } else if (m === 1) {
      node(g, 60, 40, 300, S.a[0], S.a[1], S.a[2]);
      node(g, 540, 40, 300, S.b[0], S.b[1], S.b[2]);
      node(g, 540, 230, 300, S.c[0], S.c[1], S.c[2]);
      node(g, 60, 230, 300, S.d[0], S.d[1], S.d[2]);
      g.arrow([370, 69], [530, 69], "", { key: "a1" });
      g.arrow([690, 108], [690, 220], "", { key: "a2" });
      g.arrow([530, 259], [370, 259], "", { key: "a3" });
      g.arrow([210, 220], [210, 108], "", { key: "a4" });
      say();
    } else if (m === 2) {
      CHAIN.forEach((t, k) => node(g, 8 + k * 236, 40, 176, t, k === 0 ? "chậm" : "bên gọi", k === 0 ? "bad" : "warn"));
      for (let k = 0; k < 3; k++) g.arrow([8 + (k + 1) * 236 - 4, 69], [8 + k * 236 + 180, 69], "", { bad: true, key: "c" + k });
      if (S.cut >= 0) g.text(214 + S.cut * 236, 130, "✕ cắt ở đây", { anchor: "middle", size: 15, weight: 700, color: "ok", key: "x" + S.cut });
      node(g, 100, 190, 320, "lúc recommend chậm", S.d, S.d === "100%" ? "ok" : "warn");
      node(g, 480, 190, 320, "sau khi đã sửa", S.a, S.a === "99%" || S.a === "100%" ? "ok" : "bad");
      say();
    } else {
      g.text(20, 34, "tỉ lệ thành công mỗi 10 giây, từ giây 90", { size: 15, weight: 700 });
      const row = (y, title, vals, n) => {
        g.text(20, y - 10, title, { size: 15, weight: 700 });
        for (let k = 0; k < 8; k++) g.box(8 + k * 111, y, 105, 56, { title: k < n ? vals[k] + "%" : "…", center: true, state: k >= n ? "ghost" : vals[k] >= 75 ? "ok" : vals[k] >= 30 ? "warn" : "bad", key: title + k + (k < n) });
      };
      row(92, "khởi động lại tất cả", RS, 8);
      row(220, "giảm tải rồi mới khởi động lại", DL, S.m);
      ["90", "100", "110", "120", "130", "140", "150", "160"].forEach((t, k) => g.text(60 + k * 111, 310, t + " s", { anchor: "middle", size: 14, color: "mu" }));
      say();
    }
  },
});
