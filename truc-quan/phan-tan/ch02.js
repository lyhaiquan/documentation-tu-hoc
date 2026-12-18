"use strict";
/* ch02.js: Chương 2, Truyền thông giữa các nút.
   Mỗi đơn vị (2.1–2.8) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa":
   cảnh động cho thấy lỗi xảy ra thế nào, sau đó từng cách khắc phục, mỗi cách một màn.
   Giao kèo cảnh giống ch01: reset(), step(), ents(phase), caption(phase).
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* ---------- Vật thể dùng chung (giống ch01) ---------- */
const NW = 46, NH = 28;
const TOPC = {dark:"#f6efe8", rose:"#5c2a23", green:"#1f3a22", accent:"#5a2410", amber:"#3a2a0c"};
const node = (id, x, y, text, o = {}) => ({id, kind:"block", pos:[x, y, o.z ?? 0], w: o.w || NW, d: o.d || NW, h: o.h || NH, r:7,
  pal: o.pal || "cream", hl: o.hl || null, opacity: o.opacity, appear: o.appear,
  top:{text, size: o.size || 15, color: TOPC[o.pal] || "#2a221d"}});
const pad = (id, x, y, w, d, o = {}) => ({id, kind:"block", ground:true, pos:[x, y, 0], w, d, h: o.h || 8, pal: o.pal || "pad", r: o.r ?? 7, opacity: o.opacity});
const label = (id, x, y, lines, o = {}) => ({id, kind:"label", ground:true, pos:[x, y, 0], anchor: o.anchor || "middle", valign: o.valign || "top", gap: o.gap || 18,
  lines: lines.map((l, i) => typeof l === "string" ? {text:l, size: i ? 13 : 15} : l)});
const crown = (n, dz = 14) => [n.pos[0] + (n.w - 18)/2, n.pos[1] + (n.d - 18)/2, (n.pos[2] || 0) + n.h + dz];
const msg = (id, from, to, text, pal = "accent", o = {}) => ({id, kind:"block", fx:true, from, pos:to, w: o.w || 18, d:18, h:8, r:3, pal, opacity: o.opacity,
  top: text ? {text, size:12, color: pal === "rose" ? "#5c2a23" : pal === "green" ? "#1f3a22" : pal === "amber" ? "#3a2a0c" : "#5a2410"} : undefined});
const mid = (a, b, t = .5) => a.map((v, i) => v + (b[i] - v) * t);
const pill = (id, at, text, tone = "accent", dz = 34) => ({id, kind:"pill", pos:[at[0], at[1], at[2] + dz], text, tone});
const W = (X, Y) => [(X/C + 2*Y)/2, (2*Y - X/C)/2];
const gone = m => ({...m, opacity:0});

/* Cảnh nhiều màn. Mỗi màn (act) có tên và vài nhịp (beat); màn lỗi tô đỏ, màn sửa tô xanh.
   o.draw(f, ph) trả các vật thể; f = {a: màn, b: nhịp, n: số thứ tự nhịp} hoặc null lúc đứng yên. */
function story(o){
  const F = [];
  o.acts.forEach((a, ai) => a.beats.forEach((b, bi) => F.push({a, ai, b, bi, n: F.length})));
  let k = -1;
  const lines = f => {
    if (!f) return [{text:o.idleTitle, size:15}].concat(o.idleSub ? [{text:o.idleSub, size:13}] : []);
    const col = f.a.fail ? "--red" : f.a.fix ? "--green" : "--ink-strong", sub = f.b.sub ?? f.a.sub;
    return [{text:f.a.t, size:15, color:col}].concat(sub ? [{text:sub, size:13}] : []);
  };
  return {
    phases: o.phases || 3, seg: o.seg || 680, tick: o.tick || 2800,
    reset(){ k = -1; }, step(){ if (k >= F.length - 1) return false; k++; return true; },
    ents(ph){
      const f = F[k] || null, out = o.draw(f, ph);
      if (o.at) out.push(label("tAct", ...o.at, lines(f), {valign:"bottom", anchor: o.anchor || "middle", gap:19}));
      return out;
    },
    caption(){ const f = F[k]; return f ? f.b.cap : o.idle; },
  };
}

/* Bố cục hai nút trên một đường (đã kiểm QA ở ch01): A (0,0), B (250,0), dây nối ở giữa. */
const LINK = pad("link", 58, 6, 180, 34, {h:5});
const TITLE_AT = W(222, -52);
/* Bố cục ba nút: A (0,0), M (125,0), B (250,0); hai đoạn dây. */
const LINK3 = [pad("l1", 58, 6, 55, 34, {h:5}), pad("l2", 183, 6, 55, 34, {h:5})];

/* =====================================================================
   2.1 Kiểu truyền thông: tạm thời/bền × đồng bộ/bất đồng bộ
   ===================================================================== */
const KIND_LANES = [["Bên gửi", ""], ["MW", "middleware"], ["Bên nhận", ""]];
const kindsOff = (cap) => ({span:[[2, 0, 6.5, "tắt", "muted", 0]], msg:[[0, 1, 1, 2.6, "m", "accent", "", 0]], ev:[[0, 1, "chạy tiếp", "green", 1, false]], tg:[[1, 3.2, "MW cất tin", "amber", 2]], cap});
const kindsBack = (cap) => ({sub:"bên nhận bật lại", ev:[[2, 7, "bật lại", "green", 0, false]], msg:[[1, 7.3, 2, 8.6, "m", "accent", "", 1]], tg:[[2, 8.6, "nhận tin cũ ✓", "green", 2]], cap});
function sceneKinds(){
  return seq3({
    lanes: KIND_LANES, T:10, X0:130, gap:76, phases:3,
    idleTitle:"Bên gửi, middleware, bên nhận",
    idle:"Tin đi từ bên gửi qua <b>middleware</b> (MW) tới bên nhận. Hai câu hỏi: tin có được <b>cất</b> khi bên nhận vắng không, và bên gửi phải <b>chờ</b> tới đâu?",
    acts:[
      {t:"Tạm thời · bất đồng bộ", beats:[{msg:[[0, 1, 1, 2.6, "m", "accent", "", 0], [1, 2.8, 2, 4.4, "m", "accent", "", 1]], tg:[[0, 2.2, "không chờ", "green", 1]], ev:[[2, 4.4, "nhận ✓", "green", 2]],
        cap:`Bên gửi gửi xong là chạy tiếp, không chờ ai. Tin <b>tạm thời</b>: chỉ tới được khi bên nhận đang chạy.`}]},
      {t:"Đồng bộ lúc gửi", beats:[{msg:[[0, 1, 1, 2.6, "m", "accent", "", 0], [1, 2.8, 0, 4, "✓", "green", "", 1], [1, 4.2, 2, 5.8, "m", "accent", "", 2]], span:[[0, 1, 4, "chờ", "amber", 0]], ev:[[0, 4, "MW đã nhận ✓", "green", 2]],
        cap:`Bên gửi chỉ chờ tới khi <b>middleware nhận</b> tin, rồi chạy tiếp. MW lo phần còn lại.`}]},
      {t:"Đồng bộ lúc giao", beats:[{msg:[[0, 1, 1, 2.6, "m", "accent", "", 0], [1, 2.8, 2, 4.4, "m", "accent", "", 1], [2, 4.6, 0, 6.6, "✓", "green", "", 2]], span:[[0, 1, 6.6, "chờ", "amber", 0]], ev:[[0, 6.6, "B đã nhận ✓", "green", 2]],
        cap:`Bên gửi chờ tới khi tin <b>tới tay bên nhận</b>, nhưng không chờ bên nhận xử lý xong.`}]},
      {t:"Đồng bộ sau xử lý (RPC)", beats:[{msg:[[0, 1, 1, 2.4, "m", "accent", "", 0], [1, 2.5, 2, 3.9, "m", "accent", "", 0], [2, 6.4, 0, 8.4, "kq", "green", "", 2]], span:[[0, 1, 8.4, "chờ", "amber", 0], [2, 3.9, 6.4, "xử lý", "amber", 1]], ev:[[0, 8.4, "có kết quả ✓", "green", 2]],
        cap:`Bên gửi chờ tới khi bên nhận <b>xử lý xong và trả kết quả</b>. Đây là kiểu của RPC: an toàn để lập luận nhưng bị chặn lâu nhất.`}]},
      {t:"Bền · bên nhận đang tắt", beats:[
        kindsOff(`Truyền <b>bền</b> (persistent): bên nhận đang tắt, middleware <b>cất tin</b> lại thay vì bỏ. Bên gửi cũng không cần còn chạy.`),
        kindsBack(`Bên nhận bật lại và lấy tin đã cất. Đây là nền của hàng đợi tin nhắn (mục 2.7): hai bên không cần chạy cùng lúc.`)]},
    ]});
}
function sceneKindsFail(){
  return seq3({
    lanes: KIND_LANES, T:10, X0:130, gap:76, tick: 3000,
    idleTitle:"Khi bên nhận vắng hoặc chậm",
    idle:"Chọn sai kiểu truyền thông gây hai lỗi hay gặp: <b>mất tin</b> khi bên nhận vắng và <b>treo</b> bên gửi khi bên nhận chậm.",
    acts:[
      {fail:true, t:"Lỗi 1 · tin tạm thời bị bỏ", beats:[{span:[[2, 0, 10, "tắt", "muted", 0]], msg:[[0, 1, 1, 2.6, "m", "accent", "", 0], [1, 3, 2, 5, "m", "red", "lost", 1]], ev:[[0, 1, "tưởng đã gửi xong", "accent", 0, false]], tg:[[1, 4.4, "B tắt: tin bị bỏ", "red", 2]],
        cap:`Bên nhận đang tắt. Với truyền <b>tạm thời</b>, middleware không giao được thì <b>bỏ tin</b>. Bên gửi gửi bất đồng bộ nên không hề biết.`}]},
      {fail:true, t:"Lỗi 2 · chờ đồng bộ, B treo", beats:[
        {msg:[[0, 1, 1, 2.4, "m", "accent", "", 0], [1, 2.6, 2, 4, "m", "accent", "", 1]], span:[[0, 1, 6, "chờ", "amber", 0], [2, 4, 6, "đang chậm", "amber", 1]], tg:[[0, 5, "chờ 5 giây…", "amber", 2]],
         cap:`Bên gửi chờ kết quả (đồng bộ). Bên nhận đang chậm (GC, quá tải)…`},
        {span:[[0, 6, 10, "", "red", 0], [2, 6, 10, "", "amber", 0]], tg:[[0, 8.5, "chờ 60 giây…", "red", 1], [2, 8.5, "vẫn chưa xong", "amber", 1]], ev:[[0, 10, "treo", "red", 2]],
         cap:`…nên bên gửi bị <b>chặn</b> theo. Nếu bên gửi cũng đang phục vụ người khác, lỗi lan ngược lên trên.`}]},
      {fix:true, t:"Cách 1 · hàng đợi bền", beats:[
        kindsOff(`Dùng truyền <b>bền</b>: middleware cất tin khi bên nhận vắng.`),
        kindsBack(`Bên nhận bật lại thì lấy tin. Cái giá: phải có chỗ lưu bền và bên nhận phải chịu được tin tới muộn.`)]},
      {fix:true, t:"Cách 2 · gọi kèm callback", beats:[
        {msg:[[0, 1, 1, 2.4, "m", "accent", "", 0], [1, 2.6, 2, 4, "m", "accent", "", 1]], tg:[[0, 3.4, "làm việc khác", "green", 1]], span:[[2, 4, 6.6, "đang xử lý", "amber", 2]],
         cap:`Gửi rồi làm việc khác. Kết quả sẽ báo về sau qua <b>callback</b> (hoặc future).`},
        {sub:"kết quả về sau", msg:[[2, 6.6, 1, 7.8, "kq", "green", "", 0], [1, 8, 0, 9.2, "kq", "green", "", 1]], ev:[[0, 9.2, "callback chạy ✓", "green", 2]],
         cap:`Kết quả tới thì callback chạy. Bên gửi không bị chặn, đổi lại code phải xử lý kết quả tới muộn và không theo thứ tự.`}]},
      {fix:true, t:"Cách 3 · chờ có giới hạn", beats:[{msg:[[0, 1, 1, 2.4, "m", "accent", "", 0], [1, 2.6, 2, 4, "m", "accent", "", 0]], span:[[0, 1, 7, "chờ tối đa 2 giây", "amber", 1], [2, 4, 10, "đang chậm", "amber", 0]], vl:[[7, "hạn", "amber", 1]], ev:[[0, 7, "quá 2 giây: báo lỗi", "amber", 2]],
        cap:`Vẫn chờ đồng bộ, nhưng chỉ tới một <b>hạn</b>. Hết hạn thì báo lỗi để tầng trên quyết định (thử lại, dùng giá trị dự phòng). Mục 2.8 bàn cách chọn hạn.`}]},
    ]});
}

/* =====================================================================
   2.2 RPC: lời gọi hàm bị xẻ đôi qua mạng
   ===================================================================== */
function sceneRPC(){
  return seq3({
    lanes:[["Khách", "ứng dụng"], ["Stub khách", ""], ["Stub chủ", ""], ["add()", "hàm thật"]], T:12, X0:130, gap:66,
    idleTitle:"Một lời gọi hàm, hai máy",
    idle:"Khách gọi <b>add(4, 7)</b> như gọi hàm thường. Stub ở hai đầu lo đóng gói, gửi qua mạng và mở gói.",
    acts:[
      {t:"RPC đồng bộ", beats:[
        {msg:[[0, .6, 1, 1.8, "4,7", "accent", "", 0]], span:[[0, .6, 2.6, "", "amber", 0]], tg:[[1, 2.2, "đóng gói", "dark", 1]],
         cap:`Khách gọi <b>add(4, 7)</b>. Thực ra nó gọi <b>stub khách</b>, một hàm cùng tên. Stub <b>đóng gói</b> tên hàm và tham số thành tin nhắn (marshalling).`},
        {msg:[[1, 2.4, 2, 3.9, "▦", "accent", "", 0], [2, 4.3, 3, 5.3, "4,7", "accent", "", 2]], span:[[0, 2.6, 5.3, "", "amber", 0]], tg:[[2, 4, "mở gói", "dark", 1]],
         cap:`Tin đi qua mạng tới <b>stub chủ</b>. Stub chủ mở gói rồi gọi hàm add thật như một lời gọi cục bộ.`},
        {ev:[[3, 5.8, "4 + 7 = 11", "accent", 0]], msg:[[3, 6.2, 2, 7.2, "11", "green", "", 1]], span:[[0, 5.3, 7.6, "", "amber", 0]], tg:[[2, 7.4, "đóng gói", "dark", 2]],
         cap:`Hàm thật chạy, trả 11. Stub chủ đóng gói kết quả.`},
        {msg:[[2, 7.6, 1, 9.1, "▦", "green", "", 0], [1, 9.4, 0, 10.6, "11", "green", "", 1]], span:[[0, 7.6, 10.6, "bị chặn", "amber", 0]], ev:[[0, 10.6, "add trả 11 ✓", "green", 2]],
         cap:`Kết quả về stub khách, stub mở gói và trả 11 cho khách. Suốt thời gian đó khách <b>bị chặn</b>, như đang chờ một hàm chạy lâu.`}]},
      {t:"RPC bất đồng bộ", beats:[
        {msg:[[0, .6, 1, 1.6, "4,7", "accent", "", 0], [1, 1.8, 2, 3.2, "▦", "accent", "", 0], [2, 3.5, 1, 4.9, "✓", "green", "", 1]], ev:[[0, 5.2, "chạy tiếp", "green", 1]], span:[[3, 3.6, 9, "đang làm", "amber", 2]],
         cap:`<b>RPC bất đồng bộ</b>: chủ chỉ báo "đã nhận" rồi mới làm. Khách chạy tiếp ngay, hợp với việc không cần kết quả trả về.`}]},
    ]});
}
function sceneRPCFail(){
  return story({
    at: TITLE_AT, idleTitle:"Tham số qua mạng", tick: 3000,
    idle:"Đóng gói tham số nghe đơn giản. Hai chỗ hay hỏng: <b>cách biểu diễn số</b> khác nhau giữa hai máy, và <b>con trỏ</b> chỉ có nghĩa trong một máy.",
    acts:[
      {fail:true, t:"Lỗi 1 · thứ tự byte khác nhau", beats:[{w:"endian", cap:`Máy khách (little endian) gửi số 5 thành <b>05 00 00 00</b>. Máy chủ (big endian) đọc bốn byte đó thành <b>83 886 080</b>.`}]},
      {fail:true, t:"Lỗi 2 · gửi con trỏ", beats:[{w:"ptr", cap:`Khách gửi <b>địa chỉ</b> của mảng (0x7f3a). Địa chỉ chỉ có nghĩa trong không gian nhớ của khách; ở máy chủ nó trỏ vào rác hoặc làm sập.`}]},
      {fix:true, t:"Cách 1 · định dạng chung", beats:[{w:"idl", cap:`Hai bên sinh stub từ cùng một <b>IDL</b>, quy định sẵn kiểu và thứ tự byte. Bên gửi đổi sang định dạng chung, bên nhận đổi về định dạng của mình.`}]},
      {fix:true, t:"Cách 2 · copy/restore", beats:[
        {w:"copy1", cap:`Thay tham chiếu bằng <b>bản sao</b>: stub chép nội dung mảng vào tin nhắn. Máy chủ sắp xếp trên bản sao.`},
        {w:"copy2", sub:"chép ngược về", cap:`Kết quả được chép ngược về và ghi đè mảng gốc. Cái giá: tốn băng thông, và sai nếu hai tham số cùng trỏ vào một vùng nhớ.`}]},
      {fix:true, t:"Cách 3 · gửi khoá", beats:[{w:"key", cap:`Cấm con trỏ: gửi một <b>định danh</b> (khoá #42) mà máy chủ tự tra ra dữ liệu. Đây là cách các dịch vụ hiện đại làm.`}]},
    ],
    draw(f, ph){
      const w = f ? f.b.w : "";
      const K = node("K", 0, 0, "Khách"), S = node("S", 250, 0, "Chủ");
      const aT = crown(K), bT = crown(S), n = f ? f.n : 0;
      const idl = w === "idl";
      const out = [LINK, K, S, label("tA", 81, 81, ["Máy khách", idl ? "stub sinh từ IDL" : "x86, little endian"]), label("tB", 331, 81, ["Máy chủ", idl ? "stub sinh từ IDL" : "SPARC, big endian"])];
      if (!f) return out;
      const m = (id, a, b, t, pal, o) => msg(id + n, a, b, t, pal, o);
      const send = (t, pal, wd) => ph === 0 ? m("q", aT, mid(aT, bT, .5), t, pal, {w:wd}) : ph === 1 ? m("q", aT, bT, t, pal, {w:wd}) : gone(m("q", aT, bT, t, pal, {w:wd}));
      if (w === "endian"){
        out.push(send("05 00 00 00", "accent", 64));
        if (ph === 0) out.push(pill("pa" + n, aT, "số 5", "dark"));
        if (ph === 2) out.push(pill("pb" + n, bT, "đọc ra 83 886 080", "red"));
      } else if (w === "ptr"){
        out.push(send("0x7f3a", "accent", 44));
        if (ph === 0) out.push(pill("pa" + n, aT, "gửi &mảng", "dark"));
        if (ph === 2) out.push(pill("pb" + n, bT, "0x7f3a ở đây là rác", "red"));
      } else if (w === "idl"){
        out.push(send("00 00 00 05", "accent", 64));
        if (ph === 0) out.push(pill("pa" + n, aT, "đổi sang big endian", "dark"));
        if (ph === 2) out.push(pill("pb" + n, bT, "đọc đúng 5 ✓", "green"));
      } else if (w === "copy1"){
        out.push(send("3,1,2", "accent", 40));
        if (ph === 0) out.push(pill("pa" + n, aT, "chép mảng", "dark"));
        if (ph === 2) out.push(pill("pb" + n, bT, "sắp xếp bản sao", "amber"));
      } else if (w === "copy2"){
        if (ph === 0) out.push(m("r", bT, mid(bT, aT, .5), "1,2,3", "green", {w:40}));
        if (ph === 1) out.push(m("r", bT, aT, "1,2,3", "green", {w:40}));
        if (ph === 2) out.push(gone(m("r", bT, aT, "1,2,3", "green", {w:40})), pill("pa" + n, aT, "ghi đè mảng gốc ✓", "green"));
      } else if (w === "key"){
        out.push(send("#42", "accent", 28));
        if (ph === 0) out.push(pill("pa" + n, aT, "gửi khoá", "dark"));
        if (ph === 2) out.push(pill("pb" + n, bT, "tự tra #42 ✓", "green"));
      }
      return out;
    },
  });
}

/* =====================================================================
   2.3 Ngữ nghĩa RPC khi có lỗi
   ===================================================================== */
function sceneSem(){
  const L = done => [["Máy khách", ""], ["Máy chủ", `đã làm: ${done} lần`]];
  const rq = (kind = "") => [0, 1, 1, 3.2, "?", kind ? "red" : "accent", kind, 0];
  const tout = {vl:[[8, "", "red", 2]], ev0:[0, 8, "hết giờ: làm chưa?", "red", 2]};
  const CASES = [
    {t:"1/5 · Bình thường", done:1, b:{msg:[rq(), [1, 4.2, 0, 6.4, "✓", "green", "", 2]], ev:[[1, 3.6, "thực hiện", "amber", 1], [0, 6.4, "kết quả ✓", "green", 2]]},
     cap:`Yêu cầu tới, máy chủ thực hiện <b>một lần</b>, phản hồi về. Khách biết chắc.`},
    {t:"2/5 · Mất yêu cầu", done:0, b:{msg:[rq("lost")], ev:[tout.ev0]},
     cap:`Yêu cầu rơi giữa đường. Máy chủ <b>chưa làm</b>. Khách chỉ thấy hết giờ; gửi lại là an toàn.`},
    {t:"3/5 · Sập trước khi làm", done:0, b:{msg:[rq()], ev:[[1, 3.6, "sập", "red", 1], tout.ev0], span:[[1, 3.6, 10, "", "muted", 1]]},
     cap:`Máy chủ nhận tin rồi sập <b>trước khi làm</b>. Chưa làm gì. Khách vẫn chỉ thấy hết giờ.`},
    {t:"4/5 · Sập sau khi làm", done:1, b:{msg:[rq()], ev:[[1, 3.6, "thực hiện", "amber", 1], [1, 5, "sập", "red", 2, false], tout.ev0], span:[[1, 5, 10, "", "muted", 2]]},
     cap:`Máy chủ <b>đã làm</b> rồi sập trước khi trả lời. Khách thấy y hệt ca 3, nhưng gửi lại lần này sẽ làm <b>hai lần</b>.`},
    {t:"5/5 · Mất phản hồi", done:1, b:{msg:[rq(), [1, 4.2, 0, 6.4, "✓", "red", "lost", 2]], ev:[[1, 3.6, "thực hiện", "amber", 1], tout.ev0]},
     cap:`Đã làm, phản hồi rơi mất. Khách không phân biệt được với ca 2. Vì vậy RPC chỉ hứa được <b>ít nhất một lần</b> hoặc <b>nhiều nhất một lần</b>.`},
  ];
  return seq3({
    lanes: L(0), T:10, X0:130, gap:110, Y0:96, tick:2900, seg:700,
    idleTitle:"Năm chuyện có thể xảy ra",
    idle:"Khách gọi một RPC. Theo dõi hai con số: máy chủ <b>đã làm</b> mấy lần, và khách <b>thấy</b> gì.",
    acts: CASES.map(c => ({t:c.t, lanes:L(c.done), beats:[{...c.b, vl: c.b.ev.includes(tout.ev0) ? tout.vl : undefined, cap:c.cap}]})),
  });
}
function sceneSemFail(){
  const NH = sub => [["Ví", ""], ["Ngân hàng", sub]];
  const first = (req, did, cap) => ({msg:[[0, .8, 1, 2.6, req, "accent", "", 0], [1, 3, 0, 4.8, "✓", "red", "lost", 1]], ev:[[1, 2.6, did, "amber", 1], [0, 4.8, "hết giờ", "red", 2]], cap});
  const again = (req, srv, tone, end, cap) => ({msg:[[0, 5.4, 1, 7, req, "accent", "", 0], [1, 7.4, 0, 9, "✓", "green", "", 2]], ev:[[0, 5.4, "gửi lại", "amber", 0, false], [1, 7, srv, tone, 1]], tg:[[0, 9, end, tone === "red" ? "red" : "green", 2]], cap});
  return seq3({
    lanes: NH("số dư 500"), T:10, X0:130, gap:110, Y0:96, tick: 3000,
    idleTitle:"Trừ tiền qua RPC",
    idle:"Ví gọi ngân hàng: <b>trừ 100</b>. Phản hồi bị mất. Ví gửi lại thì chuyện gì xảy ra?",
    acts:[
      {fail:true, t:"Lỗi · trừ tiền hai lần", beats:[
        first("−100", "500 → 400", `Ngân hàng trừ 100 (500 → 400), nhưng phản hồi rơi mất. Ví chỉ thấy hết giờ.`),
        again("−100", "400 → 300", "red", "bị trừ 2 lần!", `Ví <b>gửi lại</b> (at-least-once). Ngân hàng không biết đây là tin cũ nên trừ thêm lần nữa: <b>400 → 300</b>.`)]},
      {fix:true, t:"Cách 1 · khoá chống trùng", lanes: NH("lưu mã đã làm"), beats:[
        first("#42", "500 → 400 · ghi #42", `Mỗi yêu cầu mang một <b>mã duy nhất</b> (#42, gồm mã khách và số thứ tự). Ngân hàng ghi lại mã đã làm cùng kết quả.`),
        again("#42", "#42 đã làm: trả kq cũ", "green", "trừ đúng 1 lần ✓", `Gửi lại #42: ngân hàng thấy đã làm, <b>trả lại kết quả cũ</b>, không trừ nữa. Cái giá: phải lưu bảng mã, và bảng đó phải bền nếu máy chủ khởi động lại.`)]},
      {fix:true, t:"Cách 2 · thao tác idempotent", lanes: NH("số dư 500, phiên bản 7"), beats:[
        first("=400", "đặt 400, v8", `Đổi lệnh thành <b>"đặt số dư = 400 nếu phiên bản là 7"</b>. Làm một lần hay nhiều lần cho cùng kết quả.`),
        again("=400", "đã là 400: không đổi", "green", "trừ đúng 1 lần ✓", `Gửi lại: số dư đã là 400 ở phiên bản 8, điều kiện không khớp nên không đổi gì. Cái giá: không phải thao tác nào cũng viết lại được như vậy.`)]},
      {fix:true, t:"Cách 3 · hỏi trước khi gửi lại", lanes: NH("lưu mã đã làm"), beats:[
        first("#42", "500 → 400 · ghi #42", `Phản hồi mất. Thay vì gửi lại ngay…`),
        {msg:[[0, 5.4, 1, 7, "#42?", "accent", "", 0], [1, 7.4, 0, 9, "xong", "green", "", 1]], tg:[[0, 9, "không gửi lại ✓", "green", 2]],
         cap:`…ví hỏi <b>"#42 xong chưa?"</b>. Ngân hàng trả lời đã xong, ví không gửi lại. Cách này vẫn cần mã yêu cầu để tra.`}]},
    ]});
}

/* =====================================================================
   2.4 Mã hoá: cùng một bản ghi, sáu định dạng (số byte theo DDIA ch.4)
   ===================================================================== */
function sceneEnc(){
  const FMT = [
    ["JSON", 81, `<b>JSON</b>: dạng chữ, dễ đọc, có sẵn ở mọi ngôn ngữ. Nhưng tên trường lặp lại trong mỗi bản ghi, và không phân biệt số nguyên với số thực.`],
    ["MsgPack", 66, `<b>MessagePack</b>: JSON dạng nhị phân. Vẫn phải ghi tên trường nên chỉ gọn hơn một chút (66 so với 81 byte).`],
    ["Thrift BP", 59, `<b>Thrift BinaryProtocol</b>: cần lược đồ. Không ghi tên trường mà ghi <b>thẻ trường</b> (số 1, 2, 3) do lược đồ đặt.`],
    ["Thrift CP", 34, `<b>Thrift CompactProtocol</b>: gộp thẻ và kiểu vào một byte, số nguyên ghi độ dài thay đổi. Còn 34 byte.`],
    ["Protobuf", 33, `<b>Protocol Buffers</b>: cùng ý tưởng thẻ trường, 33 byte. gRPC (mục 2.5) dùng định dạng này.`],
    ["Avro", 32, `<b>Avro</b>: không có cả thẻ trường. Phải có đúng lược đồ của người ghi mới đọc được, nên gọn nhất: 32 byte.`],
  ];
  return chart3({
    x:[0, 7], y:[0, 90], X1:780, xl:"định dạng →", yl:"↑ số byte", xt: FMT.map(([nm], i) => [i + 1, nm]), yt:[[0, "0"], [40, "40"], [80, "80"]],
    phases:2, tick:2600,
    idleTitle:"Cùng một bản ghi, sáu cách mã hoá", idleSub:"cột cao theo số byte",
    idle:`Bản ghi <b>{userName: "Martin", favoriteNumber: 1337, interests: [...]}</b> được mã hoá theo sáu cách. Càng có lược đồ, càng gọn.`,
    acts:[{t:"Cùng một bản ghi, sáu cách mã hoá", sub:"cột cao theo số byte", beats: FMT.map(([nm, b, cap], i) => {
      const bar = {}; bar["b" + i] = [i + 1, b, "accent", `${b} byte`, 30]; if (i) bar["b" + (i - 1)] = [i, FMT[i - 1][1], "base", `${FMT[i - 1][1]} byte`, 30];
      return {bar, cap}; })}],
  });
}
function sceneEncFail(){
  return seq3({
    lanes:[["Mã mới", "biết trường ảnh"], ["DB", "bản ghi"], ["Mã cũ", "chưa biết ảnh"]], T:10, X0:130, gap:80, tick: 3000,
    idleTitle:"Hai phiên bản mã chạy cùng lúc",
    idle:"Khi nâng cấp dần, <b>mã mới</b> (biết trường ảnh) và <b>mã cũ</b> (chưa biết) cùng đọc ghi một cơ sở dữ liệu.",
    acts:[
      {fail:true, t:"Lỗi 1 · mã cũ làm mất trường mới", beats:[
        {msg:[[0, 1, 1, 2.4, "3 trg", "accent", "", 0]], ev:[[1, 2.4, "{tên, tuổi, ảnh}", "accent", 1]], cap:`Mã mới ghi bản ghi có trường mới <b>ảnh</b>.`},
        {msg:[[1, 3.6, 2, 5, "3 trg", "accent", "", 0]], ev:[[2, 5, "bỏ qua ảnh", "amber", 1]], cap:`Mã cũ đọc bản ghi. Nó không biết trường ảnh nên giải mã thành đối tượng <b>không có ảnh</b>.`},
        {msg:[[2, 6.2, 1, 7.6, "2 trg", "red", "", 0]], ev:[[1, 7.6, "{tên, tuổi}", "red", 1]], tg:[[1, 8.6, "mất ảnh!", "red", 2]], cap:`Mã cũ sửa tuổi rồi ghi lại cả đối tượng: <b>trường ảnh biến mất</b>. Không ai báo lỗi.`}]},
      {fail:true, t:"Lỗi 2 · thêm trường bắt buộc", beats:[
        {ev:[[1, 1.5, "{tên, tuổi}", "accent", 0]], msg:[[1, 2, 0, 4, "2 trg", "accent", "", 1]], tg:[[0, 4.4, "thiếu ảnh: lỗi giải mã", "red", 2]],
         cap:`Trường mới bị đặt là <b>required</b>. Mã cũ vẫn ghi bản ghi không có nó; mã mới đọc vào thì <b>lỗi giải mã</b>. Đây là phá tương thích lùi.`}]},
      {fix:true, t:"Cách 1 · giữ trường lạ khi ghi lại", beats:[
        {ev:[[1, 1.5, "{tên, tuổi, ảnh}", "accent", 0]], msg:[[1, 2, 2, 3.6, "3 trg", "accent", "", 0]], tg:[[2, 3.6, "giữ byte lạ ✓", "green", 2]], cap:`Mã cũ giải mã nhưng <b>giữ nguyên các byte của trường lạ</b> (thẻ nó không biết).`},
        {msg:[[2, 5, 1, 6.6, "3 trg", "green", "", 0]], ev:[[1, 6.6, "{tên, tuổi, ảnh}", "green", 1]], tg:[[1, 7.6, "ảnh còn nguyên ✓", "green", 2]], cap:`Khi ghi lại, nó ghi kèm các byte đó. Trường ảnh còn nguyên. Protobuf mặc định làm vậy; mã của bạn cũng phải không vứt chúng đi.`}]},
      {fix:true, t:"Cách 2 · trường mới tuỳ chọn, có mặc định", beats:[
        {ev:[[1, 1.5, "{tên, tuổi}", "accent", 0]], msg:[[1, 2, 0, 4, "2 trg", "accent", "", 1]], tg:[[0, 4.4, "ảnh = rỗng (mặc định) ✓", "green", 2]],
         cap:`Trường thêm sau là <b>optional</b> và có giá trị mặc định. Mã mới đọc bản ghi cũ thì điền mặc định. Không bao giờ dùng lại số thẻ đã xoá.`}]},
      {fix:true, t:"Cách 3 · Avro: lược đồ ghi và lược đồ đọc", beats:[
        {ev:[[1, 1.5, "{tên, tuổi} · lược đồ v1", "accent", 0]], msg:[[1, 2, 0, 4, "2 trg", "accent", "", 1]], tg:[[0, 4.4, "khớp v1 với v2 theo tên ✓", "green", 2]],
         cap:`Avro gửi kèm (hoặc tra theo mã) <b>lược đồ của người ghi</b>. Người đọc đối chiếu nó với lược đồ của mình theo <b>tên trường</b>: thiếu thì điền mặc định, thừa thì bỏ qua.`}]},
    ]});
}

/* =====================================================================
   2.5 gRPC: bốn kiểu lời gọi
   ===================================================================== */
function sceneGRPC(){
  const rq = (t1, t2, p) => [0, t1, 1, t2, "rq", "accent", "", p], rs = (t1, t2, p) => [1, t1, 0, t2, "rs", "green", "", p];
  return seq3({
    lanes:[["Khách gRPC", "stub sinh từ .proto"], ["Server gRPC", "dịch vụ Log"]], T:10, X0:150, gap:110, Y0:96,
    idleTitle:"Bốn kiểu lời gọi gRPC",
    idle:"gRPC định nghĩa dịch vụ trong file <b>.proto</b>, sinh stub cho khách và khung cho server. Khác RPC cổ điển ở chỗ có <b>luồng</b> (stream) hai chiều.",
    acts:[
      {t:"Unary", beats:[{msg:[rq(1, 3, 0), rs(3.6, 5.6, 1)], tg:[[0, 6.4, "1 hỏi, 1 đáp", "green", 2]],
        cap:`<b>Unary</b>: một yêu cầu, một phản hồi, như RPC thường. Ví dụ <code>Produce</code> ghi một bản ghi vào log.`}]},
      {t:"Luồng từ server", beats:[{msg:[rq(1, 3, 0), rs(3.4, 5, 1), rs(5, 6.6, 2), rs(6.6, 8.2, 2)], tg:[[1, 7.4, "đẩy tiếp…", "dark", 2]],
        cap:`<b>Luồng từ server</b>: khách hỏi một lần, server đẩy về nhiều tin. <code>ConsumeStream</code> trả các bản ghi mới dần dần.`}]},
      {t:"Luồng từ khách", beats:[{msg:[rq(1, 2.6, 0), rq(2.6, 4.2, 1), rq(4.2, 5.8, 1), rs(6.6, 8.4, 2)], tg:[[1, 6.2, "chờ hết luồng", "dark", 1]],
        cap:`<b>Luồng từ khách</b>: khách gửi nhiều tin, server trả một phản hồi cuối, ví dụ tải lên theo khúc.`}]},
      {t:"Luồng hai chiều", beats:[{msg:[rq(1, 2.6, 0), rs(2, 3.6, 1), rq(3, 4.6, 1), rs(4.4, 6, 2), rq(5.2, 6.8, 2)], tg:[[0, 7.6, "gửi và nhận song song", "dark", 2]],
        cap:`<b>Hai chiều</b>: hai luồng độc lập trên một kết nối. <code>ProduceStream</code> gửi liên tục và nhận offset trả về cho từng bản ghi.`}]},
    ]});
}
function sceneGRPCFail(){
  const call = (a, b, p) => [[0, 1, 1, 2.2, a, "accent", "", p], [1, 2.6, 2, 3.8, b, "accent", "", p + 1]];
  return seq3({
    lanes:[["Web", ""], ["Đơn", "dịch vụ"], ["Kho", "dịch vụ"]], T:10, X0:130, gap:80, tick: 3000,
    idleTitle:"Chuỗi ba dịch vụ",
    idle:"Web gọi dịch vụ Đơn, Đơn gọi Kho. Kho bị treo (khoá chết, ổ đĩa chậm). Điều gì xảy ra ngược lên trên?",
    acts:[
      {fail:true, t:"Lỗi · gọi không có hạn chót", beats:[
        {msg: call("?", "?", 0), span:[[2, 3.8, 10, "treo", "amber", 1], [0, 1, 10, "đang chờ: 1", "amber", 2]],
         cap:`Lời gọi gRPC <b>không đặt deadline</b>. Kho treo nên Đơn chờ, Web cũng chờ.`},
        {ev:[[0, 8, "đang chờ: 40", "red", 0]], tg:[[0, 5, "Web cũng treo", "red", 1], [2, 7, "vẫn treo", "amber", 1]],
         cap:`Người dùng bấm lại, yêu cầu mới tiếp tục chờ. Web giữ hàng chục lời gọi treo, hết luồng và bộ nhớ, rồi <b>chính Web ngừng phản hồi</b>.`}]},
      {fix:true, t:"Cách 1 · hạn cho mỗi lời gọi", beats:[
        {tg:[[0, 1, "hạn 2 giây", "dark", 0]], msg: call("?", "?", 1), span:[[2, 3.8, 10, "treo", "amber", 2]],
         cap:`Web đặt <b>deadline 2 giây</b> cho lời gọi (context.WithTimeout trong Go).`},
        {vl:[[6, "hết 2 giây", "green", 0]], ev:[[0, 6, "DEADLINE_EXCEEDED", "green", 0]], tg:[[1, 7.6, "trả lỗi nhanh ✓", "green", 2]],
         cap:`Hết 2 giây, lời gọi trả lỗi <b>DEADLINE_EXCEEDED</b>. Web giải phóng tài nguyên và trả lỗi nhanh cho người dùng.`}]},
      {fix:true, t:"Cách 2 · chuyền hạn xuống", beats:[
        {msg: call("2s", "1,2s", 0), span:[[2, 3.8, 6, "treo", "amber", 1]], tg:[[2, 4.6, "còn 1,2 giây", "amber", 2]],
         cap:`gRPC <b>gửi deadline theo lời gọi</b>: Đơn nhận hạn còn lại và chuyển tiếp cho Kho phần còn lại (1,2 giây).`},
        {vl:[[6, "hết hạn", "green", 0]], ev:[[2, 6, "dừng việc ✓", "green", 0], [1, 6, "dừng theo ✓", "green", 1]],
         cap:`Khi hạn hết, cả Kho và Đơn cùng <b>dừng việc</b> thay vì làm tiếp cho một người đã bỏ đi.`}]},
      {fix:true, t:"Cách 3 · hạn mặc định", beats:[
        {tg:[[0, 1, "mặc định 2 giây", "dark", 0]], msg:[[0, 1, 1, 2.4, "2s", "accent", "", 1]], ev:[[1, 2.4, "mọi lời gọi có hạn ✓", "green", 2]],
         cap:`Một <b>interceptor</b> phía khách gắn deadline mặc định cho mọi lời gọi chưa có. Không ai quên được nữa.`}]},
    ]});
}

/* =====================================================================
   2.6 Đóng khung tin trên TCP
   ===================================================================== */
const TXT = ["xin", "chào", "bạn"];
function frameDraw(f, ph){
  const w = f ? f.b.w : "", n = f ? f.n : 0;
  const A = node("A", 0, 0, "Gửi"), B = node("B", 250, 0, "Nhận", {pal: f && f.a.fail && ph === 2 ? "rose" : "cream"});
  const aT = crown(A), bT = crown(B);
  const out = [LINK, A, B, label("tA", 81, 81, ["Bên gửi", "ghi 3 tin"]), label("tB", 331, 81, ["Bên nhận", f && f.b.how ? f.b.how : "đọc từ socket"])];
  if (!f) return out;
  const PAL3 = ["accent", "green", "amber"];
  const unit = (i, t, lab) => msg("u" + i + "_" + n, aT, mid(aT, bT, t), lab, PAL3[i], {w: lab.length > 3 ? 40 : 30});
  if (w === "send"){
    const pos = [[.3], [.6, .3], [.9, .6, .3]][ph];
    pos.forEach((t, i) => out.push(unit(i, t, f.b.lab ? f.b.lab[i] : TXT[i])));
  } else {
    TXT.forEach((t, i) => out.push(gone(unit(i, 1, f.b.lab ? f.b.lab[i] : t))));
    const R = f.b.reads, r = R[Math.min(ph, R.length - 1)];
    out.push(pill("pr" + n + "_" + Math.min(ph, R.length - 1), bT, r[0], r[1]));
  }
  return out;
}
function sceneFrame(){
  return story({
    at: TITLE_AT, idleTitle:"TCP là một luồng byte",
    idle:"Bên gửi ghi ba tin riêng: <b>xin</b>, <b>chào</b>, <b>bạn</b>. TCP chỉ hứa giao đủ byte, đúng thứ tự. Nó <b>không giữ ranh giới</b> giữa các tin.",
    acts:[
      {t:"Ghi ba tin", beats:[{w:"send", cap:`Ba lần <code>write()</code> tạo ra một dòng byte liên tục: x-i-n-c-h-à-o-b-ạ-n.`}]},
      {t:"Đọc theo khúc tuỳ ý", beats:[{w:"read", reads:[["read() → \"xinch\"", "dark"], ["read() → \"àob\"", "dark"], ["read() → \"ạn\"", "dark"]],
        cap:`Mỗi <code>read()</code> trả về bao nhiêu byte là tuỳ bộ đệm và mạng lúc đó, không theo các lần ghi. Ranh giới tin phải do <b>giao thức của ứng dụng</b> tự đánh dấu.`}]},
    ],
    draw: frameDraw,
  });
}
function sceneFrameFail(){
  return story({
    at: TITLE_AT, idleTitle:"Bên nhận tách tin sai", tick: 3000,
    idle:"Chương trình chạy ổn trên máy mình (gói nhỏ, mạng nhanh) nhưng hỏng ngẫu nhiên khi chạy thật. Lỗi quen thuộc: không đóng khung tin.",
    acts:[
      {fail:true, t:"Lỗi · mỗi read() một tin", beats:[
        {w:"send", cap:`Bên gửi ghi ba tin.`},
        {w:"read", reads:[["read() → \"xinch\"", "dark"], ["tin 1 = \"xinch\"?!", "red"], ["tin 2 = \"àobạn\"?!", "red"]], cap:`Bên nhận coi mỗi lần đọc là một tin: <b>dính</b> hai tin vào nhau, rồi <b>cắt đôi</b> một tin. Khi chạy cục bộ, mỗi read() thường trùng một write() nên lỗi bị che.`}]},
      {fix:true, t:"Cách 1 · tiền tố độ dài", beats:[
        {w:"send", lab:["3|xin", "4|chào", "3|bạn"], how:"đọc độ dài trước", cap:`Mỗi tin đi kèm <b>độ dài</b> ở đầu. Store trong sách Go dùng đúng cách này: 8 byte độ dài (lenWidth = 8), thứ tự big endian.`},
        {w:"read", lab:["3|xin", "4|chào", "3|bạn"], how:"đọc độ dài trước", reads:[["đọc độ dài: 3", "dark"], ["đọc đủ 3 byte: \"xin\" ✓", "green"], ["độ dài 4: \"chào\" ✓", "green"]], cap:`Bên nhận đọc độ dài, rồi đọc <b>đúng chừng ấy byte</b>. Không cần quét nội dung, dữ liệu nhị phân nào cũng được.`}]},
      {fix:true, t:"Cách 2 · ký tự phân cách", beats:[
        {w:"read", lab:["xin⏎", "chào⏎", "bạn⏎"], how:"tách theo xuống dòng", reads:[["gặp ⏎: \"xin\" ✓", "green"], ["gặp ⏎: \"chào\" ✓", "green"], ["gặp ⏎: \"bạn\" ✓", "green"]], cap:`Kết thúc mỗi tin bằng một ký tự riêng (xuống dòng), như HTTP/1 và nhiều giao thức chữ. Cái giá: nội dung có ký tự đó thì phải <b>escape</b>.`}]},
      {fix:true, t:"Cách 3 · đọc cho đủ", beats:[
        {w:"read", lab:["3|xin", "4|chào", "3|bạn"], how:"io.ReadFull", reads:[["read trả 2/3 byte", "amber"], ["đọc tiếp 1 byte", "amber"], ["đủ 3 byte: \"xin\" ✓", "green"]], cap:`Ngay cả khi biết độ dài, một lần read() có thể trả <b>thiếu</b>. Phải đọc lặp tới khi đủ (io.ReadFull trong Go), hoặc dùng ReadAt trên file như store của sách.`}]},
    ],
    draw: frameDraw,
  });
}

/* =====================================================================
   2.7 Hàng đợi tin nhắn
   ===================================================================== */
const MQ = {P:[0, 0], Q:[140, 0], C1:[280, -70], C2:[280, 70]};
function mqBase(f, ph, o = {}){
  const P = node("P", ...MQ.P, "Gửi"), Q = node("Q", ...MQ.Q, o.qText ?? "Q", {pal:"dark"});
  const C1 = node("C1", ...MQ.C1, o.d1 ? "N1 ✕" : "N1", {pal: o.d1 ? "dark" : o.p1 || "cream"});
  const C2 = node("C2", ...MQ.C2, o.d2 ? "N2 ✕" : "N2", {pal: o.d2 ? "dark" : o.p2 || "cream"});
  return {P, Q, C1, C2, T:{P:crown(P), Q:crown(Q), C1:crown(C1), C2:crown(C2)},
    out:[P, Q, C1, C2, label("tP", 81, 81, ["Bên gửi"]), label("tQ", 171, 100, ["Hàng đợi", o.qSub || ""].filter(Boolean)),
      label("t1", 361, 11, ["Nhận 1", o.s1 || ""].filter(Boolean)), label("t2", 361, 151, ["Nhận 2", o.s2 || ""].filter(Boolean))]};
}
function sceneMQ(){
  return story({
    at: W(150, -95), idleTitle:"Bên gửi, hàng đợi, hai bên nhận",
    idle:"Hàng đợi tách <b>bên gửi</b> khỏi <b>bên nhận</b>: không cần biết nhau, không cần chạy cùng lúc.",
    acts:[
      {t:"Điểm–điểm · người nhận cạnh tranh", beats:[
        {w:"p2p1", cap:`Tin 1 vào hàng đợi rồi tới <b>một</b> bên nhận.`},
        {w:"p2p2", cap:`Tin 2 tới bên nhận kia. Nhiều bên nhận chia nhau việc: thêm người nhận là thêm sức xử lý.`}]},
      {t:"Bên nhận tắt · tin vẫn còn", beats:[
        {w:"off", cap:`Cả hai bên nhận đang tắt. Tin vẫn vào hàng đợi và <b>nằm đó</b> (hàng đợi bền).`},
        {w:"on", cap:`Bên nhận 1 bật lại và lấy dần tin đã chờ. Bên gửi không hề phải biết chuyện này.`}]},
      {t:"Publish/subscribe", beats:[{w:"pub", cap:`Với <b>kênh publish/subscribe</b>, mỗi tin được <b>sao cho mọi bên đăng ký</b>. Dùng để phát sự kiện "đơn đã tạo" cho nhiều dịch vụ.`}]},
    ],
    draw(f, ph){
      const w = f ? f.b.w : "", n = f ? f.n : 0;
      const off = w === "off" || (w === "on" && false);
      const cnt = w === "off" ? (ph === 0 ? 0 : ph === 1 ? 1 : 2) : w === "on" ? (ph === 0 ? 2 : 1) : 0;
      const L = mqBase(f, ph, {d1: w === "off", d2: w === "off" || w === "on", qText: cnt ? `${cnt} tin` : "Q", qSub: w === "pub" ? "kênh pub/sub" : "kênh điểm–điểm",
        s1: w === "on" ? "vừa bật lại" : "", s2: ""});
      const {T, out} = L;
      if (!f) return out;
      const m = (id, a, b, t, pal) => msg(id + n, a, b, t, pal);
      if (w === "p2p1" || w === "p2p2"){
        const t = w === "p2p1" ? "1" : "2", dst = w === "p2p1" ? T.C1 : T.C2;
        if (ph === 0) out.push(m("a", T.P, T.Q, t));
        if (ph >= 1) out.push(m("a", T.Q, dst, t));
        if (ph === 2) out.push(pill("p" + n, dst, `xử lý tin ${t}`, "green", 30));
      } else if (w === "off"){
        if (ph === 0) out.push(m("a", T.P, T.Q, "3"));
        if (ph === 1) out.push(gone(m("a", T.P, T.Q, "3")), m("b", T.P, T.Q, "4"));
        if (ph === 2) out.push(gone(m("b", T.P, T.Q, "4")), pill("p" + n, T.Q, "tin nằm chờ", "amber", 30));
      } else if (w === "on"){
        if (ph >= 1) out.push(m("a", T.Q, T.C1, "3"));
        if (ph === 2) out.push(pill("p" + n, T.C1, "lấy tin cũ ✓", "green", 30));
      } else if (w === "pub"){
        if (ph === 0) out.push(m("a", T.P, T.Q, "5"));
        if (ph >= 1) out.push(m("a", T.Q, T.C1, "5"), m("b", T.Q, T.C2, "5"));
        if (ph === 2) out.push(pill("p" + n, T.Q, "mỗi bên một bản", "dark", 30));
      }
      return out;
    },
  });
}
function sceneMQFail(){
  const Q = sub => [["Hàng đợi", sub], ["Nhận 1", ""], ["Nhận 2", ""]];
  const give = (lane, t1, t2, txt, p = 0) => [0, t1, lane, t2, txt, "accent", "", p];
  const crash = (did, cap, extra = {}) => ({msg:[give(1, 1, 2.6, "7")], ev:[[1, 2.6, did, "amber", 1], [1, 5, "sập, chưa ack", "red", 2, false]], span:[[1, 5, 10, "", "muted", 2]], ...extra, cap});
  const redo = (txt, tone, cap) => ({msg:[give(2, 6, 7.4, "7"), [2, 8, 0, 9.4, "ack", "green", "", 2]], ev:[[2, 7.4, txt, tone, 1]], cap});
  return seq3({
    lanes: Q("broker"), T:10, X0:130, gap:80, tick: 3000,
    idleTitle:"Ba lỗi kinh điển của hàng đợi",
    idle:"Hàng đợi giúp hai bên không cần chạy cùng lúc, nhưng nó không tự đảm bảo tin <b>không mất</b>, <b>không trùng</b> và <b>đúng thứ tự</b>.",
    acts:[
      {fail:true, t:"Lỗi 1 · xác nhận sớm rồi sập", beats:[
        crash("đang xử lý", `Broker xoá tin ngay khi <b>giao</b> cho N1 (tự xác nhận). N1 sập giữa lúc xử lý.`, {tg:[[0, 3, "đã xoá tin 7", "amber", 1]]}),
        {tg:[[0, 6.5, "tin 7 mất", "red", 1]], cap:`Tin 7 <b>mất hẳn</b>: broker đã xoá, N1 chưa làm xong.`}]},
      {fix:true, t:"Cách 1 · xác nhận sau khi xử lý", lanes: Q("giữ tin tới khi có ack"), beats:[
        crash("đang xử lý", `Broker giữ tin tới khi nhận <b>ack</b>. N1 sập trước khi ack…`, {span:[[0, 1, 9.4, "chờ ack", "amber", 0], [1, 5, 10, "", "muted", 2]]}),
        redo("xử lý tin 7", "amber", `…nên broker <b>giao lại</b> tin 7 cho N2. Không mất tin. Đổi lại: một tin có thể tới hai lần.`)]},
      {fail:true, t:"Lỗi 2 · giao lại sinh trùng", lanes: Q("giữ tin tới khi có ack"), beats:[
        crash("đã trừ kho", `N1 đã trừ kho cho tin 7, nhưng sập trước khi ack.`),
        redo("trừ kho lần 2!", "red", `Broker giao lại cho N2, N2 <b>trừ kho lần nữa</b>. Giao ít nhất một lần thì phải chịu trùng.`)]},
      {fix:true, t:"Cách 2 · bên nhận idempotent", lanes:[["Hàng đợi", "giữ tin tới khi có ack"], ["Nhận 1", "bảng đã xử lý"], ["Nhận 2", "bảng đã xử lý"]], beats:[
        crash("trừ kho + ghi 7", `N1 xử lý tin 7 và ghi mã tin vào bảng <b>"đã xử lý"</b> trong cùng giao dịch với việc trừ kho.`),
        redo("7 đã xử lý: bỏ qua ✓", "green", `Tin 7 tới lần hai: N2 tra bảng thấy đã có, <b>bỏ qua</b>. Microservices Patterns gọi đây là theo dõi tin để loại trùng.`)]},
      {fail:true, t:"Lỗi 3 · hai người nhận làm lệch thứ tự", lanes:[["Hàng đợi", "broker"], ["Nhận 1", "đang chậm"], ["Nhận 2", "rảnh"]], beats:[
        {msg:[give(1, 1, 2.6, "tạo", 0), give(2, 2, 3.4, "huỷ", 1)], span:[[1, 2.6, 8, "chậm", "amber", 1]], ev:[[2, 3.4, "huỷ đơn chưa có!", "red", 2], [1, 8, "tạo đơn #9", "accent", 2]],
         cap:`"Tạo đơn #9" tới N1 (đang chậm), "huỷ đơn #9" tới N2 (rảnh). N2 xử lý <b>huỷ trước khi đơn tồn tại</b>.`}]},
      {fix:true, t:"Cách 3 · chia theo khoá", lanes:[["Hàng đợi", "chia theo mã đơn"], ["Nhận 1", "phân đoạn của #9"], ["Nhận 2", ""]], beats:[
        {msg:[give(1, 1, 2.6, "tạo", 0), give(1, 3.4, 5, "huỷ", 1)], ev:[[1, 2.6, "tạo", "accent", 1], [1, 5, "huỷ", "accent", 2]], tg:[[1, 7, "#9 luôn vào N1 ✓", "green", 2]],
         cap:`Chia kênh theo <b>khoá</b> (mã đơn): mọi tin của đơn #9 vào cùng một phân đoạn và tới cùng một người nhận, nên giữ thứ tự. Kafka làm vậy bằng partition.`}]},
    ]});
}

/* =====================================================================
   2.8 Timeout, retry, backoff, circuit breaker
   ===================================================================== */
function sceneTimeout(){
  const lg = v => Math.log10(v);
  const MODES = [
    {t:"Hạn ngắn: Δ = 50 ms", d:50, lat:[30, 80, 40, 120], dead:false},
    {t:"Hạn dài: Δ = 5 giây", d:5000, lat:[30, 80, 0], dead:true},
    {t:"Hạn theo đo đạc: Δ = 200 ms", d:200, lat:[30, 120, 0], dead:true},
  ];
  const dTxt = d => d >= 1000 ? d/1000 + " giây" : d + " ms";
  return chart3({
    x:[0, 5], y:[1, 4], X1:640, xl:"lần gửi →", yl:"↑ độ trễ (ms, thang log)",
    xt:[[1, "lần 1"], [2, "lần 2"], [3, "lần 3"], [4, "lần 4"]], yt:[[1, "10"], [2, "100"], [3, "1000"], [lg(5000), "5000"]],
    phases:3, seg:700, tick:2800,
    idleTitle:"Chọn timeout bao nhiêu?",
    idle:"A gửi yêu cầu cho B và chờ trong <b>Δ</b>. Δ ngắn thì nghi oan, Δ dài thì phát hiện chậm. Không có giá trị \"đúng\" cho mọi lúc.",
    acts: MODES.map(md => ({t:md.t, hl0:{d:[lg(md.d), "Δ = " + dTxt(md.d), "red"]}, beats: md.lat.map((l, i) => {
      const late = l > md.d, bar = {};
      bar["b" + i] = l === 0 ? [i + 1, lg(md.d), md.d > 1000 ? "red" : "green", md.d > 1000 ? "chết: 5 giây mới biết" : "chết: biết sau 200 ms", 30]
                             : [i + 1, lg(l), late ? "red" : "green", late ? `${l} ms: nghi oan` : `${l} ms ✓`, 30];
      return {bar, sub: l === 0 ? "B đã chết thật" : `lần ${i + 1}: trễ ${l} ms`,
        cap: l === 0 ? (md.d > 1000 ? `B chết thật. Với Δ = 5 giây, A phải chờ <b>5 giây</b> mới biết, mọi yêu cầu trong lúc đó đều treo.` : `B chết thật. Với Δ đặt theo phân phối đo được (p99 khoảng 130 ms cộng biên), A biết sau <b>200 ms</b>.`)
          : l > md.d ? `Trễ ${l} ms vượt Δ = ${md.d} ms: A tưởng B chết trong khi B chỉ chậm. Nghi oan dẫn tới gửi lại và chuyển việc không cần thiết.`
          : md.d > 1000 ? `Trễ ${l} ms, thoải mái dưới Δ. Hạn dài không bao giờ nghi oan…` : md.d === 200 ? `Δ chọn từ độ trễ <b>đo được</b>: phần lớn dưới 130 ms nên Δ = 200 ms hiếm khi nghi oan. Hệ thống có thể tự đo và chỉnh liên tục.` : `Trễ ${l} ms, kịp Δ.`}; })})),
  });
}
function sceneRetry(){
  const CAP = 4;
  const status = b => b.down ? "server sập" : b.load > CAP ? `quá tải ${b.load}/${CAP}` : b.probe ? "thử: ok ✓" : b.load === 0 ? "đang hồi phục" : b.load === CAP ? "sát giới hạn" : "tải nhẹ ✓";
  const tone = b => b.down || b.load > CAP ? "red" : b.load === CAP ? "amber" : "green";
  const ACTS = [
    {fail:true, t:"Lỗi · bão thử lại", beats:[
      {load:4, st:"hết giờ", cap:`Server chậm, cả 4 khách hết giờ cùng lúc.`},
      {load:8, st:"thử lại ngay", cap:`Cả 4 <b>thử lại ngay</b>. Yêu cầu cũ vẫn đang chạy, nên tải thành 8: server <b>quá tải</b>.`},
      {load:12, st:"thử lại nữa", down:true, cap:`Lại hết giờ, lại thử lại: tải 12 và server <b>sập</b>. Lỗi nhỏ thành sự cố lớn, và lan sang dịch vụ khác (lỗi dây chuyền).`}]},
    {fix:true, t:"Cách 1 · lùi theo cấp số nhân", beats:[
      {load:4, st:"đợi 1 s", cap:`Sau mỗi lần thất bại, khách chờ <b>gấp đôi</b>: 1, 2, 4, 8 giây. Tổng số lần thử giảm hẳn.`},
      {load:4, st:"đợi 2 s", cap:`Nhưng các khách vẫn thử lại <b>cùng nhịp</b>, nên vẫn dồn vào cùng một thời điểm.`}]},
    {fix:true, t:"Cách 2 · thêm jitter", beats:[
      {load:1, st:"đợi 1–2 s", cap:`Cộng một khoảng <b>ngẫu nhiên</b> (jitter) vào thời gian chờ. Các lần thử lại rải ra…`},
      {load:2, st:"đợi ngẫu nhiên", cap:`…nên tải tại mỗi lúc nhỏ và đều. Server có thời gian hồi phục. Database Internals khuyên kết hợp backoff với jitter.`}]},
    {fix:true, t:"Cách 3 · circuit breaker", beats:[
      {load:4, st:"lỗi 3/3: ngắt", cap:`Mỗi khách đếm lỗi. Lỗi liên tiếp vượt ngưỡng thì <b>ngắt mạch</b>.`},
      {load:0, st:"mạch mở", cap:`Mạch <b>mở</b>: khách báo lỗi ngay, không gửi gì. Server được nghỉ để hồi phục.`},
      {load:1, st:"mạch nửa mở", probe:true, cap:`Hết thời gian chờ, mạch <b>nửa mở</b>: cho một yêu cầu thử đi qua. Thành công thì đóng mạch lại.`}]},
  ];
  return chart3({
    x:[0, 4], y:[0, 13], X1:560, xl:"nhịp →", yl:"↑ tải của server", xt:[[1, "1"], [2, "2"], [3, "3"]], yt:[[0, "0"], [4, "4"], [8, "8"], [12, "12"]],
    tick: 3000,
    idleTitle:"Bốn khách, một server",
    idle:"Server phục vụ được <b>4</b> yêu cầu cùng lúc. Server chậm một chút thì chuyện gì xảy ra khi mọi khách cùng thử lại?",
    acts: ACTS.map(a => ({...a, hl0:{cap:[CAP, "sức chứa 4", "amber"]}, beats: a.beats.map((b, i) => {
      const bar = {}; bar["b" + i] = [i + 1, b.load, tone(b), status(b), 34];
      return {bar, sub: "khách: " + b.st, cap: b.cap}; })})),
  });
}

/* =====================================================================
   Câu hỏi ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Bên nhận đang tắt. Kiểu truyền thông nào vẫn giao được tin khi nó bật lại?", ["Tạm thời, đồng bộ", "Bền (persistent): middleware cất tin", "Tạm thời, bất đồng bộ"], 1, "Với truyền tạm thời, middleware không giao được thì bỏ tin. Truyền bền cất tin tới khi giao được (DS §4.1.2, §4.3.2)."],
    ["Stub phía khách trong RPC làm gì?", ["Chạy hàm thật thay cho máy chủ", "Đóng gói tên hàm và tham số thành tin nhắn, gửi đi, chờ và mở gói kết quả", "Mã hoá đường truyền"], 1, "Stub khách trông như hàm thường, nhưng thực chất là marshalling và gửi nhận tin (DS §4.2.1)."],
    ["Vì sao không gửi con trỏ qua RPC được?", ["Con trỏ quá lớn", "Địa chỉ chỉ có nghĩa trong không gian nhớ của tiến trình tạo ra nó", "Mạng không cho gửi số"], 1, "Cách xử lý: cấm con trỏ, dùng copy/restore, hoặc gửi định danh để bên kia tự tra (DS §4.2.2)."],
    ["Khách hết giờ chờ phản hồi của một lệnh trừ tiền. Gửi lại ngay có thể gây gì?", ["Không gì cả", "Trừ hai lần nếu lần đầu đã làm nhưng phản hồi bị mất", "Máy chủ sập"], 1, "Mất phản hồi và mất yêu cầu trông giống nhau. Cần mã yêu cầu để máy chủ loại trùng, hoặc thao tác idempotent (DS §8.3.2; DDIA ch.4)."],
    ["Mã cũ đọc một bản ghi có trường nó không biết, sửa rồi ghi lại. Điều gì cần làm để không mất dữ liệu?", ["Đổi số thẻ của trường", "Giữ nguyên byte của trường lạ khi ghi lại", "Đánh dấu trường mới là required"], 1, "Đây là tương thích tiến. Đánh dấu required còn làm hỏng tương thích lùi (DDIA ch.4, Dataflow Through Databases)."],
    ["Vì sao nên truyền deadline xuống các dịch vụ phía sau?", ["Để log đẹp hơn", "Để dịch vụ phía sau dừng việc khi người gọi đầu tiên đã bỏ cuộc", "Để mã hoá nhanh hơn"], 1, "Không có hạn thì lời gọi treo dồn lên và làm sập cả dịch vụ gọi; có hạn mà không truyền xuống thì phía sau làm việc thừa (DDIA ch.8, Timeouts)."],
    ["Một lần read() trên socket TCP trả về gì?", ["Đúng một tin mà bên kia đã write()", "Một số byte bất kỳ, có thể là một phần hoặc nhiều tin dính nhau", "Luôn đủ bộ đệm"], 1, "TCP là luồng byte. Ứng dụng phải tự đóng khung tin, ví dụ bằng tiền tố độ dài như store trong Distributed Services with Go."],
    ["Bên nhận xử lý xong nhưng sập trước khi ack. Broker giao lại tin. Cách nào tránh làm hai lần?", ["Ack trước khi xử lý", "Ghi mã tin vào bảng đã xử lý trong cùng giao dịch, gặp lại thì bỏ qua", "Tắt giao lại"], 1, "Ack sớm thì mất tin; ack muộn thì trùng. Bên nhận idempotent xử lý phần trùng (Microservices Patterns §3.3.6)."],
    ["Vì sao cần jitter khi thử lại?", ["Để thử lại nhanh hơn", "Để các khách không thử lại cùng một lúc và dồn tải", "Để đỡ tốn log"], 1, "Backoff giảm số lần thử, jitter rải chúng ra; circuit breaker cho server nghỉ hẳn (Database Internals ch.8, Cascading Failures; Microservices Patterns §3.2)."],
  ];
  let score = 0;
  el.innerHTML = `<div class="qz">${Q.map(([q, o], qi) => `<div class="panel q" data-q="${qi}"><p>${qi+1}. ${q}</p><div class="opts">${o.map((x, i) => `<button data-i="${i}">${String.fromCharCode(65+i)}. ${x}</button>`).join("")}</div><div class="why"></div></div>`).join("")}<div class="score"><b id="sc">0</b> / ${Q.length} câu đúng</div></div>`;
  el.querySelectorAll(".q").forEach(qel => qel.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || qel.classList.contains("answered")) return;
    const [, , ans, why] = Q[+qel.dataset.q], i = +b.dataset.i;
    qel.classList.add("answered"); qel.querySelectorAll("button")[ans].classList.add("ok"); if (i !== ans) b.classList.add("no"); else score++;
    qel.querySelector(".why").textContent = why; el.querySelector("#sc").textContent = score;
  }));
}

/* =====================================================================
   Nội dung các bước. Mỗi đơn vị: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Nguồn: DS = Tanenbaum & van Steen 2e (trang PDF), DDIA = Kleppmann ấn bản 1 (bản Việt là ấn bản 2: Ch.4 → Ch.5, Ch.8 → Ch.9),
   DSGO = Jeffery, MSP = Richardson, DBI = Petrov.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
/* Khung chung cho bước lỗi: biểu hiện, nguyên nhân, các cách sửa (mỗi cách là một màn trong cảnh). */
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;

const STEPS = [
 { short:"Kiểu truyền thông", tag:"2.1 Khái niệm", cls:"", title:"Tạm thời hay bền, đồng bộ hay không",
   scene: sceneKinds,
   body:`<p>Tanenbaum phân loại truyền thông theo hai câu hỏi độc lập:</p>
     <ul><li><b>Bền</b> (persistent) hay <b>tạm thời</b> (transient): middleware có cất tin khi bên nhận chưa chạy không? Email là bền; gói TCP là tạm thời.</li>
       <li><b>Đồng bộ</b> hay <b>bất đồng bộ</b>: bên gửi bị chặn tới đâu? Có ba điểm có thể đồng bộ: khi middleware nhận tin, khi tin tới bên nhận, và khi bên nhận xử lý xong (kiểu RPC).</li></ul>
     <p>Bên dưới là các tầng giao thức: tầng vận chuyển (TCP, UDP) chỉ chuyển byte; <b>middleware</b> thêm các dịch vụ chung như RPC, hàng đợi, đóng gói dữ liệu, để ứng dụng không phải tự làm.</p>`
     + note("insight", `<b>Ghép thành bốn kiểu.</b> RPC là tạm thời và đồng bộ sau xử lý. Hàng đợi tin nhắn là bền và bất đồng bộ. Phần còn lại của chương đi lần lượt qua từng kiểu.`),
   src:[["DS",143,"§4.1.2 Types of Communication"],["DS",135,"§4.1.1 Layered Protocols"],["DS",160,"§4.3.1 Message-Oriented Transient Communication"]] },

 { short:"Lỗi: mất tin, treo", tag:"2.1 Lỗi và cách sửa", cls:"fail", title:"Mất tin khi bên nhận vắng, treo khi bên nhận chậm",
   scene: sceneKindsFail,
   body: failBody({
     sym:`Tin "đã gửi" nhưng không bao giờ tới; hoặc bên gửi đứng im hàng chục giây vì một dịch vụ phía sau chậm.`,
     cause:`Truyền tạm thời chỉ giao được khi hai bên cùng chạy; DS nói rõ middleware không giao được thì <b>bỏ tin</b>. Truyền đồng bộ gắn thời gian sống của bên gửi vào bên nhận: bên nhận chậm thì bên gửi chậm theo.`,
     fixes:[["Hàng đợi bền", `middleware cất tin tới khi bên nhận lấy được.`, `cần nơi lưu bền, và bên nhận phải chịu được tin tới muộn.`],
            ["Bất đồng bộ + callback", `gửi xong làm việc khác, kết quả về qua callback hoặc future (RPC bất đồng bộ).`, `code phức tạp hơn, kết quả có thể tới không theo thứ tự.`],
            ["Chờ có giới hạn", `vẫn chờ, nhưng chỉ tới một hạn rồi báo lỗi cho tầng trên.`, `phải chọn hạn hợp lý (mục 2.8) và xử lý lỗi hết hạn.`]] }),
   src:[["DS",144,"§4.1.2 (tin tạm thời bị bỏ khi bên nhận không chạy)"],["DS",164,"§4.3.2 Message-Oriented Persistent Communication"],["DS",153,"§4.2.3 Asynchronous RPC"]] },

 { short:"RPC", tag:"2.2 Cơ chế", cls:"", title:"RPC: lời gọi hàm bị xẻ đôi",
   scene: sceneRPC,
   body:`<p><b>RPC</b> (Birrell và Nelson, 1984) làm cho việc gọi một thủ tục ở máy khác trông như gọi hàm cục bộ.</p>
     <ul><li><b>Stub khách</b>: cùng chữ ký với hàm thật; đóng gói tham số (<b>marshalling</b>), gửi tin, chờ, mở gói kết quả.</li>
       <li><b>Stub chủ</b>: nhận tin, mở gói, gọi hàm thật, đóng gói kết quả gửi về.</li>
       <li>Stub được <b>sinh tự động từ IDL</b> (ngôn ngữ mô tả giao diện), nên hai đầu luôn khớp nhau.</li>
       <li><b>RPC bất đồng bộ</b>: máy chủ báo đã nhận rồi mới làm; khách chạy tiếp ngay.</li></ul>`
     + note("deep", `<b>RPC che mạng được tới đâu?</b> Kleppmann chỉ ra lời gọi qua mạng khác hẳn lời gọi hàm: có thể mất, có thể <b>hết giờ mà không biết đã làm chưa</b>, độ trễ dao động, tham số phải mã hoá. Vì thế các framework mới (gRPC, mục 2.5) không giả vờ là hàm cục bộ mà nói rõ đây là lời gọi từ xa.`),
   src:[["DS",144,"§4.2 Remote Procedure Call"],["DS",145,"§4.2.1 Basic RPC Operation"],["DS",153,"§4.2.3 Asynchronous RPC"],["DDIA",156,"Ch.4 The problems with remote procedure calls",{vi:209, viLabel:"Ch.5"}]] },

 { short:"Lỗi: tham số", tag:"2.2 Lỗi và cách sửa", cls:"fail", title:"Tham số bị hiểu sai ở bên kia",
   scene: sceneRPCFail,
   body: failBody({
     sym:`Máy chủ nhận số khác với số đã gửi, hoặc sập khi dùng một tham số "con trỏ".`,
     cause:`Hai máy có thể biểu diễn dữ liệu khác nhau: Intel là <b>little endian</b>, SPARC là <b>big endian</b>, nên cùng bốn byte đọc ra hai số. Còn con trỏ chỉ có nghĩa trong <b>không gian địa chỉ</b> của tiến trình tạo ra nó.`,
     fixes:[["Định dạng chung từ IDL", `giao thức quy định sẵn cách biểu diễn (ví dụ số bù hai, thứ tự byte cố định), stub hai đầu sinh từ cùng IDL và tự chuyển đổi.`, `phải chuyển đổi mỗi lần gửi nhận.`],
            ["Copy/restore", `chép nội dung mà con trỏ trỏ tới vào tin; xong thì chép kết quả ngược về.`, `tốn băng thông, sai khi hai tham số cùng trỏ vào một vùng nhớ.`],
            ["Gửi định danh thay con trỏ", `cấm con trỏ, chỉ gửi giá trị hoặc khoá để máy chủ tự tra.`, `phải thiết kế API quanh định danh.`]] }),
   src:[["DS",149,"§4.2.2 Parameter Passing"],["DS",150,"§4.2.2 (little endian và big endian)"],["DS",151,"§4.2.2 (con trỏ, copy/restore)"],["DS",153,"§4.2.2 (IDL)"]] },

 { short:"Ngữ nghĩa RPC", tag:"2.3 Mô hình", cls:"deep", title:"Ít nhất một lần, nhiều nhất một lần",
   scene: sceneSem,
   body:`<p>DS chia lỗi của RPC thành năm loại: khách không tìm thấy máy chủ, <b>mất yêu cầu</b>, <b>máy chủ sập</b>, <b>mất phản hồi</b>, khách sập.</p>
     <p>Cái khó: máy chủ sập <b>trước</b> hay <b>sau</b> khi thực hiện thì khách thấy giống hệt nhau. Nên chỉ có ba lựa chọn:</p>
     <ul><li><b>At-least-once</b>: cứ thử lại tới khi có phản hồi. Chắc chắn làm, có thể làm nhiều lần.</li>
       <li><b>At-most-once</b>: không thử lại, báo lỗi ngay. Không bao giờ làm hai lần, có thể không làm.</li>
       <li><b>Không hứa gì</b>: dễ cài nhất.</li></ul>
     <p><b>Exactly-once</b> nói chung không đạt được ở tầng truyền thông. Ứng dụng phải tự tạo ra bằng thử lại cộng loại trùng (bước tiếp theo).</p>`
     + note("insight", `<b>Khách sập</b> để lại lời gọi "mồ côi" vẫn chạy ở máy chủ. DS bàn các cách dọn: ghi log để giết sau khi khởi động lại, đánh số kỷ nguyên (reincarnation), hoặc cho mỗi lời gọi một hạn sống.`),
   src:[["DS",356,"§8.3.2 RPC Semantics in the Presence of Failures"],["DS",357,"§8.3.2 Lost Request Messages, Server Crashes"],["DS",360,"§8.3.2 Lost Reply Messages, Client Crashes"]] },

 { short:"Lỗi: làm hai lần", tag:"2.3 Lỗi và cách sửa", cls:"fail", title:"Gửi lại làm trừ tiền hai lần",
   scene: sceneSemFail,
   body: failBody({
     sym:`Khách hàng bị trừ tiền hai lần, đơn hàng bị tạo đôi, email gửi hai bản. Thường xảy ra lúc mạng chập chờn hoặc máy chủ quá tải.`,
     cause:`Hết giờ không cho biết yêu cầu đã được làm hay chưa. Thử lại (at-least-once) với một thao tác <b>không idempotent</b> như "trừ 100" thì mỗi lần nhận là một lần làm.`,
     fixes:[["Mã yêu cầu để loại trùng", `khách gắn mã duy nhất (mã khách + số thứ tự) cho mỗi yêu cầu; máy chủ nhớ mã đã làm và trả lại kết quả cũ. DS gọi đây là đánh số thứ tự yêu cầu.`, `phải lưu bảng mã bền, và dọn dần bảng đó.`],
            ["Thao tác idempotent", `viết lại lệnh để làm nhiều lần cũng như một lần: "đặt số dư = 400 nếu phiên bản là 7".`, `không phải thao tác nào cũng viết lại được.`],
            ["Hỏi trạng thái trước khi gửi lại", `khách hỏi "mã #42 xong chưa?" thay vì gửi lại lệnh.`, `thêm một lượt đi về, vẫn cần mã yêu cầu.`]],
     after: note("tip", `<b>Ghép lại.</b> Thử lại + loại trùng = hiệu quả "chính xác một lần". Phần bàn về cài thật nằm ở Chương 10 (giao dịch) và LAB-C2.`) }),
   src:[["DS",360,"§8.3.2 Lost Reply Messages (idempotent, số thứ tự)"],["DDIA",156,"Ch.4 The problems with remote procedure calls",{vi:210, viLabel:"Ch.5"}],["MSP",125,"§3.3.6 Handling duplicate messages"]] },

 { short:"Mã hoá", tag:"2.4 Cơ chế", cls:"", title:"Mã hoá dữ liệu và lược đồ",
   scene: sceneEnc,
   body:`<p>Dữ liệu trong bộ nhớ (đối tượng, con trỏ) phải được <b>mã hoá</b> thành dãy byte trước khi gửi hoặc lưu. Ba nhóm định dạng:</p>
     <ul><li><b>Riêng của ngôn ngữ</b> (Java Serializable, pickle): tiện nhưng khoá chặt vào một ngôn ngữ và dễ thành lỗ hổng bảo mật.</li>
       <li><b>Chữ</b> (JSON, XML, CSV): dễ đọc, phổ biến, nhưng mơ hồ về số và tốn chỗ.</li>
       <li><b>Nhị phân có lược đồ</b> (Thrift, Protocol Buffers, Avro): gọn, có kiểu, và quan trọng nhất là có <b>luật tiến hoá lược đồ</b>.</li></ul>
     <p>Thrift và Protobuf thay tên trường bằng <b>thẻ trường</b> (số). Avro không có thẻ: người đọc phải biết lược đồ của người ghi.</p>`
     + note("insight", `<b>Tương thích hai chiều.</b> Khi nâng cấp dần, mã mới và mã cũ cùng chạy. <b>Tương thích lùi</b>: mã mới đọc được dữ liệu cũ. <b>Tương thích tiến</b>: mã cũ đọc được dữ liệu mới. Bước tiếp theo cho thấy thiếu một trong hai thì hỏng thế nào.`),
   src:[["DDIA",133,"Ch.4 Encoding and Evolution",{vi:185, viLabel:"Ch.5"}],["DDIA",136,"Ch.4 JSON, XML, and Binary Variants",{vi:189, viLabel:"Ch.5"}],["DDIA",139,"Ch.4 Thrift and Protocol Buffers",{vi:194, viLabel:"Ch.5"}],["DDIA",144,"Ch.4 Avro",{vi:196, viLabel:"Ch.5"}],["DSGO",26,"Ch.2 Why Use Protocol Buffers"]] },

 { short:"Lỗi: lược đồ", tag:"2.4 Lỗi và cách sửa", cls:"fail", title:"Nâng cấp lược đồ làm mất hoặc hỏng dữ liệu",
   scene: sceneEncFail,
   body: failBody({
     sym:`Sau khi triển khai phiên bản mới, một trường "tự nhiên" trống dần trong cơ sở dữ liệu; hoặc dịch vụ mới báo lỗi giải mã với dữ liệu cũ.`,
     cause:`Dữ liệu sống lâu hơn mã. Trong lúc nâng cấp dần, mã cũ đọc rồi <b>ghi lại</b> bản ghi mới mà không biết trường mới (mất tương thích tiến). Hoặc trường mới bị đặt <b>bắt buộc</b>, nên bản ghi cũ không đọc được (mất tương thích lùi).`,
     fixes:[["Giữ trường lạ khi ghi lại", `giải mã nhưng giữ nguyên byte của các thẻ không biết, ghi lại kèm chúng.`, `mã ứng dụng không được chép dữ liệu sang đối tượng của riêng mình rồi vứt phần thừa.`],
            ["Trường mới tuỳ chọn, có mặc định", `chỉ thêm trường optional, không bao giờ dùng lại hay đổi số thẻ, không xoá trường bắt buộc.`, `phải xử lý giá trị mặc định ở khắp nơi.`],
            ["Avro: lược đồ ghi và đọc", `người đọc đối chiếu lược đồ của người ghi với của mình theo tên trường.`, `phải gửi kèm hoặc tra được lược đồ của người ghi (số phiên bản, kho lược đồ).`]] }),
   src:[["DDIA",142,"Ch.4 Field tags and schema evolution",{vi:195, viLabel:"Ch.5"}],["DDIA",145,"Ch.4 The writer's schema and the reader's schema",{vi:198, viLabel:"Ch.5"}],["DDIA",151,"Ch.4 Dataflow Through Databases",{vi:204, viLabel:"Ch.5"}]] },

 { short:"gRPC", tag:"2.5 Thực tế", cls:"sim", title:"gRPC: RPC có luồng",
   scene: sceneGRPC,
   body:`<p><b>gRPC</b> là framework RPC dùng Protocol Buffers làm IDL và HTTP/2 làm đường truyền. Sách Go định nghĩa dịch vụ Log trong file .proto rồi sinh stub và khung server.</p>
     <ul><li>Bốn kiểu: <b>unary</b>, luồng từ server, luồng từ khách, luồng <b>hai chiều</b>.</li>
       <li>Dịch vụ của sách có <code>Produce</code>, <code>Consume</code> (unary), <code>ConsumeStream</code> (server stream) và <code>ProduceStream</code> (hai chiều).</li>
       <li>Mọi handler nhận một <code>context.Context</code>: nơi mang hạn chót và tín hiệu huỷ.</li>
       <li><b>Interceptor</b> là middleware cho lời gọi: xác thực, log, đặt hạn mặc định.</li></ul>`
     + note("tip", `<b>Mục tiêu khi xây dịch vụ</b> theo sách: đơn giản, bảo mật, dễ quan sát, dễ dùng lâu dài. gRPC trả lỗi bằng mã trạng thái chuẩn (như NotFound, DeadlineExceeded) để khách xử lý đúng.`)
     + lab(`Ouroboros có test <code>netgo</code> cho đóng khung và ghép nhiều luồng trên một kết nối; xem đề cương mục 2.5.`),
   src:[["DSGO",64,"Ch.4 What Is gRPC?"],["DSGO",65,"Ch.4 Goals When Building a Service"],["DSGO",67,"Ch.4 Define a gRPC Service (stream)"],["DSGO",69,"Ch.4 Implement a gRPC Server"]] },

 { short:"Lỗi: không deadline", tag:"2.5 Lỗi và cách sửa", cls:"fail", title:"Một dịch vụ treo kéo sập cả chuỗi",
   scene: sceneGRPCFail,
   body: failBody({
     sym:`Một dịch vụ ở cuối chuỗi chậm, rồi các dịch vụ gọi nó cũng hết luồng, hết bộ nhớ và ngừng phản hồi, dù bản thân chúng không lỗi.`,
     cause:`Lời gọi <b>không có hạn chót</b> thì chờ vô hạn; mạng bất đồng bộ không cho biết bên kia chết hay chậm. Mỗi lời gọi treo giữ tài nguyên của bên gọi.`,
     fixes:[["Deadline cho mỗi lời gọi", `đặt hạn bằng context (context.WithTimeout); hết hạn thì nhận lỗi DeadlineExceeded và giải phóng.`, `phải chọn hạn (mục 2.8).`],
            ["Truyền hạn chót xuống", `gRPC gửi hạn theo lời gọi; dịch vụ giữa chuyền phần hạn còn lại cho dịch vụ sau, ai hết hạn thì dừng.`, `mọi dịch vụ phải dùng context nhận được, không tạo context mới.`],
            ["Interceptor đặt mặc định", `gắn hạn mặc định cho mọi lời gọi chưa có, để không ai quên.`, `một hạn mặc định chưa chắc hợp với mọi lời gọi.`]],
     after: note("tip", `<b>Nguồn.</b> Sách Go dùng context và interceptor (Ch.4–5) nhưng không bàn deadline; lý do cần hạn chót lấy từ DDIA (Timeouts and Unbounded Delays).`) }),
   src:[["DDIA",303,"Ch.8 Timeouts and Unbounded Delays",{vi:392, viLabel:"Ch.9"}],["DDIA",156,"Ch.4 The problems with remote procedure calls",{vi:209, viLabel:"Ch.5"}],["DSGO",105,"Ch.5 Interceptors (authenticate)"]] },

 { short:"Đóng khung tin", tag:"2.6 Cơ chế", cls:"", title:"TCP không biết tin của bạn dài bao nhiêu",
   scene: sceneFrame,
   body:`<p>TCP hứa giao <b>đủ byte, đúng thứ tự</b>. Nó không giữ ranh giới giữa các lần ghi: hai lần <code>write()</code> có thể tới trong một <code>read()</code>, một lần ghi có thể bị cắt ra nhiều lần đọc.</p>
     <p>Vì vậy mọi giao thức trên TCP phải tự <b>đóng khung</b> (framing): cho bên nhận biết tin bắt đầu và kết thúc ở đâu. Hai cách chính là <b>tiền tố độ dài</b> và <b>ký tự phân cách</b>.</p>`
     + note("insight", `<b>Trong sách Go.</b> Store của log lưu mỗi bản ghi kèm độ dài 8 byte phía trước (<code>lenWidth = 8</code>, <code>binary.BigEndian</code>). Đọc thì đọc độ dài trước, rồi đọc đúng chừng ấy byte. Cùng một ý tưởng cho file và cho socket.`)
     + lab(`LAB-B2 trong bộ lab Ouroboros: viết bộ đóng khung độ dài, test với tin bị cắt ngẫu nhiên.`),
   src:[["DSGO",37,"Ch.3 Write a Log Package: store (lenWidth, enc)"],["DSGO",39,"Ch.3 store Read/ReadAt"],["DS",135,"§4.1.1 Layered Protocols (tầng vận chuyển)"]] },

 { short:"Lỗi: tách tin", tag:"2.6 Lỗi và cách sửa", cls:"fail", title:"Tin dính nhau, tin bị cắt đôi",
   scene: sceneFrameFail,
   body: failBody({
     sym:`Chạy cục bộ thì đúng; chạy qua mạng thật hoặc tải cao thì thỉnh thoảng giải mã lỗi, JSON hỏng, tin lạ. Rất khó tái hiện.`,
     cause:`Mã coi mỗi lần <code>read()</code> là một tin. TCP chia và gộp byte theo bộ đệm và mạng, không theo lần ghi của ứng dụng.`,
     fixes:[["Tiền tố độ dài", `ghi độ dài cố định (ví dụ 8 byte) trước mỗi tin, đọc độ dài rồi đọc đúng chừng ấy byte.`, `phải giới hạn độ dài tối đa để một độ dài giả không làm cạn bộ nhớ.`],
            ["Ký tự phân cách", `kết thúc tin bằng ký tự riêng (xuống dòng), bên nhận tách theo ký tự đó.`, `nội dung có ký tự đó thì phải escape; phải quét từng byte.`],
            ["Đọc cho đủ", `biết cần n byte thì đọc lặp tới khi đủ (io.ReadFull), không tin một lần read().`, `phải xử lý kết nối đóng giữa chừng.`]] }),
   src:[["DSGO",37,"Ch.3 store: ghi độ dài trước bản ghi"],["DSGO",39,"Ch.3 store: đọc độ dài rồi đọc bản ghi"]] },

 { short:"Hàng đợi", tag:"2.7 Cơ chế", cls:"", title:"Hàng đợi tin nhắn và broker",
   scene: sceneMQ,
   body:`<p>Truyền thông <b>hướng tin nhắn, bền</b>: ứng dụng đặt tin vào <b>hàng đợi</b>, middleware giữ tin cho tới khi bên nhận lấy. Hai bên tách rời về thời gian.</p>
     <ul><li><b>Kênh điểm–điểm</b>: mỗi tin tới đúng một bên nhận; nhiều bên nhận cạnh tranh chia việc.</li>
       <li><b>Kênh publish/subscribe</b>: mỗi tin tới mọi bên đăng ký.</li>
       <li><b>Broker</b> làm trung gian: định tuyến, lưu bền, đổi định dạng. Đổi lại thêm một điểm có thể nghẽn hoặc hỏng.</li></ul>
     <p>Microservices Patterns dùng hàng đợi để dịch vụ giao tiếp bất đồng bộ: lệnh, sự kiện, và hỏi đáp bất đồng bộ.</p>`
     + note("insight", `<b>Hàng đợi không phải phép màu.</b> Nó chuyển các câu hỏi về thời gian sang câu hỏi về <b>giao tin</b>: mất, trùng, lệch thứ tự. Bước tiếp theo đi qua cả ba.`),
   src:[["DS",159,"§4.3 Message-Oriented Communication"],["DS",164,"§4.3.2 Message-Queuing Model"],["MSP",116,"§3.3.1 Overview of messaging"],["MSP",120,"§3.3.4 Using a message broker"]] },

 { short:"Lỗi: mất, trùng, lệch", tag:"2.7 Lỗi và cách sửa", cls:"fail", title:"Mất tin, trùng tin, lệch thứ tự",
   scene: sceneMQFail,
   body: failBody({
     sym:`Đơn "biến mất" sau khi một worker khởi động lại; kho bị trừ hai lần; lệnh huỷ đến trước lệnh tạo.`,
     cause:`Broker và bên nhận là hai máy: không có cách nào vừa <b>xoá tin</b> vừa <b>xác nhận đã xử lý</b> trong một bước. Ack sớm thì có thể mất; ack muộn thì có thể trùng. Nhiều bên nhận chạy song song thì không còn thứ tự.`,
     fixes:[["Xác nhận sau khi xử lý", `broker giữ tin tới khi có ack, bên nhận sập thì giao lại cho người khác.`, `tin có thể tới hai lần.`],
            ["Bên nhận idempotent", `ghi mã tin vào bảng "đã xử lý" trong cùng giao dịch với việc xử lý; gặp lại thì bỏ qua.`, `cần cơ sở dữ liệu có giao dịch và dọn bảng dần.`],
            ["Chia kênh theo khoá", `mọi tin cùng khoá (mã đơn) vào cùng phân đoạn và cùng bên nhận, nên giữ thứ tự cho từng khoá.`, `một khoá nóng dồn vào một bên nhận.`]] }),
   src:[["MSP",124,"§3.3.5 Competing receivers and message ordering"],["MSP",125,"§3.3.6 Handling duplicate messages"],["DS",164,"§4.3.2 Message-Queuing Model"]] },

 { short:"Timeout", tag:"2.8 Mô hình", cls:"deep", title:"Chọn timeout bao nhiêu",
   scene: sceneTimeout,
   body:`<p>Mạng bất đồng bộ không có cận trên của độ trễ, nên timeout chỉ là <b>đoán</b>. Kleppmann đưa ra cái giá của hai phía:</p>
     <ul><li><b>Quá ngắn</b>: nghi oan nút chỉ đang chậm, rồi chuyển việc đi, làm tải tăng thêm, có khi gây sập dây chuyền.</li>
       <li><b>Quá dài</b>: chờ lâu mới biết nút chết, người dùng thấy treo.</li></ul>
     <p>Độ trễ dao động chủ yếu do <b>xếp hàng</b>: ở switch, ở bộ đệm của hệ điều hành, ở hàng đợi của chính ứng dụng, và do TCP tự kiểm soát luồng và gửi lại.</p>`
     + note("insight", `<b>Hạn theo đo đạc.</b> Thay vì hằng số, hệ thống đo phân phối thời gian phản hồi và độ dao động (jitter) rồi tự chỉnh hạn. Phi Accrual failure detector (Akka, Cassandra) làm theo cách này; TCP cũng tự tính hạn gửi lại.`),
   src:[["DDIA",303,"Ch.8 Timeouts and Unbounded Delays",{vi:392, viLabel:"Ch.9"}],["DDIA",304,"Ch.8 Network congestion and queueing",{vi:393, viLabel:"Ch.9"}],["DDIA",306,"Ch.8 (hạn tự chỉnh theo đo đạc)",{vi:395, viLabel:"Ch.9"}]] },

 { short:"Lỗi: bão thử lại", tag:"2.8 Lỗi và cách sửa", cls:"fail", title:"Thử lại làm sập server",
   scene: sceneRetry,
   body: failBody({
     sym:`Server chỉ chậm một chút, rồi tải tăng vọt gấp mấy lần lượng người dùng thật và server sập. Sau khi bật lại, nó sập tiếp ngay.`,
     cause:`Mọi khách cùng hết giờ và <b>cùng thử lại ngay</b>. Yêu cầu cũ vẫn đang chạy, yêu cầu mới chồng lên, nên server càng chậm càng nhận nhiều việc. Petrov gọi đây là lỗi dây chuyền.`,
     fixes:[["Lùi theo cấp số nhân", `sau mỗi lần thất bại, chờ gấp đôi (1, 2, 4, 8 giây), có giới hạn số lần.`, `một mình nó vẫn để các khách thử lại cùng nhịp.`],
            ["Thêm jitter", `cộng thời gian chờ ngẫu nhiên để các lần thử lại rải ra.`, `thời gian phục hồi của từng khách khó đoán hơn.`],
            ["Circuit breaker", `lỗi liên tiếp vượt ngưỡng thì ngắt mạch: báo lỗi ngay không gửi; sau một lúc cho một yêu cầu thử, ổn thì đóng mạch.`, `phải chọn ngưỡng và có phương án dự phòng khi mạch mở (giá trị cache, mặc định).`]] }),
   src:[["DBI",201,"Ch.8 Cascading Failures (backoff, jitter)"],["MSP",107,"§3.2.3 Handling partial failure"],["MSP",108,"Pattern: Circuit breaker"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 2",
   html: quizHTML,
   body:`<p>Chín câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + note("tip", `<b>Chương sau.</b> Chương 3 bàn thời gian: đồng hồ vật lý trôi, đồng hồ logic Lamport và vector, và vì sao không dựa vào giờ máy để xếp thứ tự.`),
   src:[["DS",133,"Ch.4 Communication (cả chương)"],["DDIA",133,"Ch.4 Encoding and Evolution (cả chương)",{vi:185, viLabel:"Ch.5"}],["DSGO",64,"Ch.4 Serve Requests with gRPC (cả chương)"]] },
];
const LEARN = [["Kiểu truyền thông", 1], ["RPC và tham số", 3], ["Ngữ nghĩa khi lỗi, idempotency", 5], ["Mã hoá, tiến hoá lược đồ", 7], ["gRPC và deadline", 9], ["Đóng khung tin trên TCP", 11], ["Hàng đợi: mất, trùng, thứ tự", 13], ["Timeout, backoff, circuit breaker", 15]];
