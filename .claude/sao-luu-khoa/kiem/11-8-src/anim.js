/* số của bao.js: mỗi phần tử là 10 giây */
const KQ = {
  ngay: { xong: [4999,0,0,0,0,0,0,0,0,0,0,0], phi: [5001,9999,10000,10001,10000,10000,10000,9999,10000,10000,10000,10000], tc: [0,0,0,0,0,0,0,0,0,0,0,0], cho: [49,87,106,144,182,201,239,277,296,334,372,391] },
  backoff: { xong: [4999,0,0,0,0,0,0,0,0,0,0,0], phi: [5001,9999,10000,10001,10000,10000,10000,9999,10000,10000,10000,10000], tc: [0,0,0,0,0,0,0,0,0,0,0,0], cho: [49,81.4,95.5,102,108.7,108.9,111.4,114.5,116.7,119.1,121.8,124.2] },
  rai: { xong: [5071,4972,4993,5018,5031,4914,1,0,0,0,0,0], phi: [0,0,0,0,0,0,0,0,0,0,0,0], tc: [0,0,0,0,0,0,0,0,0,0,0,0], cho: [0,0,0,0,0,0,0,0,0,0,0,0] },
  cua: { xong: [6000,4635,5365,7071,6929,0,0,0,0,0,0,0], phi: [0,0,0,0,0,0,0,0,0,0,0,0], tc: [249123,199841,150805,89673,16624,0,0,0,0,0,0,0], cho: [4.3,4.2,3.9,3,2.3,0,0,0,0,0,0,0] },
};
const vn = n => n.toLocaleString("vi-VN");
const card = (g, x, y, w, title, sub, state, key) => g.box(x, y, w, 60, { title, sub, state, center: true, key: key + title + sub });
const chart = (k, list) => list.map(([t, n, term]) => ({ k, t, n, term }));
/* số kết nối bị đóng trong từng ô 5 giây, khi drain 30.000 kết nối */
const DRAIN = { het: [30000], deu: Array(12).fill(2500), han: [2500,2500,2500,2500,2500,2500,15000] };
TC.stepper({
  el: "#demo", vb: [900, 440], aria: "Connection storm theo thời gian, chi phí một kết nối, hàng đợi bắt tay và cách ngắt rải dần",
  legend: [["ok", "nối xong"], ["fail", "bắt tay phí công"], ["hl", "đang xét"]],
  term: true,
  modes: [
    { name: "Nối ngay", sub: "bão", steps: chart("ngay", [
      [0, "30.000 client rớt cùng lúc và gọi lại ngay. Gateway làm được 1.000 bắt tay mỗi giây, nên trong 10 giây đầu nó làm được 10.000 cái. Mỗi cột là 10 giây.", [["0-10 s: nối xong 4.999, phí 5.001", "warn"]]],
      [1, "Người xếp hàng sau vị trí 5.000 phải chờ quá 5 giây, nên đã bỏ đi. Server không biết, vẫn ký chứng chỉ cho họ. Từ đây mọi việc nó làm đều là việc bỏ đi.", [["10-20 s: nối xong 0, phí 9.999", "err"]]],
      [5, "Client hết giờ lại gọi lại, thêm vào cuối hàng. Hàng vào nhanh hơn ra nên thời gian chờ chỉ tăng. Liveness probe cũng kẹt trong đó, và pod bị restart (bài 11.7).", [["50-60 s: chờ lâu nhất 201 s", "err"]]],
      [11, "Hai phút, vẫn 4.999 trên 30.000. CPU 100% suốt. Không có gì tự gỡ được vòng này.", [["120 s: đã nối 4.999 / 30.000", "err"]]],
    ]) },
    { name: "Chỉ backoff", sub: "chưa đủ", steps: chart("backoff", [
      [0, "Thêm exponential backoff và full jitter, nhưng lần gọi đầu vẫn ngay lập tức. Đợt đầu 30.000 vẫn ập vào như cũ, vì chưa ai hỏng lần nào để mà backoff.", [["0-10 s: giống hệt nối ngay", "warn"]]],
      [3, "Số lần thử giảm dần, từ 55.000 xuống còn khoảng 16.500 mỗi 10 giây. Nhưng server vẫn chỉ làm 10.000, và nó đang làm những bắt tay cũ trong hàng.", [["30-40 s: nối xong 0, phí 10.001", "err"]]],
      [11, "Hàng ở server đã đầy việc chết. Client có cư xử tốt hơn cũng không xóa được nó. Phải tránh tạo ra hàng đó ngay từ đầu, hoặc server không cho hàng dài.", [["120 s: đã nối 4.999 / 30.000", "err"]]],
    ]) },
    { name: "Rải lần đầu", sub: "0–60 s", steps: chart("rai", [
      [0, "Mỗi client chờ một khoảng ngẫu nhiên trong 60 giây trước lần gọi đầu. Server nhận khoảng 500 kết nối mỗi giây, một nửa sức. Không ai phải xếp hàng.", [["0-10 s: nối xong 5.071, phí 0", "ok"]]],
      [2, "Cột nào cũng quanh 5.000. CPU khoảng 50%, còn chỗ cho request của những người đã nối xong.", [["20-30 s: đã nối 15.036", "ok"]]],
      [6, "Sau 60 giây cả 30.000 đã nối, mỗi người đúng một lần bắt tay. Chậm hơn mức lý tưởng 30 giây, và đó là giá của khoảng dự phòng.", [["60-70 s: đủ 30.000", "ok"]]],
    ]) },
    { name: "Cổng ở server", sub: "client chưa sửa", steps: chart("cua", [
      [0, "Client vẫn nối ngay và gõ lại sau 1 giây. Server chỉ giữ tối đa 2.000 kết nối chờ bắt tay, thừa thì đóng ngay trước TLS. Không còn bắt tay phí công.", [["0-10 s: xong 6.000, từ chối 249.123", "warn"]]],
      [1, "Từ chối rẻ nhưng không miễn phí: 249.000 lần từ chối trong 10 giây ăn hơn 60% CPU. Vì thế 2.000 chỗ lẽ ra chờ 2 giây thành chờ 4,3 giây, sát timeout.", [["cho_lau_nhat = 4,3 s (timeout 5 s)", "warn"]]],
      [4, "Số client còn lại giảm dần nên việc từ chối bớt đi, tốc độ tăng lại. Xong hết ở giây 48. Cổng cứu được server, còn client sửa thì cứu cả hai.", [["48 s: đủ 30.000, 706.066 lần từ chối", "ok"]]],
    ]) },
    { name: "Một kết nối", sub: "vì sao đắt", steps: [
      { hl: 4, ms: "4 ms CPU", v: "Kết nối mới: 4 ms CPU", n: "TCP do kernel lo, rẻ. Phần đắt nằm sau đó: ký bằng khóa riêng trong TLS, kiểm token, đọc danh sách phòng và tin chưa đọc. 4 core chia 4 ms được 1.000 kết nối mỗi giây (số minh họa).", term: [["TLS 2 + auth 0,5 + trạng thái 1,5 = 4 ms", "p"]] },
      { hl: -1, ms: "0,2 ms CPU", v: "Request trên kết nối có sẵn: 0,2 ms", n: "Đã bắt tay rồi thì một tin nhắn chỉ tốn giải mã vài trăm byte và chuyển đi. Đắt gấp 20 lần là lý do 30.000 người online nhàn nhã bỗng thành quá tải khi họ cùng nối lại.", term: [["1 kết nối mới ≈ 20 tin nhắn", "warn"]] },
      { hl: 4, res: 1, ms: "1,5 ms CPU", v: "Nối lại có chuẩn bị: 1,5 ms", good: 1, n: "TLS session resumption bỏ phép tính khóa công khai đắt nhất. Resume token cho phép chỉ gửi phần tin bị lỡ. Cả hai chỉ có tác dụng nếu khóa vé và log sự kiện còn sống sau restart.", term: [["TLS 0,5 + auth 0,5 + phần lỡ 0,5 = 1,5 ms", "ok"]] },
      { pg: 1, hl: 4, ms: "1 process", v: "PostgreSQL: mỗi kết nối một tiến trình", n: "PostgreSQL fork một backend cho từng kết nối, rồi mới xác thực, rồi backend tự dựng cache của nó. Một nghìn app cùng nối lại là một nghìn lần fork. Pooler giữ sẵn vài chục kết nối để database không phải chịu (bài 6.7).", term: [["connect → fork → auth → truy vấn đầu", "p"]] },
    ] },
    { name: "Client bỏ cuộc", sub: "công đổ sông", steps: [
      { msgs: [["SYN", 0, 1, "", "0 s"], ["SYN-ACK, ACK", 1, 0, "ok", ""]], v: "Kernel bắt tay TCP xong, chưa hỏi ứng dụng", n: "Kernel tự trả SYN-ACK và xếp kết nối vào hàng accept. Với client, TCP đã nối xong. Với ứng dụng, chưa có gì xảy ra (bài 4.1).", term: [["hàng accept: tối đa min(backlog, somaxconn)", "p"]] },
      { msgs: [["SYN", 0, 1, "", "0 s"], ["SYN-ACK, ACK", 1, 0, "ok", ""], ["ClientHello", 0, 1, "", ""], ["accept() rất nhanh", 1, 2, "", ""]], v: "Ứng dụng nhận hết, rồi tự xếp hàng", n: "Runtime bất đồng bộ accept rất nhanh: mỗi kết nối thành một việc chờ CPU. Hàng thật lúc này nằm trong ứng dụng, không có trần nếu bạn không đặt.", term: [["30.000 việc bắt tay đang chờ 4 core", "warn"]] },
      { msgs: [["SYN", 0, 1, "", "0 s"], ["SYN-ACK, ACK", 1, 0, "ok", ""], ["ClientHello", 0, 1, "", ""], ["accept() rất nhanh", 1, 2, "", ""], ["FIN: hết kiên nhẫn", 0, 1, "bad", "5 s"], ["SYN mới, gọi lại", 0, 1, "bad", "6 s"]], v: "Client bỏ sau 5 giây và gọi lại", n: "Client đóng kết nối và mở cái mới. Việc cũ vẫn nằm trong hàng của ứng dụng, giờ nó có hai việc cho một người.", term: [["timeout bắt tay phía client = 5 s", "warn"]] },
      { msgs: [["SYN", 0, 1, "", "0 s"], ["SYN-ACK, ACK", 1, 0, "ok", ""], ["ClientHello", 0, 1, "", ""], ["accept() rất nhanh", 1, 2, "", ""], ["FIN: hết kiên nhẫn", 0, 1, "bad", "5 s"], ["SYN mới, gọi lại", 0, 1, "bad", "6 s"], ["ký TLS cho việc cũ", 2, 1, "bad", "9 s"]], v: "Server trả 2 ms CPU cho một người đã đi", n: "Tới lượt, server vẫn đọc ClientHello và ký, rồi mới biết đầu kia đã đóng. Công này mất hẳn, và nó lấy đúng phần CPU của người còn đang chờ.", term: [["server_lam_phi += 1", "err"]] },
      { msgs: [["SYN", 0, 1, "bad", "0 s"], ["SYN bị rớt", 1, 1, "bad", ""], ["SYN lần 2", 0, 1, "", "1 s"], ["SYN lần 3", 0, 1, "", "3 s"]], v: "Hàng accept đầy: SYN bị rớt", n: "Nếu ứng dụng accept không kịp, hàng của kernel đầy và SYN mới bị bỏ im lặng. TCP gửi lại sau khoảng 1, 2, 4 giây, nên client chờ lâu hơn cả khi server đã rảnh.", term: [["nstat: TcpExtListenDrops tăng", "err"]] },
    ] },
    { name: "Tắt rải dần", sub: "drain", steps: [
      { d: "het", v: "Tắt phát một: 30.000 người cùng rớt", n: "Pod cũ thoát ngay khi nhận SIGTERM, mọi socket đứt trong một nhịp. Đây chính là cách một lần deploy bình thường tự tạo ra bão.", term: [["close() × 30.000 trong < 1 s", "err"]] },
      { d: "deu", v: "Đóng 500 kết nối mỗi giây trong 60 giây", good: 1, n: "Pod cũ ngừng nhận mới, rồi đóng dần và báo lý do khởi động lại. Các pod còn lại nhận đều 500 mỗi giây, trong sức của chúng. Mỗi cột là 5 giây.", term: [["close(1012) kèm spreadMs=1000", "ok"]] },
      { d: "han", v: "Quên grace period: SIGKILL ở giây 30", n: "Kubernetes mặc định chỉ cho 30 giây. Mới đóng được một nửa thì pod bị giết, 15.000 kết nối còn lại rớt cùng lúc. Phải nâng terminationGracePeriodSeconds cao hơn thời gian drain (bài 11.6).", term: [["SIGKILL: 15.000 kết nối rớt một lúc", "err"]] },
    ] },
  ],
  draw(g, S, M, i, m) {
    if (m < 4) {
      const R = KQ[S.k], X = k => 90 + k * 68, Y = v => 290 - v * 0.022;
      g.text(10, 30, "bắt tay server làm, mỗi 10 giây", { size: 15, weight: 700 });
      g.text(890, 62, "tới giây " + (S.t + 1) * 10, { anchor: "end", size: 15, weight: 700, color: "acc", key: "s" + S.t });
      g.line([52, Y(10000)], [884, Y(10000)], { dash: "3 6" });
      g.text(8, Y(10000) + 5, "10k", { size: 14, color: "mu" });
      g.line([52, 290], [884, 290]);
      for (let k = 0; k <= S.t; k++) {
        const a = R.xong[k], b = R.phi[k];
        if (a > 100) g.line([X(k), 290], [X(k), Y(a)], { color: "ok", width: 40 });
        if (b) g.line([X(k), Y(a)], [X(k), Y(a + b)], { color: "bad", width: 40 });
      }
      [0, 2, 4, 6, 8, 10].forEach(k => g.text(X(k), 316, k * 10 + " s", { anchor: "middle", size: 14, color: "mu" }));
      const done = R.xong.slice(0, S.t + 1).reduce((a, b) => a + b, 0);
      card(g, 10, 345, 280, "đã nối", vn(done) + " / 30.000", done === 30000 ? "ok" : "", "a");
      if (S.k === "cua") card(g, 310, 345, 280, "từ chối", vn(R.tc[S.t]) + " /10 s", R.tc[S.t] ? "warn" : "", "b");
      else card(g, 310, 345, 280, "phí công", vn(R.phi[S.t]) + " /10 s", R.phi[S.t] ? "bad" : "ok", "b");
      card(g, 610, 345, 280, "chờ lâu nhất", vn(R.cho[S.t]) + " giây", R.cho[S.t] >= 4 ? "bad" : "ok", "c");
      g.text(450, 432, "đường 10k: sức của server", { anchor: "middle", size: 14, color: "mu" });
    } else if (m === 4) {
      const parts = S.pg ? [["fork", "một backend"], ["TLS", "nếu bật"], ["xác thực", "scram"], ["cache", "dựng dần"]]
        : [["TCP", "kernel lo"], ["TLS", S.res ? "nối lại phiên" : "ký khóa riêng"], ["xác thực", "kiểm token"], ["trạng thái", S.res ? "phần bị lỡ" : "nạp toàn bộ"]];
      g.text(450, 40, S.v, { anchor: "middle", size: 17, weight: 700, color: S.good ? "ok" : "acc", key: "v" + S.v });
      parts.forEach(([t, s], k) => {
        const on = S.hl < 0 ? false : true;
        g.box(10 + k * 225, 80, 200, 62, { title: t, sub: s, center: true, state: on ? (S.good && k ? "ok" : k ? "warn" : "") : "ghost", key: "p" + k + t + s + on });
        if (k < 3) g.arrow([212 + k * 225, 111], [233 + k * 225, 111], "", { key: "q" + k });
      });
      g.box(235, 190, 430, 62, { title: "một tin nhắn", sub: "trên kết nối đã có", center: true, state: S.hl < 0 ? "ok" : "ghost", key: "r" + (S.hl < 0) });
      g.text(450, 320, S.ms, { anchor: "middle", size: 30, weight: 700, color: S.good || S.hl < 0 ? "ok" : "bad", key: "ms" + S.ms });
      g.text(450, 370, S.pg ? "chi phí tính cho một kết nối" : "4 core: 4 ms mỗi kết nối là 1.000 kết nối/giây", { anchor: "middle", size: 14, color: "mu" });
    } else if (m === 5) {
      seq(g, S, [{ x: 130, t: "client" }, { x: 450, t: "kernel" }, { x: 770, t: "ứng dụng" }], { h: 440, dy: 42, w: 210 });
    } else {
      const h = DRAIN[S.d], X = k => 80 + k * 60;
      g.text(10, 30, "kết nối bị đóng trong mỗi 5 giây", { size: 15, weight: 700 });
      g.line([40, 320], [884, 320]);
      h.forEach((v, k) => g.line([X(k), 320], [X(k), 320 - v * 0.0085], { color: v > 2500 ? "bad" : "ok", width: 38 }));
      [0, 3, 6, 9, 12].forEach(k => g.text(X(k) - 30, 346, k * 5 + " s", { anchor: "middle", size: 14, color: "mu" }));
      card(g, 250, 360, 400, "đỉnh", vn(Math.max(...h)) + " trong 5 giây", S.good ? "ok" : "bad", "d");
      g.text(450, 62, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "bad", key: "v" + S.d });
    }
  },
});
