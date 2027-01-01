const out=[];const T=(t,c)=>[t,c];const TC={stepper(o){o.modes.forEach((M,m)=>M.steps.forEach((S,i)=>{const boxes=[],texts=[];const chk=(x,y,w,h,o={})=>{if(x<3||x+w>897||y+h>o0.vb[1])out.push(['ngoài khung',m,i,o.title]);const lim=o.center?(w-4)/11.3:(w-28)/10.7;for(const t of [o.title,o.sub])if(t&&t.length>lim)out.push(['chữ dài',m,i,t,w,Math.floor(lim)]);if(!S.n||!S.term)out.push(['thiếu',m,i])};const o0=o;o.draw({box:chk,text(x,y,s,q={}){if(s===undefined)out.push(['undef',m,i]);const W=String(s).length*11*(q.size||16)/16*1.1;const a=q.anchor==='middle'?x-W/2:x;if(a<0||a+W>900)out.push(['text tràn',m,i,s])},line(){},arrow(){},dot(){}},S,M,i,m)}));}};
const head = (g, t, key) => g.text(450, 30, t, { anchor: "middle", size: 17, weight: 700, color: "acc", key: "hd" + key });
const foot = (g, S) => S.v && g.text(450, 340, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "bad" });
const two = (g, x, y, w, title, sub, state, key) => g.box(x, y, w, 68, { title, sub, state, center: true, key: key + title });
TC.stepper({
  el: "#demo", vb: [900, 360], aria: "Cửa sổ cố định, cửa sổ trượt, token bucket, đếm chung và khi kho đếm hỏng",
  legend: [["ok", "cho qua"], ["warn", "sát giới hạn"], ["fail", "từ chối hoặc lọt quá"]],
  term: true,
  modes: [
    { name: "Cửa sổ cố định", sub: "lỗi ở biên", steps: [
      { a: "đếm 0 / 10", b: "chưa mở", t: "hạn mức 10 request / 60 giây",
        n: "Mỗi phút một bộ đếm riêng. Request làm bộ đếm tăng, quá 10 thì bị từ chối. Đơn giản và chỉ tốn một số nguyên cho mỗi khách.",
        term: [T("limit = 10 / 60s", "p")] },
      { a: "đếm 10 / 10", b: "chưa mở", sa: "warn", l: "ok", t: "giây 59: khách gửi 10 request",
        n: "Cả phút đầu khách im lặng rồi gửi 10 request ở giây cuối. Đúng hạn mức nên nhận hết.",
        term: [T("t=59s  10 × 200  (cửa sổ 1: 10/10)", "ok")] },
      { a: "đã đóng", b: "đếm 0 / 10", sb: "hl", l: "ok", t: "giây 60: sang phút mới",
        n: "Bộ đếm mới bắt đầu từ 0. Nó không nhớ gì về 10 request vừa xảy ra một giây trước.",
        term: [T("t=60s  cửa sổ 2: 0/10", "p")] },
      { a: "đã đóng", b: "đếm 10 / 10", sb: "warn", l: "bad", r: "bad", t: "giây 61: thêm 10 request", v: "20 request trong 2 giây, cả hai bộ đếm đều hợp lệ",
        n: "Nhìn từng phút thì không phút nào vi phạm. Nhìn khoảng 60 giây bất kỳ quanh biên thì khách được gấp đôi. Đó là điều cần sửa.",
        term: [T("t=61s  10 × 200  → 20 trong 2 giây", "err")] },
    ] },
    { name: "Cửa sổ trượt", sub: "ước lượng", steps: [
      { p: "10", c: "0", w: "100%", est: "10", real: "10", t: "giây 60: vừa sang phút mới", d: "từ chối", sd: "bad",
        n: "Phút trước có 10 request dồn ở giây 59. Cửa sổ trượt vẫn chồng 100% lên phút trước, nên ước lượng 10. Thêm một nữa là 11, bị từ chối. Lỗi biên đã hết.",
        term: [T("10 × 1,00 + 0 = 10 → 429", "err")] },
      { p: "10", c: "2", w: "75%", est: "9,5", real: "12", t: "giây 75: gửi 3 request", d: "nhận 2", sd: "warn",
        n: "Đã trôi 25% phút mới, nên chỉ tính 75% số cũ, tức 7,5. Nhận được 2 request, cái thứ ba làm vượt 10. Nhưng cả 10 request cũ vẫn nằm trong 60 giây gần nhất: đếm thật là 12.",
        term: [T("7,5 + 2 = 9,5; request thứ 3 → 429", "warn")] },
      { p: "10", c: "2", w: "70%", est: "9", real: "12", t: "giây 78: thử lại", d: "nhận được", sd: "ok",
        n: "Từ giây 75 chỉ phải chờ 3 giây: tới giây 78 phần cũ còn 7, cộng 2 đã nhận và 1 mới là 10. Retry-After tính từ trạng thái thật, không phải một số cố định.",
        term: [T("Retry-After: 3 → t=78s: 7 + 2 + 1 = 10 → 200", "ok")] },
      { p: "10", c: "3", w: "70%", est: "10", real: "13", t: "giá của sự gọn nhẹ", d: "đếm thật: 13", sd: "bad", v: "Giả định request cũ rải đều; ở đây chúng dồn một chỗ",
        n: "Sliding log sẽ từ chối tới giây 119, khi 10 mốc cũ rời khỏi cửa sổ. Bản ước lượng đổi độ chính xác đó lấy việc chỉ lưu hai con số.",
        term: [T("log: còn phải chờ tới t=119s", "p")] },
    ] },
    { name: "Token bucket", sub: "b = 5, r = 0,5/s", steps: [
      { k: 5, t: "giây 0: xô đầy 5 token", i: "chưa có request", out: "",
        n: "Khóa mới bắt đầu với xô đầy, nên khách được dồn ngay b request. Trạng thái lưu chỉ gồm số token và mốc giờ lần tính cuối.",
        term: [T("tokens=5 ts=0", "p")] },
      { k: 0, t: "giây 0: 8 request cùng lúc", i: "5 cho qua, 3 từ chối", out: "chờ 2 giây", s: "warn",
        n: "Năm request lấy năm token. Ba request còn lại gặp xô rỗng. Cần 1 token, hồi 0,5 mỗi giây, nên Retry-After là 2.",
        term: [T("5 × 200, 3 × 429 Retry-After: 2", "warn")] },
      { k: 0.5, t: "giây 1: thử sớm", i: "từ chối", out: "chờ thêm 1 giây", s: "bad",
        n: "Một giây hồi nửa token. Chưa đủ 1 nên vẫn từ chối. Phần lẻ phải được giữ lại, nếu làm tròn xuống rồi cập nhật mốc giờ thì xô không bao giờ đầy.",
        term: [T("tokens = 0 + 1s × 0,5 = 0,5 → 429", "err")] },
      { k: 0, t: "giây 2: đủ 1 token", i: "cho qua", out: "tokens còn 0", s: "ok",
        n: "Đủ một token, request đi qua. Không có timer nào chạy giữa hai request: số token được tính ra lúc cần.",
        term: [T("tokens = 1 → 200, còn 0", "ok")] },
      { k: 5, t: "giây 20: khách quay lại", i: "xô đầy lại", out: "5, không phải 9", s: "ok", v: "Trong t giây lọt tối đa b + r × t", good: 1,
        n: "18 giây hồi 9 token nhưng xô chỉ chứa 5, phần dư bỏ đi. Khách nghỉ lâu không tích được một đợt dồn khổng lồ.",
        term: [T("min(5, 0 + 18 × 0,5) = 5", "ok")] },
    ] },
    { name: "Bốn máy", sub: "đếm chung", steps: [
      { m: ["10 / 10", "10 / 10", "10 / 10", "10 / 10"], sm: "warn", r: null, v: "Một khách được 40 request, không phải 10",
        n: "Mỗi máy tự đếm trong RAM. Load balancer chia request cho bốn máy, máy nào cũng thấy khách còn trong hạn mức.",
        term: [T("4 máy × 10 = 40", "err")] },
      { m: ["đọc 9", "đọc 9", "rảnh", "rảnh"], sm: "hl", r: "n = 9", v: "",
        n: "Chuyển bộ đếm sang Redis. Máy A và B cùng đọc được 9 trước khi ai kịp ghi.",
        term: [T("A: GET → 9    B: GET → 9", "p")] },
      { m: ["ghi 10", "ghi 10", "rảnh", "rảnh"], sm: "bad", r: "n = 10", v: "11 request lọt mà bộ đếm ghi 10",
        n: "Cả hai kết luận còn chỗ, cả hai cho qua, cả hai ghi 10. Kho chung mà đọc và ghi rời nhau thì vẫn sai khi có đồng thời.",
        term: [T("A: SET 10     B: SET 10", "err")] },
      { m: ["được, 10", "429", "rảnh", "rảnh"], sm: "", r: "script: kiểm + ghi", good: 1, v: "Kiểm và ghi là một thao tác trong Redis",
        n: "Lua script chạy trọn vẹn trước khi Redis nhận lệnh khác. A lấy chỗ cuối, B nhìn thấy kết quả của A. Giờ cũng lấy từ Redis nên đồng hồ các máy lệch nhau không ảnh hưởng.",
        term: [T("A: EVAL → {1, 0}   B: EVAL → {0, chờ}", "ok")] },
    ] },
    { name: "Redis hỏng", sub: "mở hay đóng", steps: [
      { r: "trả lời ~1 ms", p: ["đếm chung", "đếm chung", "đếm chung"], sp: ["ok", "ok", "ok"],
        n: "Bình thường mỗi request tốn thêm một lượt đi về tới Redis. Đó là giá của việc đếm chung.",
        term: [T("EVAL: ~1 ms (minh họa)", "ok")] },
      { r: "không trả lời", sr: "bad", p: ["chờ…", "chờ…", "chờ…"], sp: ["warn", "warn", "warn"],
        n: "Redis treo. Không có timeout thì mọi request đứng chờ và API chết theo một thứ chỉ để bảo vệ nó. Đặt trần 20 ms rồi tự quyết.",
        term: [T("context deadline exceeded sau 20 ms", "err")] },
      { r: "không trả lời", sr: "bad", p: ["mở: cho qua", "đóng: 429", "đếm tại máy"], sp: ["ok", "bad", "warn"], good: 1, v: "Chọn theo cái giá của một request lọt",
        n: "Xem sản phẩm thì cho qua. OTP thì từ chối vì mỗi request lọt là tiền. Đăng nhập hạ xuống đếm trong RAM với phần chia của máy, kém chính xác nhưng vẫn chặn được dò dồn dập.",
        term: [T("products: open · otp: closed · login: 10/4 mỗi máy", "warn")] },
    ] },
  ],
  draw(g, S, M, i, m) {
    if (m === 0) {
      head(g, S.t, S.t);
      two(g, 40, 56, 370, "phút thứ nhất", S.a, S.sa || "", "wa" + S.a);
      two(g, 490, 56, 370, "phút thứ hai", S.b, S.sb || "", "wb" + S.b);
      g.line([40, 220], [860, 220], { width: 3 });
      g.line([450, 150], [450, 244], { color: "acc", width: 3, dash: "6 4" });
      g.text(450, 276, "giây 60", { anchor: "middle", size: 14, color: "mu" });
      if (S.l) g.box(260, 164, 170, 46, { title: "10 request", center: true, state: S.l, key: "rl" });
      if (S.r) g.box(470, 164, 170, 46, { title: "10 request", center: true, state: S.r, key: "rr" });
      foot(g, S);
    } else if (m === 1) {
      head(g, S.t, S.t);
      two(g, 40, 56, 250, "phút trước", S.p + " request", "", "p" + S.p);
      two(g, 325, 56, 250, "còn tính", S.w, "hl", "w" + S.w);
      two(g, 610, 56, 250, "phút này", S.c + " đã nhận", "", "c" + S.c);
      two(g, 130, 170, 290, "ước lượng", S.est + " / 10", "ok", "e" + S.est);
      two(g, 480, 170, 290, "đếm thật 60s", S.real + " / 10", +S.real > 10 ? "bad" : "", "x" + S.real);
      g.box(300, 262, 300, 46, { title: S.d, center: true, state: S.sd, key: "d" + S.d });
      foot(g, S);
    } else if (m === 2) {
      head(g, S.t, S.t);
      for (let k = 0; k < 5; k++) {
        const full = S.k >= k + 1, part = !full && S.k > k;
        g.box(150 + k * 122, 64, 112, 68, { title: full ? "token" : part ? "½" : "rỗng", center: true, state: full ? "ok" : part ? "warn" : "ghost", key: "tk" + k });
      }
      g.text(450, 168, "xô chứa tối đa 5, hồi 0,5 token mỗi giây", { anchor: "middle", size: 14, color: "mu" });
      g.box(200, 200, 500, 68, { title: S.i, sub: S.out || " ", center: true, state: S.s || "", key: "i" + S.i + S.t });
      foot(g, S);
    } else if (m === 3) {
      S.m.forEach((t, k) => {
        const st = k > 1 && S.r ? "ghost" : k === 1 && t === "429" ? "bad" : S.sm || (t === "rảnh" ? "" : "ok");
        two(g, 25 + k * 218, 40, 196, "máy " + "ABCD"[k], t, st, "m" + t);
        if (S.r && k < 2) g.arrow([123 + k * 218, 110], [350 + k * 90, 218], "", { key: "a" + k + S.r });
      });
      if (S.r) two(g, 260, 220, 380, "Redis", S.r, "hl", "rd" + S.r);
      foot(g, S);
    } else {
      two(g, 300, 30, 300, "Redis", S.r, S.sr || "ok", "r" + S.r);
      ["xem sản phẩm", "gửi OTP", "đăng nhập"].forEach((t, k) => {
        g.line([450, 100], [170 + k * 280, 200], { dash: "5 5", color: S.sr ? "bad" : "line" });
        two(g, 45 + k * 280, 200, 250, t, S.p[k], S.sp[k], "ep" + S.p[k]);
      });
      foot(g, S);
    }
  },
});

console.log(out.length?out:"anim ok")