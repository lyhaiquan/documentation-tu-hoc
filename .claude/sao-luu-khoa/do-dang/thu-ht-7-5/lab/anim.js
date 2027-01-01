/* Sân khấu: đĩa là socket (dãy ô trên nó là hàng nhận), bệ là các cấu trúc trong kernel, quả cầu là server.
   Nhãn "fd 4" là chỗ đứng của một mục trong rdllist: nó đi đâu thì sự kiện ở đó. */
const HN = (n, tone) => Array.from({ length: 5 }, (_, i) => (i < n ? tone || "coban" : "mo"));
/* ---- chế độ 1: đường đi một sự kiện ---- */
function duong(g, S) {
  g.text("tsk", 140, 150, "hàng nhận", { size: 19, weight: 800 });
  g.cells("rq", 75, 170, 5, 1, { size: 26, tones: HN(S.q || 0) });
  g.disk("sk", 140, 370, { r: 62, h: 58, tone: "socola" });
  g.text("nsk", 140, 430, "socket fd 4", { size: 19, weight: 800 });
  g.plate("pt", 440, 150, 100);
  g.text("tt", 440, 64, "rbr: cây theo dõi", { size: 19, weight: 800 });
  if (S.co) g.block("epi", 440, 165, { r: 38, h: 26, text: "fd 4", ts: 19, tone: "kem" });
  g.text("trd", 440, 390, "rdllist", { size: 19, weight: 800 });
  g.slab("rd", 350, 300, 180, 62, { tone: "mo", text: "" });
  g.orb("sv", 800, 190, { r: 46, on: !!S.thuc });
  g.text("tsv", 800, 100, "server", { size: 19, weight: 800 });
  g.text("tsv2", 800, 272, S.sv || "ngủ", { size: 19, tone: S.thuc ? "bo" : "mo", weight: 700 });
  if (S.hoi) g.wire("hoi", "rd:l", "sk:t", { tone: "coban", dash: 1 });
  if (S.co) g.wire("cb", "sk:r", "rd:b", { tone: "bo", dash: 1 });
  if (S.co) g.text("tcb", 320, 470, "callback treo trên wait queue", { size: 19, tone: "mo" });
  if (S.tk === 1) g.pill("tk", 440, 331, "fd 4", { tone: "bo" });
  if (S.tk === 2) g.pill("tk", 660, 331, "txlist: fd 4", { tone: "coban" });
  if (S.tk === 3) g.pill("tk", 800, 360, "data → user", { tone: "ok" });
  if (S.goi) { g.pill("goi", 140, 80, "gói tới", { tone: "coban" }); g.wire("vao", "goi:b", "rq:t", { tone: "coban" }); g.pulse("vao", { tone: "coban", at: [.05, .45] }); g.pulse("cb", { tone: "bo", text: "gọi", at: [.45, .9] }); }
  if (S.hoi) g.pulse("hoi", { tone: "coban", text: "poll?", rev: 0, at: [.15, .75] });
  if (S.lt) g.text("lt", 660, 430, S.lt, { size: 21, weight: 800, tone: "bo" });
}
/* ---- chế độ 2: LT và ET trên cùng một yêu cầu 10000 byte ---- */
const KHUC = ["4096", "4096", "1808"];
function lan(g, ten, y, st, tone) {
  g.text("l" + ten, 58, y - 8, ten, { size: 26, weight: 800, tone });
  g.plate("pq" + ten, 270, y + 16, 140);
  for (let i = st.doc; i < 3; i++) g.block(ten + "k" + i, 200 + i * 72, y + 10, { r: 30, h: 30, text: KHUC[i], ts: 16, tone: i < st.doc ? "mo" : tone });
  for (let i = 0; i < st.doc; i++) g.block(ten + "k" + i, 640 + i * 24, y + 14, { r: 20, h: 16, text: "", tone: "ok", lift: 70 });
  g.slab("r" + ten, 420, y - 20, 130, 54, { tone: "mo", text: "" });
  g.text("tr" + ten, 485, y + 58, "rdllist", { size: 19, tone: "mo" });
  if (st.tk) g.pill("t" + ten, 485, y + 7, "fd 4", { tone });
  g.orb("o" + ten, 850, y - 4, { r: 38, on: !!st.on });
  g.text("to" + ten, 850, y + 66, st.chu, { size: 19, weight: 700, tone: st.xau ? "loi" : st.on ? "bo" : "mo" });
  if (st.xau) g.shock("o" + ten, { at: [.35, .9] });
}
function hai(g, S) {
  lan(g, "LT", 180, S.lt, "bo");
  lan(g, "ET", 420, S.et, "coban");
}
/* ---- chế độ 3: dup, close, mục ma ---- */
function ma(g, S) {
  g.text("tf", 140, 88, "bảng fd", { size: 19, weight: 800 });
  [3, 7].forEach((n, i) => { const co = S.fd.includes(n); g.slab("fd" + n, 60, 130 + i * 140, 160, 58, { text: co ? "fd " + n : "fd " + n + " trống", tone: co ? "kem" : "mo" }); });
  if (S.file) {
    g.disk("f", 450, 290, { r: 70, h: 66, tone: "socola" });
    g.text("nf", 450, 355, "struct file A", { size: 19, weight: 800 });
    g.text("ref", 450, 388, "f_count = " + S.fd.length, { size: 19, tone: "mo" });
  }
  S.fd.forEach(n => g.wire("w" + n, "fd" + n + ":r", "f:l", { tone: "bo" }));
  g.plate("pe", 780, 270, 130);
  g.text("te", 780, 150, "epoll", { size: 19, weight: 800 });
  (S.muc || []).forEach((m, i) => g.block("m" + m, 780, 285, { r: 62, h: 38, text: "A, " + m, ts: 21, tone: S.xau ? "loi" : "bo", lift: 40 }));
  if (S.muc && S.muc.length) g.wire("we", "f:r", "m" + S.muc[0] + ":l", { tone: S.xau ? "loi" : "bo", dash: 1 });
  if (S.goi) { g.pill("goi", 450, 100, "gói tới", { tone: "coban" }); g.wire("vao", "goi:b", "f:t", { tone: "coban" }); g.pulse("vao", { tone: "coban", at: [.05, .45] }); g.pulse("we", { tone: "loi", text: "data 3", at: [.45, .95] }); }
  if (S.lenh) g.pill("lenh", 480, 470, S.lenh, { tone: S.lt || "mo" });
  if (S.xoa) g.shock("m3", { tone: "ok", at: [.3, .8] });
}
/* ---- chế độ 4: bầy đàn ---- */
const TX = i => 150 + i * 220;
function bay(g, S) {
  for (let i = 0; i < 4; i++) {
    const day = S.day.includes(i), duoc = S.duoc === i, hut = day && !duoc && S.xong;
    g.plate("p" + i, TX(i), 195, 80);
    g.orb("w" + i, TX(i), 150, { r: 34, on: day });
    g.text("tw" + i, TX(i), 62, "thợ " + (i + 1), { size: 19, weight: 800 });
    g.text("kq" + i, TX(i), 270, duoc ? "accept ok" : hut ? "EAGAIN" : day ? "dậy" : "ngủ", { size: 19, weight: 800, tone: duoc ? "ok" : hut ? "loi" : day ? "bo" : "mo" });
    g.wire("d" + i, "lsk:t", "p" + i + ":b", { tone: day ? (hut ? "loi" : "bo") : "mo", dash: !day, flow: day ? 1 : 0 });
    if (day && !S.xong) g.pulse("d" + i, { tone: "bo", at: [.15, .8] });
    if (hut) g.shock("w" + i, { at: [.3, .85] });
  }
  g.disk("lsk", 480, 470, { r: 66, h: 40, tone: "socola" });
  g.text("tl", 270, 455, "socket nghe", { size: 19, weight: 800 });
  if (S.kn) g.block("kn", S.duoc === undefined ? 480 : TX(S.duoc), S.duoc === undefined ? 440 : 205, { r: 24, h: 20, text: "", tone: "coban", lift: 40 });
  if (S.excl) g.pill("ex", 750, 455, "EPOLLEXCLUSIVE", { tone: "bo" });
}
const L = (doc, tk, on, chu, xau) => ({ doc, tk, on, chu, xau });
HT.scene({
  el: "#demo", vb: [960, 560], aria: "Gói tin đánh thức callback của epoll, level và edge triggered, mục còn lại sau dup và close, bầy tiến trình cùng bị đánh thức",
  legend: [["coban", "dữ liệu, gói tin"], ["bo", "sự kiện, mục epoll"], ["loi", "treo hoặc oan"], ["ok", "xong đúng"]],
  term: true,
  modes: [
    { name: "Một sự kiện", sub: "gói → callback → epoll_wait", k: 1, steps: [
      { co: 0, v: "Server sắp ADD socket vào epoll", n: "epoll_create1 đã tạo eventpoll: một cây để tra mục, một danh sách sẵn sàng còn rỗng và một wait queue cho người gọi epoll_wait.", term: [T("ep = epoll_create1(0)", "p")] },
      { co: 1, v: "ADD: một mục vào cây, một callback vào socket", n: "ep_insert gọi poll của socket một lần. Lời gọi đó vừa trả trạng thái, vừa để epoll treo ep_poll_callback vào wait queue của socket.", term: [T("epoll_ctl(ep, EPOLL_CTL_ADD, 4, EPOLLIN)", "p")] },
      { co: 1, goi: 1, q: 3, tk: 1, sv: "bị đánh thức", thuc: 1, v: "Gói tới: callback đưa mục vào rdllist", n: "TCP xếp dữ liệu vào hàng nhận rồi gọi sk_data_ready. Callback không đọc gì cả: nó chỉ xâu mục vào danh sách và đánh thức người chờ.", term: [T("sk_data_ready → ep_poll_callback", "p")] },
      { co: 1, q: 3, tk: 2, sv: "đang thu", thuc: 1, v: "epoll_wait lấy cả danh sách ra riêng", n: "Trong lúc thu, rdllist trống và ovflist mở: gói tới lúc này không bị mất, nó được xâu riêng rồi trả lại danh sách sau.", term: [T("ep_start_scan: rdllist → txlist", "p")] },
      { co: 1, q: 3, tk: 2, hoi: 1, sv: "đang thu", thuc: 1, v: "Hỏi lại socket: còn dữ liệu không?", n: "Callback chạy từ trước, có thể ai đó đã đọc mất rồi. Vì thế kernel gọi poll lần nữa, và mục không còn gì thì bị bỏ, không báo.", term: [T("revents = poll(sk) & mặt nạ", "p")] },
      { co: 1, q: 3, tk: 3, sv: "nhận 1 sự kiện", thuc: 1, v: "Chép revents và data ra user", n: "Chỉ số mục đã sẵn sàng được đụng tới. Mười nghìn kết nối im lặng nằm yên trong cây, không ai quét chúng.", term: [T("epoll_wait(...) = 1", "ok")] },
      { co: 1, q: 3, tk: 1, sv: "chưa đọc", thuc: 1, lt: "LT: gắn lại", good: 1, v: "LT: mục quay về cuối rdllist", n: "Đây là chỗ duy nhất LT khác ET. Ở ET mục không quay về, và chỉ một callback mới đưa nó vào lại.", term: [T("!(events & EPOLLET) → list_add_tail", "p")] },
    ] },
    { name: "LT và ET", sub: "đọc dở 10000 byte", k: 2, steps: [
      { lt: L(0, 1, 0, "ngủ"), et: L(0, 1, 0, "ngủ"), v: "10000 byte tới, client chờ trả lời", n: "Hai server giống hệt nhau, chỉ khác cờ EPOLLET. Cả hai đều có một mục trong rdllist. Mỗi lần được báo, server đọc đúng một khúc 4096.", term: [T("Recv-Q = 10000", "p")] },
      { lt: L(1, 1, 1, "đọc 4096"), et: L(1, 0, 1, "đọc 4096"), v: "Sau lần đọc đầu: chỉ LT còn mục", n: "LT đã gắn mục lại vào rdllist ngay khi chép ra. ET thì không. Hàng nhận hai bên đều còn 5904 byte.", term: [T("read = 4096, còn 5904", "p")] },
      { lt: L(2, 1, 1, "đọc tiếp"), et: L(1, 0, 0, "ngủ", 1), bad: 1, v: "ET ngủ, 5904 byte nằm im", n: "Không có byte mới nào tới vì client đang chờ trả lời. Không có byte mới thì không có callback, không có callback thì ET không báo nữa.", term: [T("ET: epoll_wait = 0, Recv-Q 5904", "err")] },
      { lt: L(3, 0, 1, "đủ, trả lời"), et: L(1, 0, 0, "ngủ", 1), bad: 1, v: "LT xong việc; ET và client chờ nhau", n: "LT đọc nốt 1808, lần hỏi lại kế tiếp thấy rỗng nên mục rơi khỏi danh sách. Phía ET là deadlock giữa hai chương trình.", term: [T("LT trả lời · ET treo", "warn")] },
      { lt: L(3, 0, 0, "ngủ"), et: L(3, 0, 1, "đọc tới EAGAIN"), good: 1, v: "ET đúng: một sự kiện, đọc cho cạn", n: "Sửa ở user space: khi được báo thì lặp read tới EAGAIN, fd để O_NONBLOCK. Kèm hạn mức nếu kết nối có thể gửi không ngừng.", term: [T("read 4096, 4096, 1808, EAGAIN", "ok")] },
    ] },
    { name: "dup rồi close", sub: "mục không gỡ được", k: 3, steps: [
      { fd: [3], file: 1, muc: [3], v: "Mục được nhớ bằng (file A, 3)", n: "epitem giữ con trỏ tới struct file cùng con số fd. Nó không giữ một tham chiếu làm file sống lâu hơn.", term: [T("ADD fd 3, data = 3", "p")] },
      { fd: [3, 7], file: 1, muc: [3], lenh: "dup2(3, 7)", v: "Hai ô fd, một struct file", n: "dup, fork và SCM_RIGHTS đều tạo thêm đường dẫn tới cùng struct file. f_count tăng lên 2.", term: [T("dup2(3, 7)", "p")] },
      { fd: [7], file: 1, muc: [3], lenh: "close(3)", v: "close(3): file còn sống, mục còn nguyên", n: "eventpoll chỉ tự dọn khi struct file bị hủy. Còn fd 7 nên chưa hủy, và mục vẫn móc trên wait queue.", term: [T("close(3) = 0", "warn")] },
      { fd: [7], file: 1, muc: [3], xau: 1, goi: 1, bad: 1, v: "Sự kiện vẫn tới, mang data của fd đã đóng", n: "Server tra data 3 trong bảng kết nối của mình: có thể không còn, hoặc tệ hơn là đã thuộc về một kết nối mới.", term: [T("epoll_wait → data = 3 (?)", "err")] },
      { fd: [7], file: 1, muc: [3], xau: 1, lenh: "DEL 3: EBADF · DEL 7: ENOENT", lt: "loi", bad: 1, v: "Không số nào khớp cả hai nửa của khóa", n: "DEL 3 không còn file để tra. DEL 7 đúng file nhưng sai số. Muốn gỡ phải có lại đúng cặp.", term: [T("DEL 3 → EBADF", "err"), T("DEL 7 → ENOENT", "err")] },
      { fd: [3, 7], file: 1, muc: [], lenh: "dup2(7, 3); DEL 3", lt: "ok", good: 1, xoa: 0, v: "Đưa file về số cũ thì DEL được", n: "Chỉ làm được khi còn giữ bản sao trong tay. Cách tốt hơn là DEL trước khi close, và đừng để fd lọt sang tiến trình con.", term: [T("DEL 3 = 0", "ok")] },
    ] },
    { name: "Bầy đàn", sub: "4 thợ, 1 socket", k: 4, steps: [
      { day: [], v: "Mỗi thợ một epoll, cùng ADD một socket", n: "Wait queue của socket nghe có bốn phần tử, mỗi epoll một cái. Cả bốn thợ đang ngủ trong epoll_wait.", term: [T("4 × EPOLL_CTL_ADD (không cờ)", "p")] },
      { day: [0, 1, 2, 3], kn: 1, v: "Một kết nối tới: cả bốn callback chạy", n: "Phần tử thường thì đánh thức là gọi hết. Mỗi callback đều thấy epoll của mình có người ngủ và đánh thức người đó.", term: [T("sk_data_ready → 4 callback", "warn")] },
      { day: [0, 1, 2, 3], kn: 1, duoc: 2, xong: 1, bad: 1, v: "Một người accept được, ba người phí công", n: "Đo với 8 thợ: 419 lần accept nhận EAGAIN trên 1000 kết nối, và còn nhiều lần dậy rồi ngủ lại ngay trong kernel.", term: [T("accept = EAGAIN × 3", "err")] },
      { day: [0], kn: 1, excl: 1, v: "EXCLUSIVE: dừng ở người đầu đang ngủ", n: "Phần tử độc quyền nằm cuối hàng, việc đánh thức dừng ngay khi một callback báo đã gọi được thread. Ba thợ kia không hề biết.", term: [T("EPOLLIN | EPOLLEXCLUSIVE", "p")] },
      { day: [0], kn: 1, duoc: 0, xong: 1, excl: 1, good: 1, v: "Không ai dậy oan", n: "accept thành công ngay. Kernel chỉ hứa ít nhất một người được gọi, không hứa đúng một và không hứa chia đều.", term: [T("accept ok, 0 EAGAIN", "ok")] },
      { day: [0], kn: 1, duoc: 0, xong: 1, excl: 1, v: "Cái giá: thường vẫn là người đầu hàng", n: "Nếu thợ 1 kịp ngủ lại, kết nối sau lại rơi vào tay nó. Trên máy đo một thợ nhận cả 1000. Cần chia đều thì dùng SO_REUSEPORT.", term: [T("1000 0 0 0 0 0 0 0", "warn")] },
    ] },
  ],
  draw(g, S, M) { [duong, hai, ma, bay][M.k - 1](g, S); },
});
