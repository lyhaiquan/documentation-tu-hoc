===anim
const big = (g, x, title, sub, state) => g.box(x, 46, 280, 60, { title, sub, state, center: true, key: "b" + x + title + sub });
const PODS = (g, y, pods) => pods.forEach(([sub, state], k) => g.box(20 + k * 145, y, 135, 62, { title: "pod " + (k + 1), sub, state, center: true, key: "p" + k + sub }));
const all = (sub, state) => Array(6).fill([sub, state]);
const C = (t, db, hit, loi, pods, n, term, v, good) => ({ t, db, hit, loi, pods, n, term, v, good });
const X = s => 40 + s * 23.5;
const RES = [1, 1, 0, 0, 1, 0, 0, 1, 1, 1];
const R1 = ["trong", "trong", "trong", "ngoài", "trong", "trong", "ngoài", "trong", "trong", "trong"];
const R3 = ["trong", "trong", "trong", "ngoài", "ngoài", "ngoài", "ngoài", "ngoài", "ngoài", "trong"];
TC.stepper({
  el: "#demo", vb: [900, 380], aria: "Health check sai giết cả cụm, cấu hình đúng, thời gian phát hiện, nhịp tim và hysteresis",
  legend: [["hl", "đang xét"], ["ok", "phục vụ được"], ["warn", "trượt probe hoặc cache rỗng"], ["fail", "bị giết hoặc lỗi"]],
  term: true,
  modes: [
    { name: "Liveness kiểm DB", sub: "giết cả cụm", steps: [
      C("giây 10", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["0 lỗi / 10 s", "ok"], all("cache ấm", "ok"),
        "Bình thường: 600 request mỗi giây, khoảng 540 trúng cache trong pod, 60 xuống database. Database làm được 200. Health check hỏi database và luôn đạt.", [T("che_do=sai · 6 pod ready", "ok")], "Mọi thứ xanh, kể cả cái bẫy", true),
      C("giây 20–30", ["2 s / query", "bad"], ["cache ấm 90%", "ok"], ["880 lỗi / 10 s", "warn"], all("probe trượt", "warn"),
        "Database chậm. Query vượt timeout 1 giây, nên các request không trúng cache bị lỗi. Probe cũng hỏi database nên trượt ở cả 6 pod cùng lúc.", [T("GET /live → hết giờ (cả 6 pod)", "warn")], "Phần lớn lỗi là phần cần database"),
      C("giây 30–40", ["2 s / query", "bad"], ["cache ấm 90%", "hl"], ["5998 lỗi / 10 s", "bad"], all("rút khỏi LB", "warn"),
        "Readiness trượt 2 lần nên cả 6 pod bị rút. Cache vẫn đầy và đáp được 90% request, nhưng không request nào tới được nó.", [T("pod_ready = 0", "err")], "Database chậm, API thì chết hẳn"),
      C("giây 40–50", ["2 s → 20 ms", "warn"], ["cache bị xóa", "bad"], ["6009 lỗi / 10 s", "bad"], all("bị giết", "bad"),
        "Liveness trượt lần thứ 3. Kubelet giết cả 6 trong cùng một chu kỳ 10 giây. Cache nằm trong bộ nhớ process nên mất sạch. Giây 50 database bình thường lại, nhưng đã muộn.", [T("restart = 6", "err")], "Thứ quý nhất, cache ấm, vừa bị vứt"),
      C("giây 50–70", ["quá tải: 600/s", "bad"], ["cache rỗng", "bad"], ["5558 query", "bad"], [["cache lạnh", "warn"], ["chưa ready", "ghost"], ["chưa ready", "ghost"], ["chưa ready", "ghost"], ["chưa ready", "ghost"], ["chưa ready", "ghost"]],
        "Pod khởi động lại mở connection đồng loạt. Pod nào ready trước gánh cả 600 request mỗi giây với cache rỗng, đẩy query xuống database gần gấp ba sức của nó. Query hết giờ thì không ghi được vào cache, nên cache ấm lên rất chậm.", [T("5558 query trong 10 giây, sức chứa 2000", "err")], "Nguyên nhân mới: chính việc khởi động lại"),
      C("giây 70–150", ["vẫn quá tải", "bad"], ["ấm dở lại xóa", "bad"], ["74,5% lỗi", "bad"], [["restart 3", "bad"], ["ready, lạnh", "warn"], ["restart 3", "bad"], ["chưa ready", "ghost"], ["restart 3", "bad"], ["chưa ready", "ghost"]],
        "Probe lại xếp hàng ở database đang quá tải, lại trượt, pod lại bị giết và mất phần cache vừa gom được. Sau 150 giây đã có 19 lần khởi động lại, 74,5% request lỗi.", [T("restart = 19 · lỗi 74,5%", "err")], "Sự cố 30 giây không tự kết thúc"),
    ] },
    { name: "Readiness kiểm DB", sub: "cả cụm rút", steps: [
      C("giây 10", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["0 lỗi / 10 s", "ok"], all("ready", "ok"),
        "Sửa bước đầu: liveness chỉ trả 200, còn readiness vẫn hỏi database. Lúc bình thường không thấy khác gì.", [T("che_do=ready", "p")], "Liveness đã tách khỏi database", true),
      C("giây 30–50", ["2 s / query", "bad"], ["cache ấm 90%", "hl"], ["100% lỗi", "bad"], all("rút khỏi LB", "warn"),
        "Cả 6 readiness hỏi cùng một database nên trượt cùng lúc. Load balancer không còn pod nào. Request chỉ cần cache cũng nhận lỗi.", [T("pod_ready = 0 · 6000 lỗi / 10 s", "err")], "Rút pod chỉ có ích khi còn pod khác tốt hơn"),
      C("giây 50–60", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["75 lỗi / 10 s", "ok"], all("vào lại LB", "ok"),
        "Database khỏe, probe đạt, 6 pod vào lại. Không ai bị giết nên cache còn nguyên và database không bị dội.", [T("restart = 0 · lỗi cả đợt 14,4%", "ok")], "Hồi phục ngay, nhưng đã mất trắng 20 giây", true),
    ] },
    { name: "Cấu hình đúng", sub: "riêng và chung", steps: [
      C("giây 30–40", ["2 s / query", "bad"], ["cache ấm 90%", "ok"], ["564 lỗi / 10 s", "warn"], all("ready", "ok"),
        "Probe không hỏi database nên cả 6 pod ở lại. 90% request được trả từ cache. Chỉ phần phải xuống database là lỗi, và database được báo động qua metric.", [T("degraded: db · pod_ready = 6", "warn")], "Hỏng một phần thay vì hỏng hết", true),
      C("giây 50–60", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["0 lỗi / 10 s", "ok"], all("ready", "ok"),
        "Database khỏe lại là hết lỗi. Cả đợt chỉ 1762 request lỗi trong gần 90 nghìn.", [T("lỗi cả đợt 2,0% · restart 0", "ok")], "Sự cố dài đúng bằng nguyên nhân", true),
      C("đĩa pod 4 hỏng", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["5 pod gánh", "ok"], [["ready", "ok"], ["ready", "ok"], ["ready", "ok"], ["rút khỏi LB", "warn"], ["ready", "ok"], ["ready", "ok"]],
        "Đĩa là thứ riêng của pod. Chỉ pod 4 trượt readiness, 5 pod còn lại tốt hơn nó, nên rút nó đi là đúng. Đây là việc readiness sinh ra để làm.", [T("pod 4: /readyz → 503 (disk)", "warn")], "Lỗi riêng: rút đúng một pod", true),
      C("6/6 cùng trượt", ["20 ms / query", "ok"], ["cache ấm 90%", "ok"], ["vẫn gửi 6 pod", "hl"], all("fail-open", "hl"),
        "Giả sử ai đó đưa thứ dùng chung vào readiness, hoặc bài kiểm có bug. Load balancer thấy 0% pod khỏe, dưới ngưỡng 50%, nên bỏ qua health check và chia cho cả 6.", [T("0/6 ready < 50% → gửi cho mọi pod", "warn")], "Lớp bảo hiểm ở phía load balancer", true),
    ] },
    { name: "Bao lâu thì phát hiện", sub: "P, T, F", steps: [
      { p: [0, 10, 20], end: 21, n: "Pod đứng hình ngay trước một lần kiểm. Ba lần kiểm liên tiếp cách nhau 10 giây, lần cuối chờ thêm 1 giây timeout.", term: [T("P=10 T=1 F=3 · may nhất: 21 s", "ok")], v: "(F − 1) × P + T = 21 giây", good: true },
      { p: [10, 20, 30], end: 31, n: "Pod đứng hình ngay sau một lần kiểm đạt. Phải đợi gần trọn một chu kỳ mới tới lần trượt đầu tiên.", term: [T("P=10 T=1 F=3 · xui nhất: 31 s", "warn")], v: "F × P + T = 31 giây" },
      { p: [5, 15, 25], end: 26, slow: 30, n: "Database chậm 30 giây mà liveness hỏi database: ba lần kiểm đều rơi vào đoạn chậm. Đợt chậm 20 giây thì pod còn sống, 30 giây thì gần như chắc chết.", term: [T("db chậm 0–30 s → giết ở giây 26", "err")], v: "Đợt chậm 30 giây đủ để trượt 3 lần" },
      { p: [5, 10], end: 11, n: "Readiness dùng chu kỳ 5 giây và 2 lần trượt nên nhạy hơn nhiều. Nhờ vậy pod trục trặc được rút ra rất lâu trước khi bị xét tới chuyện giết.", term: [T("readiness P=5 F=2: 6–11 s", "ok")], v: "Rút trước (tới 11 giây), giết sau (tới 31 giây)", good: true },
    ] },
    { name: "Nhịp tim", sub: "sống thật hay giả", steps: [
      { a: ["vòng lặp chính", "đang chạy job", "ok"], b: ["/livez", "nhịp 0,8 s tuổi", "ok"], c: ["kubelet", "200: để yên", "ok"], n: "Vòng lặp chính tự ghi giờ mỗi lần quay. /livez chạy đường riêng, chỉ so giờ đó với hiện tại, không đụng database.", term: [T("tuổi nhịp 0,8 s ≤ 5 s → 200", "ok")], v: "Rẻ, và phản ánh đúng việc đang chạy", good: true },
      { a: ["vòng lặp chính", "deadlock", "bad"], b: ["/livez", "nhịp 6 s tuổi", "bad"], c: ["kubelet", "3 lần: giết", "warn"], n: "Vòng lặp kẹt ở một khóa. Handler vẫn sống nhưng thấy nhịp cũ hơn ngưỡng 5 giây nên trả 503. Khởi động lại thật sự chữa được lỗi này.", term: [T("tuổi nhịp 6 s > 5 s → 503", "err")], v: "Đây là việc duy nhất liveness cần làm", good: true },
      { a: ["vòng lặp chính", "deadlock", "bad"], b: ["timer riêng", "vẫn đập đều", "warn"], c: ["kubelet", "200: để yên", "bad"], n: "Nếu nhịp do một goroutine hẹn giờ phát ra, nó đập đều dù vòng lặp làm việc đã kẹt. Liveness xanh mãi, pod nằm đó không làm gì.", term: [T("nhịp giả → pod kẹt vĩnh viễn", "err")], v: "Nhịp phải phát ra từ chỗ làm việc" },
      { a: ["vòng lặp chính", "bận, vẫn chạy", "ok"], b: ["/livez", "kẹt sau 500 req", "bad"], c: ["kubelet", "hết giờ: giết", "bad"], n: "Pod quá tải nhưng khỏe. Probe đứng cùng hàng với request nên hết giờ. Giết nó là chuyển tải sang các pod còn lại, rồi tới lượt chúng.", term: [T("/livez chờ trong hàng > 1 s", "err")], v: "Probe phải đi đường riêng" },
      { a: ["/orders", "trả 500", "bad"], b: ["/readyz", "trả 200", "ok"], c: ["load balancer", "đếm lỗi thật", "hl"], n: "Gray failure: pod hỏng theo cách health check không nhìn thấy. Outlier detection ở load balancer đếm lỗi của request thật theo từng pod và tạm loại pod lệch.", term: [T("pod 4: 5 lỗi 5xx liền → loại 30 s", "warn")], v: "Health check không thay được số liệu thật", good: true },
    ] },
    { name: "Rung và hysteresis", sub: "rời và quay lại", steps: [
      { k: 4, n: "Một pod ở sát ngưỡng. Hàng trên là kết quả probe. Cả hai luật đều rút pod sau 2 lần hỏng liên tiếp.", term: [T("hỏng 2 lần liền → rút", "warn")], v: "Lần hỏng đầu tiên chưa làm gì" },
      { k: 7, n: "Luật tốt 1 lần là vào lại: pod vào, ra, vào liên tục. Mỗi lần đổi, tải lại dồn qua lại giữa các pod.", term: [T("rise=1: pod vào ra liên tục", "err")], v: "Ngưỡng quay lại quá dễ" },
      { k: 10, n: "Đòi tốt 3 lần liên tiếp mới cho vào: pod nằm ngoài cho tới khi ổn định thật. Cả chuỗi chỉ đổi trạng thái 2 lần thay vì 4.", term: [T("rise=3: đổi 2 lần thay vì 4", "ok")], v: "Rời dễ hơn quay lại", good: true },
    ] },
  ],
  draw(g, S, M, i, m) {
    const say = y => g.text(450, y, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "bad" });
    if (m < 3) {
      g.text(450, 28, S.t, { anchor: "middle", size: 17, weight: 700, color: "acc", key: "t" + S.t });
      big(g, 10, "database", S.db[0], S.db[1]);
      big(g, 310, "cache trong pod", S.hit[0], S.hit[1]);
      big(g, 610, "request", S.loi[0], S.loi[1]);
      g.text(20, 156, "6 pod sau load balancer", { size: 15, weight: 700 });
      PODS(g, 170, S.pods);
      say(290);
    } else if (m === 3) {
      g.text(20, 32, "thời gian kể từ lúc hỏng", { size: 15, weight: 700 });
      if (S.slow) {
        g.text(20, 76, "database chậm", { size: 14, color: "bad" });
        g.line([X(0), 94], [X(S.slow), 94], { color: "bad", width: 14, key: "slow" });
      }
      g.line([X(0), 180], [X(35), 180]);
      [0, 5, 10, 15, 20, 25, 30, 35].forEach(s => { g.line([X(s), 174], [X(s), 186]); g.text(X(s), 212, s + " s", { anchor: "middle", size: 14, color: "mu" }); });
      S.p.forEach((s, k) => { g.dot(X(s), 180, { color: "warn", r: 9, key: "d" + i + s }); g.text(X(s), 154, "✗ " + (k + 1), { anchor: "middle", size: 15, weight: 700, color: "warn", key: "x" + i + s }); });
      g.line([X(S.end), 116], [X(S.end), 180], { color: "bad", width: 3, key: "end" + S.end });
      g.text(X(S.end), 130, S.end + " s ", { anchor: "end", size: 15, weight: 700, color: "bad", key: "et" + S.end });
      say(270);
    } else if (m === 4) {
      [S.a, S.b, S.c].forEach(([title, sub, state], k) => g.box(10 + k * 310, 96, 260, 70, { title, sub, state, center: true, key: "h" + k + title + sub }));
      g.arrow([272, 131], [318, 131], "", { key: "a1" });
      g.arrow([582, 131], [628, 131], "", { key: "a2" });
      say(240);
    } else {
      cells(g, 60, "kết quả probe", RES.slice(0, S.k).map(r => [r ? "✓" : "✗", r ? "ok" : "bad"]), "r");
      cells(g, 160, "vào lại sau 1 lần tốt", R1.slice(0, S.k).map(t => [t, t === "trong" ? "ok" : "warn"]), "a");
      cells(g, 260, "vào lại sau 3 lần tốt", R3.slice(0, S.k).map(t => [t, t === "trong" ? "ok" : "warn"]), "b");
      say(350);
    }
  },
});
