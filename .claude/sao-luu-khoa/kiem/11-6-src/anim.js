const X0 = [20, 315, 610], W3 = 270;
const tx = t => 20 + t * 860 / 30;
/* một bước: t = giây từ lúc xóa pod; k, l = [dòng phụ, trạng thái] của Kubernetes và LB;
   a = nguồn việc [kết nối mới, keep-alive, consumer]; p = trong pod [cổng, đang chạy, database] */
const F = (t, k, l, a, p, n, term, x) => ({ t, k, l, a, p, n, term, ...x });
TC.stepper({
  el: "#demo", vb: [900, 450], aria: "Một pod bị tắt: request đến muộn, thứ tự các pha và ngân sách 30 giây",
  legend: [["hl", "đang làm"], ["ok", "an toàn"], ["warn", "đang đóng dần"], ["fail", "rơi request"]],
  term: true,
  modes: [
    { name: "Tắt ngay", sub: "không bắt tín hiệu", steps: [
      F(0, ["xóa pod A", "hl"], ["vẫn thấy A, B, C", ""], [["đang tới A", "", 1], ["đang dùng A", "", 1], ["đang kéo tin", "", 1]], [["đang mở", "ok"], ["9 request", "hl"], ["đang mở", "ok"]],
        "Lệnh xóa vừa tới. Kubernetes gửi SIGTERM xuống node và đồng thời báo cho phía mạng. Hai việc này không đợi nhau.", [T("$ kubectl delete pod shop-api-a", "p")]),
      F(0.1, ["đã gửi SIGTERM", "hl"], ["chưa cập nhật", "warn"], [["đang tới A", "bad", 1], ["đang dùng A", "bad", 1], ["tin chưa commit", "warn", 0]], [["đã chết", "bad"], ["9 cái bị cắt", "bad"], ["đứt ngang", "bad"]],
        "App không bắt SIGTERM nên chết ngay. Request đang làm dở mất câu trả lời, giao dịch đang mở bị database hủy. Tin đang xử lý sẽ được giao lại.", [T("9 request đang chạy → connection reset", "err")]),
      F(1, ["pod A đã thoát", ""], ["vẫn gửi cho A", "bad"], [["bị từ chối", "bad", 1], ["bị reset", "bad", 1], ["ngừng", "ghost", 0]], [["không ai nghe", "bad"], ["trống", "ghost"], ["đã mất", "ghost"]],
        "LB chưa biết pod đã chết nên vẫn chia việc cho nó. Mỗi request mới vào A là một lỗi. Đây là phần lớn số lỗi đo được: 299 trên 331.", [T("LB → A: connect refused → 502", "err")]),
      F(2, ["pod A đã thoát", ""], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["pod khác nhận", "", 0]], [["đã tắt", "ghost"], ["trống", "ghost"], ["đã mất", "ghost"]],
        "Hai giây sau danh sách mới cập nhật xong (số của mô phỏng). Lỗi tự hết, nên rất dễ bị bỏ qua cho tới lần deploy sau.", [T("đo cả đợt deploy: 331 lỗi / 6000", "err")], { cut: 1 }),
    ] },
    { name: "Đóng cổng ngay", sub: "bắt SIGTERM, vội", steps: [
      F(0, ["xóa pod A", "hl"], ["vẫn thấy A, B, C", ""], [["đang tới A", "", 1], ["đang dùng A", "", 1], ["đang kéo tin", "", 1]], [["đang mở", "ok"], ["9 request", "hl"], ["đang mở", "ok"]],
        "Cùng lệnh xóa. Lần này app có bắt SIGTERM và gọi hàm tắt của server HTTP ngay lập tức.", [T("SIGTERM → server.close()", "p")]),
      F(0.1, ["đã gửi SIGTERM", "hl"], ["chưa cập nhật", "warn"], [["bị từ chối", "bad", 1], ["có thể trúng reset", "warn", 1], ["ngừng kéo", "ok", 0]], [["đã đóng", "bad"], ["xử nốt 9", "hl"], ["đang mở", "ok"]],
        "Việc đang làm được giữ lại, đó là tiến bộ. Nhưng cổng đã đóng trong khi LB còn gửi kết nối mới tới. Kết nối rảnh bị đóng cũng có thể đúng lúc LB đang gửi trên nó.", [T("LB → A: connect refused → 502", "err")]),
      F(2, ["đang chờ A thoát", ""], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["pod khác nhận", "", 0]], [["đã đóng", "ghost"], ["xử nốt 2", "hl"], ["đang mở", "ok"]],
        "Sau khi LB cập nhật thì hết lỗi mới. Trong 2 giây vừa rồi, mọi lần mở kết nối mới tới A đều hỏng.", [T("đo cả đợt deploy: 113 lỗi / 6000", "err")], { cut: 1 }),
      F(3, ["pod A đã thoát", "ok"], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["pod khác nhận", "", 0]], [["đã đóng", "ghost"], ["xong hết", "ok"], ["đã đóng", "ok"]],
        "Việc đang chạy xong, đóng database rồi thoát mã 0. Phần thiếu chỉ là vài giây chờ trước khi đóng cổng.", [T("exit 0", "ok")], { cut: 1 }),
    ] },
    { name: "Đúng thứ tự", sub: "chờ rồi mới đóng", steps: [
      F(0, ["đã gửi SIGTERM", "hl"], ["chưa cập nhật", "warn"], [["vẫn phục vụ", "ok", 1], ["vẫn phục vụ", "ok", 1], ["ngừng kéo", "warn", 0]], [["vẫn mở", "ok"], ["9 request", "hl"], ["đang mở", "ok"]],
        "Pha 1: báo not ready và ngừng kéo tin mới. Cổng vẫn mở. Consumer không đi qua LB nên dừng được ngay.", [T("1. not ready, ngừng kéo tin", "p")]),
      F(1, ["đang chờ A thoát", ""], ["vẫn gửi cho A", "warn"], [["trả lời + close", "ok", 1], ["trả lời + close", "ok", 1], ["làm nốt, commit", "ok", 0]], [["vẫn mở", "ok"], ["request đến muộn", "hl"], ["đang mở", "ok"]],
        "Pha 2: chờ lan truyền. Request đến muộn được phục vụ như thường, kèm Connection: close để LB bỏ kết nối đó. Đến muộn không còn nghĩa là lỗi.", [T("2. chờ 5 s, vẫn phục vụ", "p")]),
      F(2, ["đang chờ A thoát", ""], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["đã commit", "ok", 0]], [["vẫn mở", "warn"], ["vài việc", "hl"], ["đang mở", "ok"]],
        "LB đã gỡ A nhưng app không biết lúc nào chuyện đó xảy ra, nên nó chờ đủ 5 giây kể cả khi đang rảnh. 5 giây phải dài hơn LB chậm nhất.", [T("LB cập nhật xong ở giây thứ 2", "ok")], { cut: 1 }),
      F(5, ["đang chờ A thoát", ""], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["đã đóng", "ghost", 0], ["đã dừng", "ghost", 0]], [["đã đóng", "warn"], ["xử nốt", "hl"], ["đang mở", "ok"]],
        "Pha 3 và 4: đóng listener và kết nối rảnh, rồi chờ việc đang chạy, tối đa 20 giây. Database vẫn mở vì những việc này còn dùng nó.", [T("3. đóng cổng · 4. chờ việc, tối đa 20 s", "p")], { cut: 1 }),
      F(7, ["pod A đã thoát", "ok"], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["không còn", "ghost", 0], ["đã đóng", "ok", 0]], [["đã đóng", "ghost"], ["xong hết", "ok"], ["đóng sau cùng", "ok"]],
        "Hết việc ở giây thứ 7 thì đi tiếp luôn, không chờ đủ 25. Pha 6: đóng consumer, rồi database sau cùng. Thoát mã 0, còn xa mốc SIGKILL.", [T("6. đóng database · exit 0", "ok"), T("đo cả đợt deploy: 0 lỗi / 6000", "ok")], { cut: 1 }),
    ] },
    { name: "Quá hạn", sub: "báo cáo 60 giây", steps: [
      F(5, ["đang chờ A thoát", ""], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["còn 1 chờ kết quả", "hl", 1], ["đã dừng", "ghost", 0]], [["đã đóng", "warn"], ["báo cáo 60 s", "hl"], ["đang mở", "ok"]],
        "Cùng thứ tự đúng, nhưng có một báo cáo cần 60 giây. Nó không thể vừa trong ân hạn 30 giây.", [T("4. chờ việc, tối đa 20 s", "p")], { cut: 1 }),
      F(25, ["đếm: còn 5 s", "warn"], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["nhận 503", "warn", 1], ["đã dừng", "ghost", 0]], [["đã đóng", "ghost"], ["bị hủy, rollback", "warn"], ["đang mở", "ok"]],
        "Pha 5: hết 20 giây thì app chủ động hủy. Truy vấn được dừng, giao dịch rollback, client nhận lỗi rõ ràng và gửi lại được nếu request có idempotency key.", [T("5. quá hạn: hủy, chờ tối đa 1 s", "warn")], { cut: 1 }),
      F(26, ["đếm: còn 4 s", ""], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["đã trả lời", "ok", 0], ["đã đóng", "ok", 0]], [["đã đóng", "ghost"], ["trống", "ok"], ["đóng sau cùng", "ok"]],
        "Đóng tài nguyên sau khi việc bị hủy đã dừng, mỗi cái tối đa 1 giây. Xong trước giây 28, còn 2 giây dư.", [T("6. đóng tài nguyên · exit 0", "ok")], { cut: 1 }),
      F(30, ["SIGKILL", "bad"], ["đã gỡ A", "ok"], [["không còn", "ghost", 0], ["bị reset", "bad", 1], ["không kịp đóng", "bad", 0]], [["đã đóng", "ghost"], ["đứt ngang", "bad"], ["đứt ngang", "bad"]],
        "Nếu app chờ không giới hạn, tới giây 30 kernel giết nó. Không rollback chủ động, không commit offset, client chỉ thấy đứt kết nối và không biết báo cáo đã làm tới đâu.", [T("nếu không đặt hạn: exit 137", "err")], { cut: 1 }),
    ] },
  ],
  draw(g, S) {
    const box = (x, y, w, title, c, key) => g.box(x, y, w, 60, { title, sub: c[0], state: c[1], center: true, key: key + c[0] });
    box(20, 14, W3, "Kubernetes", S.k, "k");
    box(610, 14, W3, "Load balancer", S.l, "l");
    g.arrow([294, 44], [606, 44], S.cut ? "đã báo" : "đang báo", { ok: !!S.cut, color: S.cut ? "" : "warn", key: "u" + S.cut });
    ["kết nối mới", "keep-alive cũ", "consumer"].forEach((t, i) => {
      const [sub, st, flow] = S.a[i];
      box(X0[i], 124, W3, t, [sub, st], "a" + i);
      if (flow) g.arrow([X0[i] + 135, 188], [X0[i] + 135, 250], "", { bad: st === "bad", ok: st === "ok", key: "f" + i + st });
    });
    g.text(20, 240, "pod A", { size: 15, weight: 700 });
    ["cổng 8080", "đang chạy", "pool database"].forEach((t, i) => box(X0[i], 254, W3, t, S.p[i], "p" + i));
    g.text(20, 346, "ân hạn 30 giây, hiện ở giây " + String(S.t).replace(".", ","), { size: 15, weight: 700 });
    g.box(tx(0), 358, tx(5) - tx(0) - 2, 40, { title: "chờ 5 s", center: true, r: 4, state: S.t < 5 ? "hl" : "", key: "w" });
    g.box(tx(5), 358, tx(25) - tx(5) - 2, 40, { title: "xử nốt, tối đa 20 s", center: true, r: 4, state: S.t >= 5 && S.t < 25 ? "hl" : "", key: "d" });
    g.box(tx(25), 358, tx(28) - tx(25) - 2, 40, { r: 4, state: S.t >= 25 && S.t < 28 ? "warn" : "", key: "c" });
    g.box(tx(28), 358, tx(30) - tx(28) - 3, 40, { r: 4, state: S.t >= 30 ? "bad" : "ghost", key: "s" });
    g.line([Math.max(23, Math.min(877, tx(S.t))), 350], [Math.max(23, Math.min(877, tx(S.t))), 408], { color: S.t >= 30 ? "bad" : "acc", width: 4 });
    g.text(880, 432, "cuối thanh: hủy 1 s, đóng 2 s, dư 2 s", { anchor: "end", size: 14, color: "mu" });
  },
});
