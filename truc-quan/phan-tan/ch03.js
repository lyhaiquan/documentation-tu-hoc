"use strict";
/* ch03.js: Chương 3, Thời gian, đồng hồ và thứ tự.
   Mỗi đơn vị (3.1–3.7) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa":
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
   Khung cảnh chung của chương: ba nút trên một hàng, A (0,0), M (125,0), B (250,0).
   Mỗi nhịp (beat) khai báo:
     n:  [A, M, B] chữ trên đỉnh khối (chuỗi hoặc {t, pal, hl, size}); null = giữ như nhịp trước
     s:  [A, M, B] dòng phụ dưới tên nút; null = giữ
     m:  tin bay [từ, tới, chữ, màu, pha bắt đầu]: pha bắt đầu → giữa đường, pha sau → tới nơi, rồi biến mất
     p:  viên nhãn [nút, chữ, tông, từ pha] (mặc định hiện ở pha 2)
   Trạng thái nút và dòng phụ được mang sang nhịp sau, nên mỗi nhịp chỉ ghi phần đổi.
   ===================================================================== */
const ROW = [[0, 0], [125, 0], [250, 0]];
const LABS = [[81, 81], [206, 81], [331, 81]];
function row(o){
  let nCarry = o.n0.slice(), sCarry = o.s0.slice();
  for (const a of o.acts){
    if (a.n0) nCarry = a.n0.slice();
    if (a.s0) sCarry = a.s0.slice();
    for (const b of a.beats){
      nCarry = nCarry.map((v, i) => b.n && b.n[i] != null ? b.n[i] : v);
      sCarry = sCarry.map((v, i) => b.s && b.s[i] != null ? b.s[i] : v);
      b._n = nCarry.slice(); b._s = sCarry.slice(); b._names = a.names || o.names;
    }
  }
  return story({
    at: o.at || TITLE_AT, idleTitle: o.idleTitle, idleSub: o.idleSub, idle: o.idle, tick: o.tick || 3000, seg: o.seg, acts: o.acts,
    draw(f, ph){
      const b = f ? f.b : null, n = f ? f.n : 0, nn = b ? b._n : o.n0, ss = b ? b._s : o.s0;
      const names = b ? b._names : o.names;
      const blocks = ROW.map(([x, y], i) => {
        const v = typeof nn[i] === "string" ? {t: nn[i]} : nn[i];
        return node("N" + i, x, y, v.t, {pal: v.pal, hl: v.hl, size: v.size || (String(v.t).length > 5 ? 13 : 15)});
      });
      const tops = blocks.map(B => crown(B));
      const out = [...LINK3, ...blocks, ...LABS.map(([x, y], i) => label("tN" + i, x, y, [names[i], ss[i]].filter(s => s !== "")))];
      if (!b) return out;
      (b.m || []).forEach(([from, to, text, pal = "accent", s = 0], k) => {
        const id = `m${n}_${k}`, a = tops[from], z = tops[to];
        if (ph === s) out.push(msg(id, a, mid(a, z, .5), text, pal, {w: String(text).length > 2 ? 30 : 18}));
        else if (ph === s + 1) out.push(msg(id, a, z, text, pal, {w: String(text).length > 2 ? 30 : 18}));
        else if (ph > s + 1) out.push(gone(msg(id, a, z, text, pal, {w: String(text).length > 2 ? 30 : 18})));
      });
      (b.p || []).forEach(([i, text, tone = "dark", from = 2], k) => { if (ph >= from) out.push(pill(`p${n}_${k}`, tops[i], text, tone)); });
      return out;
    },
  });
}

/* =====================================================================
   3.1 Đồng hồ vật lý và đồng bộ
   ===================================================================== */
const sceneSync = () => row({
  names:["Máy A", "Máy M", "Máy B"], n0:["10:00", "10:00", "10:00"], s0:["đồng hồ riêng", "", "đồng hồ riêng"],
  idleTitle:"Mỗi máy một đồng hồ",
  idle:"Mỗi máy đếm giờ bằng bộ dao động thạch anh của riêng nó. Không có hai bộ nào chạy đúng cùng tốc độ.",
  acts:[
    {t:"Đồng hồ trôi", beats:[
      {n:["10:01", "10:01", "10:01"], cap:`Lúc đầu ba đồng hồ được chỉnh khớp nhau.`},
      {n:["10:04", "10:03", "10:02"], s:["chạy nhanh", "", "chạy chậm"], p:[[0, "nhanh hơn", "amber"], [2, "chậm hơn", "amber"]],
       cap:`Mỗi bộ dao động có <b>tốc độ trôi</b> (drift rate) riêng, cỡ 10⁻⁵ giây mỗi giây. Hiệu giữa hai đồng hồ ở một thời điểm gọi là <b>độ lệch</b> (skew).`},
      {n:["10:07", "10:05", "10:03"], p:[[1, "lệch 4 phút sau vài tuần", "red"]],
       cap:`Không chỉnh lại thì độ lệch cứ lớn dần. Muốn lệch không quá δ, phải đồng bộ lại ít nhất mỗi δ/(2ρ) giây.`}]},
    {t:"NTP: hỏi giờ máy chủ", sub:"A hỏi M (máy chủ giờ)", n0:["100", "115", "B"], s0:["giờ của A", "", "không tham gia"], beats:[
      {m:[[0, 1, "T1"]], p:[[0, "T1 = 100", "dark", 0]], cap:`A gửi yêu cầu, ghi lại <b>T1 = 100</b> theo đồng hồ của mình.`},
      {n:[null, "121"], p:[[1, "T2 = 120, T3 = 121", "dark", 0]], m:[[1, 0, "T3", "green", 1]],
       cap:`M ghi lúc nhận <b>T2 = 120</b> và lúc trả lời <b>T3 = 121</b>, gửi cả hai về.`},
      {n:["111"], p:[[0, "T4 = 111", "dark", 0]], cap:`A nhận trả lời lúc <b>T4 = 111</b> theo đồng hồ của A.`},
      {n:[{t:"126", pal:"green"}], s:["đã chỉnh +15"], p:[[0, "θ = +15, δ = 10", "green", 0]],
       cap:`Độ lệch θ = ((T2−T1) + (T3−T4)) / 2 = (20 + 10) / 2 = <b>15</b>. Độ trễ khứ hồi δ = (T4−T1) − (T3−T2) = 10. A cộng 15 vào giờ của mình.`}]},
    {t:"Berkeley: lấy trung bình", sub:"M hỏi mọi máy", n0:["3:25", "3:00", "2:50"], s0:["giờ của A", "", "giờ của B"], beats:[
      {m:[[1, 0, "?"], [1, 2, "?"]], cap:`Không ai có giờ chuẩn. M (tiến trình điều phối) hỏi giờ của mọi máy.`},
      {m:[[0, 1, "+25"], [2, 1, "−10"]], cap:`A trả lời nhanh hơn M 25 phút, B chậm hơn 10 phút.`},
      {p:[[1, "trung bình: +5", "dark", 0]], m:[[1, 0, "−20", "accent", 1], [1, 2, "+15", "accent", 1]],
       cap:`M lấy trung bình (0 + 25 − 10) / 3 = <b>+5</b>, rồi gửi mỗi máy phần cần chỉnh: A −20, B +15, M +5.`},
      {n:[{t:"3:05", pal:"green"}, {t:"3:05", pal:"green"}, {t:"3:05", pal:"green"}], s:["đã chỉnh", "", "đã chỉnh"],
       cap:`Cả ba khớp nhau ở 3:05. Chúng khớp <b>với nhau</b>, không nhất thiết khớp giờ thật, và với nhiều bài toán thế là đủ.`}]},
  ],
});

const sceneSyncFail = () => row({
  names:["Máy soạn", "Máy chủ file", "Máy dịch"], n0:["2142", "kho", "2143"], s0:["đồng hồ chậm", "", "đồng hồ đúng"],
  idleTitle:"Khi giờ các máy lệch nhau", tick: 3100,
  idle:"Đồng hồ lệch nhau làm hỏng mọi thứ dựa vào so sánh thời gian giữa hai máy, kể cả công cụ quen như <code>make</code>.",
  acts:[
    {fail:true, t:"Lỗi 1 · make bỏ qua file", beats:[
      {n:[null, null, "2144"], m:[[2, 1, ".o"]], p:[[1, "output.o: 2144", "dark"]],
       cap:`Máy dịch tạo <b>output.o</b> lúc 2144 theo đồng hồ của nó.`},
      {n:["2143"], m:[[0, 1, ".c"]], p:[[1, "output.c: 2143", "dark"]],
       cap:`Một lúc sau, lập trình viên sửa <b>output.c</b>. Đồng hồ máy soạn chậm, nên file mới sửa mang giờ <b>2143</b>.`},
      {p:[[1, "2143 < 2144: bỏ qua", "red", 1]],
       cap:`make so giờ: .c "cũ hơn" .o, nên <b>không dịch lại</b>. Chương trình chạy bản cũ và không ai hiểu vì sao bản sửa không có tác dụng.`}]},
    {fail:true, t:"Lỗi 2 · giờ nhảy lùi", n0:["10:00:05", "NTP", "B"], s0:["bắt đầu đo", "", ""], beats:[
      {p:[[0, "bắt đầu 10:00:05", "dark", 0]], cap:`A đo thời gian chạy một việc: ghi giờ lúc bắt đầu.`},
      {n:[{t:"10:00:02", pal:"rose", hl:"red"}], m:[[1, 0, "−3s", "rose"]], s:["bị chỉnh lùi"],
       cap:`Giữa chừng NTP thấy A chạy nhanh và <b>đặt lùi</b> đồng hồ 3 giây.`},
      {n:["10:00:03"], s:["kết thúc đo"], p:[[0, "đo được: −2 giây", "red", 0]],
       cap:`Lúc kết thúc, hiệu hai lần đọc là <b>âm</b>. Hạn chờ (timeout) tính theo kiểu này có thể không bao giờ hết, hoặc hết ngay lập tức.`}]},
    {fix:true, t:"Cách 1 · chỉnh dần", n0:["10:00:05", "NTP", "B"], s0:["nhanh 3 giây", "", ""], beats:[
      {m:[[1, 0, "−3s"]], cap:`Thay vì đặt lùi, máy <b>chạy chậm lại</b> một chút cho tới khi khớp.`},
      {n:["10:00:06"], s:["mỗi tích +9 ms"], p:[[0, "+9 ms mỗi tích", "green", 0]],
       cap:`Tanenbaum: ngắt đồng hồ bình thường cộng 10 ms, khi cần chậm lại thì chỉ cộng <b>9 ms</b>. Giờ vẫn đi tới, không bao giờ lùi.`},
      {n:[{t:"10:00:07", pal:"green"}], s:["đã khớp"], cap:`Sau vài phút độ lệch về 0. Cái giá: trong lúc chỉnh, đồng hồ đi chậm hơn giờ thật một chút.`}]},
    {fix:true, t:"Cách 2 · đồng hồ đơn điệu", n0:["t = 500", "NTP", "B"], s0:["đồng hồ đơn điệu", "", ""], beats:[
      {p:[[0, "bắt đầu: 500", "dark", 0]], cap:`Để đo <b>khoảng thời gian</b>, dùng đồng hồ đơn điệu (monotonic, ví dụ clock_gettime(CLOCK_MONOTONIC)).`},
      {m:[[1, 0, "−3s", "rose"]], n:["t = 502"], cap:`NTP chỉnh đồng hồ giờ, nhưng không bao giờ làm đồng hồ đơn điệu chạy lùi.`},
      {n:[{t:"t = 503", pal:"green"}], p:[[0, "chạy 3 giây ✓", "green", 0]],
       cap:`Hiệu luôn đúng. Cái giá: giá trị tuyệt đối vô nghĩa, và không so được giữa hai máy.`}]},
    {fix:true, t:"Cách 3 · theo dõi lệch", n0:["A", "giám sát", "B"], s0:["", "", ""], beats:[
      {m:[[0, 1, "+2ms"], [2, 1, "+900"]], cap:`Đo liên tục độ lệch giữa các máy.`},
      {n:[null, null, {t:"loại", pal:"dark"}], s:["lệch 2 ms ✓", "", "lệch 900 ms"], p:[[2, "quá ngưỡng: bị loại", "red", 1]],
       cap:`Máy lệch quá ngưỡng bị coi như hỏng và <b>loại khỏi cụm</b> trước khi giờ sai của nó làm hỏng dữ liệu. Cái giá: phải có hệ thống giám sát và chịu mất một máy.`}]},
  ],
});

/* =====================================================================
   3.2 Đồng hồ không đáng tin: khoảng tin cậy, lease, tiến trình bị dừng
   ===================================================================== */
const sceneClocks = () => row({
  names:["Nút 1", "Dịch vụ khoá", "Nút 2"], n0:["10:00", "khoá", "10:00"], s0:["", "", ""],
  idleTitle:"Đồng hồ, lease, tạm dừng",
  idle:"Một lần đọc đồng hồ là một <b>ước lượng</b>, và giữa hai dòng code, tiến trình có thể bị dừng lâu bao nhiêu cũng được.",
  acts:[
    {t:"Một lần đọc là một khoảng", beats:[
      {p:[[0, "10:00:00 ± 100 ms", "amber", 0]], s:["chính xác ± 100 ms"],
       cap:`Đồng hồ đồng bộ qua NTP trên Internet thường chỉ chính xác cỡ <b>hàng chục mili giây</b>, có lúc tệ hơn nhiều khi mạng nghẽn.`},
      {p:[[2, "10:00:00 ± ?", "red", 0]], s:[null, null, "không biết sai số"],
       cap:`Phần lớn API chỉ trả một con số, không nói sai số. Bạn không biết nó đúng tới 5 ms hay sai 5 năm.`}]},
    {t:"Leader giữ lease", s0:["leader", "", "chờ"], beats:[
      {m:[[0, 1, "xin"]], cap:`Nút 1 xin <b>lease</b> (khoá có hạn) để làm leader trong 10 giây.`},
      {n:[{t:"leader", pal:"green"}], m:[[1, 0, "10s", "green"]], p:[[0, "lease tới 10:00:10", "green", 1]],
       cap:`Dịch vụ khoá cấp lease. Trước mỗi việc, leader kiểm tra lease còn ít nhất vài giây thì mới làm.`}]},
    {t:"Tiến trình bị dừng", beats:[
      {n:[{t:"GC", pal:"dark"}], s:["dừng 15 giây"], p:[[0, "GC dừng tất cả", "red", 0]],
       cap:`Đúng sau khi kiểm tra lease, tiến trình bị dừng: <b>GC</b> dừng cả thế giới, máy ảo bị tạm ngưng, ổ đĩa chậm, bị swap.`},
      {n:[null, {t:"hết hạn", pal:"amber"}, {t:"leader", pal:"green"}], s:[null, null, "leader mới"], m:[[1, 2, "lease", "green"]],
       cap:`Hết 10 giây, lease hết hạn. Dịch vụ khoá cấp cho Nút 2. Nút 1 không hề biết, vì nó không chạy.`},
      {n:[{t:"leader?", pal:"rose", hl:"red"}], s:["tỉnh dậy"], p:[[0, "vẫn tưởng là leader", "red", 0]],
       cap:`Nút 1 chạy tiếp từ dòng code sau lần kiểm tra, vẫn tin mình là leader. Giờ có <b>hai leader</b>.`}]},
  ],
});

const sceneClocksFail = () => row({
  names:["Nút 1", "Nút 2", "Nút 3"], n0:["42.004", "x = 0", "42.002"], s0:["giờ nhanh", "bản sao", "giờ chậm"],
  idleTitle:"Tin vào giờ máy", tick: 3100,
  idle:"Hai lỗi kinh điển khi tin vào đồng hồ: <b>mất ghi</b> vì timestamp, và <b>hai leader</b> vì tiến trình bị dừng.",
  acts:[
    {fail:true, t:"Lỗi 1 · LWW mất ghi", beats:[
      {n:["x = 1"], p:[[0, "ghi x = 1 @42.004", "dark", 0]], m:[[0, 1, "x=1", "accent", 1]],
       cap:`Khách A ghi <b>x = 1</b> vào Nút 1. Timestamp lấy từ đồng hồ Nút 1: 42.004.`},
      {n:[null, "x = 1", "x = 2"], p:[[2, "ghi x = 2 @42.003", "dark", 0]], m:[[2, 1, "x=2", "accent", 1]],
       cap:`Khách B đọc x = 1 rồi tăng lên <b>x = 2</b> ở Nút 3, tức là <b>sau</b> A. Nhưng đồng hồ Nút 3 chậm, nên timestamp là 42.003.`},
      {n:[null, {t:"x = 1", pal:"rose", hl:"red"}], p:[[1, "giữ x = 1, bỏ x = 2", "red", 0]],
       cap:`Nút 2 giữ bản có timestamp lớn hơn: <b>x = 1</b>. Lần ghi đến sau bị bỏ, không báo lỗi gì.`}]},
    {fail:true, t:"Lỗi 2 · hai leader", n0:["leader", "kho", "chờ"], s0:["giữ lease", "kho + khoá", ""], beats:[
      {n:[{t:"GC", pal:"dark"}], s:["dừng 15 giây"], cap:`Nút 1 có lease rồi bị dừng vì GC.`},
      {n:[null, null, {t:"leader", pal:"green"}], s:[null, null, "lease mới"], m:[[2, 1, "ghi"]],
       cap:`Lease hết hạn, Nút 3 nhận lease và ghi vào kho.`},
      {n:[{t:"leader?", pal:"rose"}, {t:"hỏng", pal:"rose", hl:"red"}], m:[[0, 1, "ghi", "rose"]], p:[[1, "hai bên ghi đè nhau", "red", 1]],
       cap:`Nút 1 tỉnh dậy và ghi tiếp như chưa có gì. Dữ liệu trong kho bị <b>hỏng</b> vì hai bên ghi đè nhau.`}]},
    {fix:true, t:"Cách 1 · fencing token", n0:["GC", "kho", "chờ"], s0:["token 33", "nhớ token lớn nhất", ""], beats:[
      {n:[null, null, {t:"leader", pal:"green"}], s:[null, "đã thấy 34", "token 34"], m:[[2, 1, "34"]],
       cap:`Mỗi lần cấp lease, dịch vụ khoá tăng một số: <b>fencing token</b>. Nút 3 ghi kèm token 34.`},
      {n:[{t:"33", pal:"rose"}, {t:"kho", pal:"green"}], m:[[0, 1, "33", "rose"]], p:[[1, "33 < 34: từ chối", "green", 1]],
       cap:`Nút 1 tỉnh dậy, ghi kèm token 33. Kho đã thấy 34 nên <b>từ chối</b>. Cái giá: kho phải tự kiểm token, mọi lần ghi phải mang token.`}]},
    {fix:true, t:"Cách 2 · đồng hồ logic", n0:["x = 1", "x = 0", "x = 2"], s0:["phiên bản 1", "bản sao", "đọc bản 1, ghi bản 2"], beats:[
      {m:[[0, 1, "v1"], [2, 1, "v2"]], cap:`Đánh số theo <b>nhân quả</b> thay vì giờ máy: B đã đọc phiên bản 1, nên lần ghi của B là phiên bản 2.`},
      {n:[null, {t:"x = 2", pal:"green"}], p:[[1, "giữ x = 2 (v2 sau v1)", "green", 0]],
       cap:`Nút 2 giữ đúng lần ghi sau. Cái giá: phải mang số phiên bản theo dữ liệu. Mục 3.3 và 3.4 nói cách đánh số.`}]},
    {fix:true, t:"Cách 3 · báo trước GC", n0:["leader", "khoá", "chờ"], s0:["sắp GC", "", ""], beats:[
      {m:[[0, 1, "nhả"]], s:["nhả lease"], p:[[0, "sắp GC: nhả lease", "amber", 0]],
       cap:`Coi GC như một lần <b>ngừng có báo trước</b>: tiến trình báo sắp dọn bộ nhớ, ngừng nhận việc và nhả lease.`},
      {n:[{t:"GC", pal:"dark"}, null, {t:"leader", pal:"green"}], s:[null, null, "leader mới"], m:[[1, 2, "lease", "green"]],
       cap:`Nút khác làm leader trong lúc đó. Cái giá: cần runtime báo trước được GC, và vẫn không che được mọi kiểu dừng, nên vẫn cần fencing token.`}]},
  ],
});

/* =====================================================================
   3.3 Happens-before và đồng hồ Lamport (theo DS Hình 6-9)
   ===================================================================== */
const sceneLamport = () => row({
  names:["P1", "P2", "P3"], n0:["0", "0", "0"], s0:["mỗi tích +6", "mỗi tích +8", "mỗi tích +10"],
  idleTitle:"Ba nhịp đồng hồ",
  idle:"Ba tiến trình, mỗi cái một bộ đếm chạy theo nhịp riêng (6, 8, 10 mỗi tích). Mỗi tin mang giá trị bộ đếm lúc gửi.",
  acts:[
    {fail:true, t:"Không có quy tắc", beats:[
      {n:["6", "16"], m:[[0, 1, "6"]], p:[[1, "nhận m1 lúc 16 ✓", "green"]], cap:`m1 gửi lúc 6, tới P2 lúc 16. Hợp lý: nhận sau khi gửi.`},
      {n:[null, "24", "40"], m:[[1, 2, "24"]], p:[[2, "nhận m2 lúc 40 ✓", "green"]], cap:`m2 gửi lúc 24, tới P3 lúc 40. Vẫn ổn.`},
      {n:[null, {t:"56", pal:"rose", hl:"red"}, "60"], m:[[2, 1, "60", "rose"]], p:[[1, "gửi lúc 60, nhận lúc 56?", "red"]],
       cap:`m3 gửi lúc 60 nhưng tới P2 lúc <b>56</b>: tin tới trước khi được gửi. Bộ đếm mâu thuẫn với thứ tự thật.`}]},
    {fix:true, t:"Quy tắc Lamport", n0:["6", "56", "60"], beats:[
      {n:[null, {t:"61", pal:"green"}], p:[[1, "max(56, 60) + 1 = 61", "green", 0]],
       cap:`Khi nhận tin mang giá trị t, tiến trình đặt bộ đếm thành <b>max(của mình, t) + 1</b>. P2 nhảy lên 61.`},
      {n:[{t:"70", pal:"green"}, "69"], m:[[1, 0, "69"]], p:[[0, "max(54,69)+1 = 70", "green"]],
       cap:`P2 gửi m4 lúc 69. P1 lẽ ra đọc 54, nhưng theo quy tắc nhảy lên 70.`},
      {p:[[1, "a → b thì C(a) < C(b)", "dark", 0]],
       cap:`Kết quả: nếu a <b>xảy ra trước</b> b (a → b) thì C(a) < C(b). Quan hệ này do Lamport đặt ra năm 1978.`}]},
    {t:"Thứ tự toàn phần", n0:["(40, P1)", "(40, P2)", "(41, P3)"], s0:["", "", ""], beats:[
      {p:[[1, "bằng nhau: so số hiệu", "dark", 0]], cap:`Hai sự kiện có thể cùng giá trị. Ghép thêm số hiệu tiến trình: <b>(bộ đếm, id)</b>.`},
      {p:[[1, "P1 < P2 < P3", "green", 0]],
       cap:`Mọi sự kiện giờ có <b>một thứ tự chung</b> mà mọi nút đồng ý, và thứ tự đó không trái với quan hệ xảy ra trước.`}]},
  ],
});

const sceneLamportFail = () => row({
  names:["Bản sao NY", "Mạng", "Bản sao SF"], n0:["$1000", "WAN", "$1000"], s0:["", "", ""],
  idleTitle:"Một tài khoản, hai bản", tick: 3100,
  idle:"Tài khoản $1000 có hai bản sao, ở New York và San Francisco. Hai cập nhật đến gần như cùng lúc.",
  acts:[
    {fail:true, t:"Lỗi · khác thứ tự", beats:[
      {n:["$1010", null, "$1100"], s:["+1% lãi trước", "", "+$100 trước"], p:[[0, "+1% lãi", "dark", 0], [2, "+$100", "dark", 0]],
       cap:`Nhân viên ở NY cộng <b>1% lãi</b>; khách ở SF <b>gửi $100</b>. Mỗi bản sao làm cập nhật của mình trước.`},
      {m:[[0, 2, "1%"], [2, 0, "+100"]], cap:`Rồi mỗi bên gửi cập nhật của mình cho bên kia.`},
      {n:[{t:"$1110", pal:"rose", hl:"red"}, null, {t:"$1111", pal:"rose", hl:"red"}], s:["1000·1.01 + 100", "", "(1000 + 100)·1.01"],
       p:[[1, "hai bản sao lệch nhau $1", "red", 0]],
       cap:`Thứ tự áp dụng khác nhau nên NY còn <b>$1110</b>, SF còn <b>$1111</b>. Không ai sai một mình, nhưng hai bản sao không còn giống nhau.`}]},
    {fix:true, t:"Cách 1 · multicast", n0:["$1000", "WAN", "$1000"], s0:["xếp (ts, id)", "", "xếp (ts, id)"], beats:[
      {m:[[0, 2, "1%·5"], [2, 0, "+100·4"]], p:[[0, "(5, NY) 1%", "dark", 0], [2, "(4, SF) +100", "dark", 0]],
       cap:`Mỗi cập nhật mang <b>timestamp Lamport</b> và được gửi cho mọi bản sao, kể cả chính mình. Mỗi bên xếp vào hàng đợi theo (ts, id).`},
      {m:[[0, 2, "ack"], [2, 0, "ack"]], cap:`Mỗi bên gửi xác nhận (ack). Chỉ áp dụng tin đầu hàng khi <b>mọi bên</b> đã xác nhận nó.`},
      {n:[{t:"$1111", pal:"green"}, null, {t:"$1111", pal:"green"}], s:["+100 rồi 1%", "", "+100 rồi 1%"], p:[[1, "cùng thứ tự, cùng số", "green", 0]],
       cap:`Cả hai áp dụng (4, SF) rồi (5, NY): cùng ra <b>$1111</b>. Cái giá: mỗi cập nhật cần nhận ack của mọi bên, một bên chậm hay chết là cả nhóm đứng.`}]},
    {fix:true, t:"Cách 2 · nút xếp thứ tự", n0:["$1000", {t:"xếp", pal:"amber"}, "$1000"], s0:["", "", ""], beats:[
      {m:[[0, 1, "1%"], [2, 1, "+100"]], cap:`Mọi cập nhật gửi về một nút <b>xếp thứ tự</b> (sequencer), thường là leader.`},
      {m:[[1, 0, "#1 #2"], [1, 2, "#1 #2"]], p:[[1, "#1 +100, #2 1%", "dark", 0]], cap:`Nút này gán số thứ tự liên tục rồi phát cho mọi bản sao.`},
      {n:[{t:"$1111", pal:"green"}, null, {t:"$1111", pal:"green"}],
       cap:`Mọi bản sao áp dụng theo số thứ tự nên giống nhau. Cái giá: mọi cập nhật đi qua một nút, nút đó là nút cổ chai và khi nó chết phải chọn nút mới (Chương 11).`}]},
  ],
});

/* =====================================================================
   3.4 Vector clock
   ===================================================================== */
const sceneVector = () => row({
  names:["P1", "P2", "P3"], n0:["0,0,0", "0,0,0", "0,0,0"], s0:["ô 1 là của P1", "ô 2 là của P2", "ô 3 là của P3"],
  idleTitle:"Mỗi nút giữ một vector",
  idle:"Đồng hồ Lamport không cho biết hai sự kiện có <b>đồng thời</b> hay không. Vector clock thì có: mỗi nút đếm riêng, và nhớ số đếm của nút khác mà nó biết.",
  acts:[
    {t:"Cập nhật vector", beats:[
      {n:["1,0,0"], p:[[0, "sự kiện a", "dark", 0]], cap:`P1 có một sự kiện: tăng ô của chính mình. V(a) = (1,0,0).`},
      {n:[null, "1,1,0"], m:[[0, 1, "1,0,0"]], p:[[1, "nhận: lấy max, +1 ô mình", "dark"]],
       cap:`P1 gửi kèm vector. P2 nhận: lấy <b>max từng ô</b> rồi tăng ô của mình: (1,1,0).`},
      {n:[null, null, "0,0,1"], p:[[2, "sự kiện c", "dark", 0]], cap:`Cùng lúc, P3 có sự kiện c không liên quan: (0,0,1).`}]},
    {t:"So sánh hai vector", beats:[
      {p:[[1, "a → b", "green", 0]],
       cap:`V(a) ≤ V(b) ở mọi ô và khác nhau ở ít nhất một ô, nên a <b>xảy ra trước</b> b.`},
      {n:[null, {t:"1,1,0", pal:"amber"}, {t:"0,0,1", pal:"amber"}], p:[[1, "b và c: đồng thời", "amber", 0]],
       cap:`(1,1,0) và (0,0,1): mỗi bên lớn hơn ở một ô khác nhau. Không bên nào trước, nên b và c <b>đồng thời</b>.`},
      {n:[null, "1,1,0", {t:"1,1,2", pal:"green"}], m:[[1, 2, "1,1,0"]], p:[[2, "giờ c' sau cả a và b", "green"]],
       cap:`P2 gửi cho P3. P3 lấy max rồi tăng: (1,1,2). Sự kiện mới này đứng sau cả a và b.`}]},
  ],
});

const sceneVectorFail = () => row({
  names:["Khách 1", "Bản sao", "Khách 2"], n0:["giỏ", "[ ]", "giỏ"], s0:["", "giỏ hàng", ""],
  idleTitle:"Hai người, một giỏ hàng", tick: 3100,
  idle:"Hai thiết bị cùng sửa một giỏ hàng gần như cùng lúc. Nếu chỉ giữ một bản, một món sẽ mất.",
  acts:[
    {fail:true, t:"Lỗi 1 · ghi bị đè", beats:[
      {m:[[0, 1, "sữa"], [2, 1, "trứng"]], cap:`Khách 1 thêm <b>sữa</b>, Khách 2 thêm <b>trứng</b>, cả hai dựa trên giỏ rỗng.`},
      {n:[null, {t:"[trứng]", pal:"rose", hl:"red"}], p:[[1, "giữ một bản: mất sữa", "red", 0]],
       cap:`Bản sao xếp theo timestamp và giữ một bản: <b>[trứng]</b>. Sữa biến mất, không ai được báo.`}]},
    {fail:true, t:"Lỗi 2 · vector phình to", n0:["giỏ", "1000 ô", "giỏ"], s0:["", "vector", ""], beats:[
      {n:[null, {t:"1000 ô", pal:"amber"}], p:[[1, "mỗi khách một ô", "amber", 0]],
       cap:`Nếu mỗi <b>khách</b> có một ô trong vector, vector phình theo số thiết bị từng ghi, và mang theo mọi bản ghi.`}]},
    {fix:true, t:"Cách 1 · giữ, rồi gộp", n0:["giỏ", "[ ]", "giỏ"], s0:["", "giỏ hàng", ""], beats:[
      {m:[[0, 1, "sữa"], [2, 1, "trứng"]], cap:`Mỗi lần ghi mang <b>version vector</b> của bản đã đọc.`},
      {n:[null, {t:"2 bản", pal:"amber"}], s:[null, "[sữa] | [trứng]"], p:[[1, "đồng thời: giữ cả hai", "amber", 0]],
       cap:`Hai vector đồng thời nên bản sao <b>giữ cả hai</b> (gọi là siblings) thay vì chọn một.`},
      {n:[null, {t:"2 món", pal:"green"}], s:[null, "sữa, trứng"], m:[[1, 0, "2 bản"]], p:[[0, "gộp: hợp hai giỏ", "green"]],
       cap:`Lần đọc sau nhận cả hai bản và <b>gộp</b> (với giỏ hàng là lấy hợp). Cái giá: ứng dụng phải tự viết hàm gộp, và món bị xoá cần dấu xoá (tombstone).`}]},
    {fix:true, t:"Cách 2 · ô theo bản sao", n0:["giỏ", "3 ô", "giỏ"], s0:["", "vector", ""], beats:[
      {n:[null, {t:"3 ô", pal:"green"}], p:[[1, "mỗi bản sao một ô", "green", 0]],
       cap:`Dùng <b>version vector</b> theo bản sao, không theo khách: vector chỉ dài bằng số bản sao (3 hoặc 5). Riak dùng dotted version vector cho việc này.`}]},
    {fix:true, t:"Cách 3 · CRDT tự gộp", n0:["giỏ", "[ ]", "giỏ"], s0:["", "CRDT", ""], beats:[
      {m:[[0, 1, "+sữa"], [2, 1, "+trứng"]], cap:`Lưu giỏ bằng một <b>CRDT</b>, ví dụ tập hợp cho thêm và xoá (OR-set).`},
      {n:[null, {t:"2 món", pal:"green"}], s:[null, "sữa, trứng"], p:[[1, "tự gộp, không cần hỏi", "green", 0]],
       cap:`Bản sao tự gộp theo luật của kiểu dữ liệu. Cái giá: chỉ có cho một số kiểu (bộ đếm, tập hợp, danh sách), và tốn thêm siêu dữ liệu.`}]},
  ],
});

/* =====================================================================
   3.5 Thứ tự nhân quả trong hệ dữ liệu
   ===================================================================== */
const sceneCausal = () => row({
  names:["Nút A", "Người xem", "Nút B"], n0:["A", "xem", "B"], s0:["", "", ""],
  idleTitle:"Trả lời trước câu hỏi?",
  idle:"Nhiều sự kiện không cần thứ tự. Nhưng nếu B <b>trả lời</b> A, ai cũng phải thấy câu hỏi trước câu trả lời.",
  acts:[
    {fail:true, t:"Vi phạm nhân quả", beats:[
      {m:[[0, 2, "hỏi"]], cap:`A đăng câu hỏi. B đọc được và đăng câu trả lời.`},
      {m:[[2, 1, "đáp"], [0, 1, "hỏi", "accent", 1]], p:[[1, "thấy đáp trước hỏi", "red"]],
       cap:`Người xem đọc từ hai bản sao có độ trễ khác nhau: thấy câu trả lời <b>trước</b> câu hỏi.`}]},
    {t:"Thứ tự bộ phận", beats:[
      {p:[[0, "a: thêm sữa", "dark", 0], [2, "b: đổi tên", "dark", 0]],
       cap:`Hai việc không liên quan xảy ra đồng thời thì <b>không cần</b> xếp. Thứ tự nhân quả chỉ là thứ tự bộ phận.`},
      {p:[[1, "chỉ xếp khi có liên hệ", "green", 0]], cap:`Chỉ những cặp có quan hệ xảy ra trước mới phải giữ thứ tự.`}]},
    {fix:true, t:"Lamport (đếm, id)", n0:["5", "xem", "3"], s0:["", "", ""], beats:[
      {n:["6"], m:[[0, 2, "hỏi·6"]], cap:`Mỗi thao tác mang <b>(bộ đếm, id nút)</b>. A ghi câu hỏi lúc 6.`},
      {n:[null, null, "7"], m:[[2, 1, "đáp·7"]], p:[[2, "max(3, 6) + 1 = 7", "dark", 0]], cap:`B đọc câu hỏi, đẩy bộ đếm lên 7, ghi câu trả lời lúc 7.`},
      {p:[[1, "hỏi 6, đáp 7 ✓", "green", 0]], cap:`Người xem xếp theo timestamp nên câu hỏi luôn đứng trước câu trả lời, không cần một leader chung.`}]},
  ],
});

const sceneCausalFail = () => row({
  names:["Nút A", "Kho tên", "Nút B"], n0:["A", "tên", "B"], s0:["", "", ""],
  idleTitle:"Đánh số, tên duy nhất", tick: 3100,
  idle:"Hai chỗ hay sai: tự sinh số theo cách không giữ nhân quả, và tưởng timestamp Lamport đủ để bảo đảm tên đăng nhập không trùng.",
  acts:[
    {fail:true, t:"Lỗi 1 · sinh số lẻ/chẵn", n0:["101", "kho", "8"], s0:["số lẻ, bận", "", "số chẵn, rảnh"], beats:[
      {m:[[0, 1, "#101"]], cap:`Để khỏi điều phối, A sinh số lẻ, B sinh số chẵn. A bận nên đã lên 101, B rảnh mới ở 8.`},
      {m:[[1, 2, "đọc"], [2, 1, "#10", "accent", 1]], p:[[1, "#10 xếp trước #101", "red"]],
       cap:`B đọc kết quả #101 rồi ghi một thao tác phụ thuộc nó, nhận số <b>#10</b>. Theo số thì thao tác sau đứng <b>trước</b>.`}]},
    {fail:true, t:"Lỗi 2 · tên bị trùng", n0:["4", "tên", "4"], s0:["người 1", "", "người 2"], beats:[
      {p:[[0, "đăng ký \"quan\"", "dark", 0], [2, "đăng ký \"quan\"", "dark", 0]],
       cap:`Hai người cùng đăng ký tên <b>quan</b> ở hai nút gần như cùng lúc.`},
      {n:["(5,A)", null, "(5,B)"], p:[[0, "OK ✓", "green", 0], [2, "OK ✓", "green", 0]],
       cap:`(5, A) &lt; (5, B) nên A thắng, nhưng A phải trả lời <b>ngay</b>, khi chưa biết B có yêu cầu trùng. Cả hai được báo thành công.`},
      {n:[null, {t:"trùng", pal:"rose", hl:"red"}], m:[[0, 1, "quan"], [2, 1, "quan"]], p:[[1, "hai tài khoản tên quan", "red"]],
       cap:`Timestamp chỉ phân thắng thua <b>sau khi</b> gom đủ mọi thao tác. Ràng buộc duy nhất cần biết ngay.`}]},
    {fix:true, t:"Cách 1 · Lamport", n0:["101", "kho", "8"], s0:["", "", ""], beats:[
      {m:[[1, 2, "#101"]], n:[null, null, "102"], p:[[2, "max(8, 101) + 1", "green", 0]],
       cap:`Thay số lẻ/chẵn bằng <b>(bộ đếm Lamport, id)</b>: B đọc #101 nên nhảy lên 102. Sửa được lỗi 1. Cái giá: số nhảy cóc, không liên tục.`}]},
    {fix:true, t:"Cách 2 · một nút quyết", n0:["A", {t:"\"quan\"", pal:"amber", size:13}, "B"], s0:["", "chủ khoá \"quan\"", ""], beats:[
      {m:[[0, 1, "quan"], [2, 1, "quan", "accent", 1]], p:[[1, "người 1 trước: OK", "green", 0]],
       cap:`Mọi yêu cầu cho tên "quan" đi về <b>một nút</b> phụ trách khoá đó (theo phân vùng). Nút này thấy yêu cầu theo một thứ tự thật.`},
      {m:[[1, 2, "trùng"]], p:[[2, "đã có người dùng", "amber", 1]],
       cap:`Người 2 bị từ chối ngay. Cái giá: nút đó là điểm nghẽn của khoá ấy, và chết thì phải chuyển sang nút khác an toàn.`}]},
    {fix:true, t:"Cách 3 · log thứ tự chung", n0:["A", "log chung", "B"], s0:["", "", ""], beats:[
      {m:[[0, 1, "quan"], [2, 1, "quan"]], cap:`Ghi yêu cầu vào một <b>log có thứ tự toàn phần</b> mà mọi nút đọc cùng thứ tự.`},
      {m:[[1, 0, "#1"], [1, 2, "#2"]], p:[[1, "#1 thắng, #2 bị từ chối", "green"]],
       cap:`Mỗi nút đọc log, thấy yêu cầu nào đến trước. Cái giá: cần đồng thuận để giữ log khi có lỗi (Chương 11, 12).`}]},
  ],
});

/* =====================================================================
   3.6 TrueTime và Hybrid Logical Clock
   ===================================================================== */
const sceneTrueTime = () => row({
  names:["Giao dịch T1", "Đồng hồ GPS", "Giao dịch T2"], n0:["T1", "GPS", "T2"], s0:["", "", ""],
  idleTitle:"Giờ là một khoảng",
  idle:"Spanner không giả vờ biết giờ chính xác. API <b>TrueTime</b> trả về một khoảng [sớm nhất, muộn nhất] chắc chắn chứa giờ thật.",
  acts:[
    {t:"TT.now() trả về khoảng", beats:[
      {m:[[1, 0, "giờ"]], p:[[0, "[10, 17] ms", "dark"]],
       cap:`Mỗi trung tâm dữ liệu có máy thu GPS và đồng hồ nguyên tử. Sai số ε thường dưới <b>7 ms</b>.`}]},
    {t:"Commit-wait", beats:[
      {n:[{t:"s = 17", pal:"amber"}], p:[[0, "chọn s = muộn nhất", "amber", 0]],
       cap:`T1 chọn timestamp commit s = cận trên của khoảng: 17.`},
      {n:[{t:"chờ", pal:"amber"}], p:[[0, "chờ sớm nhất > 17", "amber", 0]],
       cap:`Rồi <b>chờ</b> cho tới khi TT.now().sớm nhất > 17: chắc chắn giờ thật đã qua s.`},
      {n:[{t:"xong", pal:"green"}, null, {t:"[19, 26]", size:12}], p:[[2, "mọi timestamp sau > 17", "green", 0]],
       cap:`Chỉ sau đó T1 mới báo xong. Giao dịch nào bắt đầu sau đó (T2) nhận khoảng ở sau 17, nên thứ tự timestamp khớp thứ tự thật.`}]},
    {t:"Hybrid Logical Clock", names:["Nút A", "Mạng", "Nút B"], n0:["100", "mạng", "105"], s0:["giờ máy", "", "giờ máy"], beats:[
      {m:[[2, 0, "105"]], cap:`HLC không cần GPS. Mỗi timestamp là (giờ vật lý, bộ đếm). B gửi tin mang 105.`},
      {n:[{t:"105·1", pal:"green"}], p:[[0, "nhảy lên 105", "green", 0]],
       cap:`A thấy timestamp lớn hơn giờ mình thì <b>đẩy tới</b> 105, tăng bộ đếm: 105·1. Giống Lamport, nhưng giá trị gần giờ thật. CockroachDB dùng cách này.`}]},
  ],
});

const sceneTrueTimeFail = () => row({
  names:["Nút A", "Mạng", "Nút B"], n0:["20", "mạng", "15"], s0:["giờ nhanh", "", "giờ chậm"],
  idleTitle:"Snapshot theo giờ máy", tick: 3100,
  idle:"Cơ sở dữ liệu phân tán đọc snapshot theo timestamp. Nếu timestamp lấy từ giờ máy lệch nhau, snapshot có thể thiếu dữ liệu vừa ghi.",
  acts:[
    {fail:true, t:"Lỗi · đọc không thấy", names:["Nút A", "Mạng", "Nút B"], n0:["20", "mạng", "15"], beats:[
      {n:[{t:"ts 20"}], s:["T1 ghi x = 1"], p:[[0, "T1 xong", "dark", 0]], cap:`T1 ghi x = 1 ở Nút A, commit với timestamp 20 (đồng hồ A nhanh).`},
      {n:[null, null, {t:"ts 15"}], s:[null, null, "T2 đọc snapshot"], p:[[2, "đọc ở ts 15", "dark", 0]],
       cap:`Người dùng thấy T1 xong rồi mới chạy T2 ở Nút B. Đồng hồ B chậm nên snapshot của T2 lấy timestamp 15.`},
      {n:[null, null, {t:"x = 0", pal:"rose", hl:"red"}], p:[[2, "15 < 20: mất x = 1", "red", 0]],
       cap:`Snapshot 15 không chứa bản ghi 20: T2 đọc <b>x = 0</b> dù chạy sau T1. Nhân quả bị vi phạm.`}]},
    {fix:true, t:"Cách 1 · commit-wait", names:["Nút A", "Đồng hồ GPS", "Nút B"], beats:[
      {n:[{t:"chờ ε", pal:"amber"}, "GPS", "ts 15"], p:[[0, "chờ hết sai số", "amber", 0]],
       cap:`Đồng hồ có cận sai số (TrueTime). T1 chờ hết khoảng bất định rồi mới báo xong.`},
      {n:[{t:"xong", pal:"green"}, null, {t:"x = 1", pal:"green"}], p:[[2, "T2 nhận ts > 20 ✓", "green", 0]],
       cap:`T2 bắt đầu sau đó nên chắc chắn nhận timestamp lớn hơn 20 và thấy x = 1. Cái giá: mỗi commit chờ thêm khoảng 2ε, và cần phần cứng GPS, đồng hồ nguyên tử.`}]},
    {fix:true, t:"Cách 2 · HLC", names:["Nút A", "Mạng", "Nút B"], n0:["ts 20", "mạng", "15"], s0:["đã ghi x = 1", "", "giờ chậm"], beats:[
      {m:[[0, 2, "@20"]], cap:`Mọi tin giữa các nút mang timestamp HLC. Khi người dùng chuyển từ T1 sang T2, timestamp 20 đi theo.`},
      {n:[null, null, {t:"20·1", pal:"green"}], p:[[2, "đẩy lên 20·1: thấy x = 1", "green", 0]],
       cap:`B đẩy HLC của mình lên 20·1 trước khi đọc, nên snapshot chứa x = 1. Cái giá: chỉ đúng khi timestamp được chuyển theo; nút chưa nhận tin vẫn phải xử lý vùng không chắc chắn bằng cách đọc lại.`}]},
    {fix:true, t:"Cách 3 · bộ cấp số", names:["Nút A", "Bộ cấp số", "Nút B"], n0:["A", {t:"TSO", pal:"amber"}, "B"], s0:["", "", ""], beats:[
      {m:[[0, 1, "xin"]], n:[null, "21"], p:[[0, "T1 nhận ts 21", "dark", 1]],
       cap:`Bỏ giờ máy: mọi giao dịch xin timestamp từ <b>một bộ cấp số</b> tăng dần (như bộ tạo ID một nút).`},
      {m:[[2, 1, "xin"]], n:[null, "22", {t:"x = 1", pal:"green"}], p:[[2, "T2 nhận ts 22 > 21 ✓", "green", 1]],
       cap:`T2 xin sau nên luôn nhận số lớn hơn. Cái giá: thêm một lượt đi về cho mỗi giao dịch, và bộ cấp số là điểm nghẽn cần sao lưu.`}]},
  ],
});

/* =====================================================================
   3.7 Snapshot toàn cục (Chandy–Lamport)
   ===================================================================== */
const sceneSnap = () => row({
  names:["P1", "P2", "P3"], n0:["100", "100", "100"], s0:["", "", ""],
  idleTitle:"Chụp cả hệ thống", seg: 720,
  idle:"Ba tiến trình chuyển tiền cho nhau, tổng luôn là <b>300</b>. Chụp trạng thái chung mà không dừng hệ thống: phải tính cả tiền <b>đang trên đường</b>.",
  acts:[
    {t:"Tiền đang trên đường", beats:[
      {n:[null, "80"], m:[[1, 0, "20"]], cap:`P2 chuyển 20 cho P1. Tin đang bay: P2 còn 80, P1 chưa nhận.`}]},
    {t:"Chandy–Lamport", beats:[
      {n:[{t:"100 ✎", pal:"amber"}], s:["đã ghi: 100"], m:[[0, 1, "◆", "dark", 1], [0, 2, "◆", "dark", 1]],
       cap:`P1 bắt đầu: <b>ghi trạng thái của mình</b> (100), rồi gửi <b>marker</b> ◆ trên mọi kênh ra.`},
      {n:["120"], s:["ghi kênh P2→P1: 20"], p:[[0, "ghi 20 vào kênh", "amber", 0]],
       cap:`Tin 20 tới P1 <b>sau</b> khi P1 đã ghi trạng thái nhưng <b>trước</b> marker từ P2: P1 ghi 20 là trạng thái của kênh P2→P1.`},
      {n:[null, {t:"80 ✎", pal:"amber"}, {t:"100 ✎", pal:"amber"}], s:[null, "đã ghi: 80", "đã ghi: 100"], m:[[1, 0, "◆", "dark", 1], [2, 1, "◆", "dark", 1]],
       cap:`P2, P3 nhận marker lần đầu: ghi trạng thái của mình (80, 100) và gửi marker tiếp.`},
      {n:[{t:"100", pal:"green"}, {t:"80", pal:"green"}, {t:"100", pal:"green"}], s:["100 + kênh 20", null, null], p:[[1, "tổng 300 ✓", "green", 0]],
       cap:`Marker từ P2 tới P1: dừng ghi kênh đó. Snapshot = 100 + 80 + 100 + <b>20 trên kênh</b> = 300. Hệ thống không dừng giây nào.`}]},
  ],
});

const sceneSnapFail = () => row({
  names:["P1", "P2", "P3"], n0:["100", "100", "100"], s0:["giờ nhanh", "giờ chậm", ""],
  idleTitle:"Chụp theo giờ mỗi máy", tick: 3100,
  idle:"Cách ngây thơ: mỗi máy tự ghi số dư lúc 12:00 theo đồng hồ của mình.",
  acts:[
    {fail:true, t:"Lỗi · chụp sai lát cắt", beats:[
      {n:[null, {t:"100 ✎", pal:"amber"}], s:[null, "ghi 100 lúc 12:00"], m:[[1, 0, "20", "accent", 1]],
       cap:`Đồng hồ P2 chậm: P2 ghi 100 lúc "12:00", rồi mới chuyển 20 cho P1.`},
      {n:[{t:"120 ✎", pal:"amber"}, "80", {t:"100 ✎", pal:"amber"}], s:["ghi 120 lúc 12:00", null, "ghi 100"],
       cap:`Đồng hồ P1 nhanh hơn nhưng tin tới trước khi P1 tới "12:00" của nó: P1 ghi 120.`},
      {n:[{t:"120", pal:"rose", hl:"red"}, {t:"100", pal:"rose", hl:"red"}], p:[[1, "120 + 100 + 100 = 320?", "red", 0]],
       cap:`Snapshot cộng ra <b>320</b>: tiền tự sinh ra. Snapshot có một tin "đã nhận" mà không có lần "gửi" tương ứng: nó không phải một lát cắt nhất quán.`}]},
    {fix:true, t:"Cách 1 · marker", beats:[
      {n:["100", "80", "100"], s:["", "", ""], m:[[0, 1, "◆", "dark"], [0, 2, "◆", "dark"]],
       cap:`Thay giờ máy bằng <b>marker</b> trên kênh: thứ tự gửi/nhận quyết định ai ghi trước, không phải đồng hồ.`},
      {n:[{t:"100", pal:"green"}, {t:"80", pal:"green"}, {t:"100", pal:"green"}], p:[[0, "tổng 300 ✓", "green", 0]],
       cap:`Ra đúng 300 như bước trước. Cái giá: cần kênh <b>FIFO</b>, thêm tin marker trên mọi kênh, và phải lưu tin trên kênh.`}]},
    {fix:true, t:"Cách 2 · dừng hệ thống", beats:[
      {n:[{t:"dừng", pal:"dark"}, {t:"dừng", pal:"dark"}, {t:"dừng", pal:"dark"}], p:[[1, "chờ kênh trống rồi ghi", "amber", 0]],
       cap:`Dừng mọi tiến trình, chờ hết tin trên đường, rồi ghi. Đơn giản và chắc chắn đúng.`},
      {n:[{t:"120", pal:"green"}, {t:"80", pal:"green"}, {t:"100", pal:"green"}], p:[[1, "= 300 ✓, nhưng đã dừng", "amber", 0]],
       cap:`Cái giá: hệ thống <b>ngừng phục vụ</b> trong lúc chụp, không dùng được cho hệ chạy liên tục.`}]},
    {fix:true, t:"Cách 3 · theo timestamp", s0:["", "", ""], beats:[
      {n:["v@18", "v@18", "v@18"], p:[[1, "đọc mọi bản ghi ≤ ts 18", "dark", 0]],
       cap:`Cơ sở dữ liệu nhiều phiên bản: mỗi thay đổi mang timestamp giữ nhân quả (mục 3.6). Snapshot là mọi phiên bản ≤ một timestamp.`},
      {n:[{t:"≤ 18", pal:"green"}, {t:"≤ 18", pal:"green"}, {t:"≤ 18", pal:"green"}], s:["nhất quán", "nhất quán", "nhất quán"],
       cap:`Không cần marker hay dừng hệ thống. Cái giá: timestamp phải giữ nhân quả (TrueTime, HLC hoặc bộ cấp số), và phải giữ phiên bản cũ.`}]},
  ],
});

/* =====================================================================
   Câu hỏi ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["make không dịch lại file vừa sửa. Nguyên nhân hợp lý nhất?", ["Ổ đĩa đầy", "Đồng hồ máy soạn chậm hơn máy dịch, nên file .c mới sửa mang giờ cũ hơn file .o", "make bị lỗi bộ nhớ đệm"], 1, "make so giờ sửa đổi giữa hai máy. Chỉ cần lệch một chút là quyết định sai (DS §6.1)."],
    ["Muốn đo một việc chạy bao lâu trên một máy, nên đọc đồng hồ nào?", ["Đồng hồ giờ (time-of-day)", "Đồng hồ đơn điệu (monotonic)", "Giờ của máy chủ NTP"], 1, "Đồng hồ giờ có thể bị NTP đặt lùi; đồng hồ đơn điệu không bao giờ chạy lùi (DDIA ch.8, Monotonic Versus Time-of-Day Clocks)."],
    ["Với last write wins dùng giờ máy, chuyện gì có thể xảy ra khi đồng hồ một nút chậm?", ["Ghi bị chậm lại", "Một lần ghi đến sau bị bỏ mà không báo lỗi", "Cụm từ chối mọi lần ghi"], 1, "Lần ghi sau mang timestamp nhỏ hơn nên thua (DDIA Hình 8-3)."],
    ["Fencing token ngăn được lỗi gì?", ["Mất gói tin", "Leader cũ tỉnh dậy sau khi bị dừng và ghi đè leader mới", "Đồng hồ trôi"], 1, "Kho từ chối token nhỏ hơn token lớn nhất đã thấy (DDIA ch.8, Fencing tokens)."],
    ["Theo quy tắc Lamport, P2 đang ở 56 nhận tin mang 60. P2 đặt bộ đếm thành?", ["57", "60", "61"], 2, "max(56, 60) + 1 = 61 (DS §6.2.1, Hình 6-9)."],
    ["C(a) < C(b) theo đồng hồ Lamport. Kết luận nào đúng?", ["a chắc chắn xảy ra trước b", "b không xảy ra trước a, nhưng a và b có thể đồng thời", "a và b đồng thời"], 1, "Lamport chỉ bảo đảm chiều a → b ⇒ C(a) < C(b). Muốn phát hiện đồng thời phải dùng vector clock (DS §6.2.2)."],
    ["V(b) = (1,1,0), V(c) = (0,0,1). Quan hệ giữa b và c?", ["b → c", "c → b", "Đồng thời"], 2, "Mỗi vector lớn hơn ở một ô khác nhau nên không bên nào đứng trước (DS §6.2.2; DDIA ch.5, Detecting Concurrent Writes)."],
    ["Vì sao timestamp Lamport không đủ để bảo đảm tên đăng nhập không trùng?", ["Vì timestamp quá lớn", "Vì phải gom đủ mọi thao tác mới biết ai thắng, trong khi phải trả lời người dùng ngay", "Vì Lamport không xếp được thứ tự toàn phần"], 1, "Thứ tự toàn phần chỉ biết được sau cùng; ràng buộc duy nhất cần biết ngay (DDIA ch.9, Timestamp ordering is not sufficient)."],
    ["Snapshot theo giờ của mỗi máy ra tổng 320 thay vì 300. Vì sao?", ["Có máy bị hack", "Snapshot có một tin đã nhận mà không có lần gửi tương ứng: không phải lát cắt nhất quán", "Làm tròn số"], 1, "Lát cắt nhất quán không được chứa sự kiện nhận mà thiếu sự kiện gửi (DS §8.6.1). Chandy–Lamport dùng marker để có lát cắt như vậy."],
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
   Nguồn: DS = Tanenbaum & van Steen 2e (trang PDF), DDIA = Kleppmann ấn bản 1
   (bản Việt là ấn bản 2: Ch.5 → Ch.6, Ch.8 → Ch.9, Ch.9 → Ch.10), DBI = Petrov.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
/* Mục chỉ có ở bản Việt (DDIA ấn bản 2), bản gốc ấn bản 1 không có. */
const viOnly = (page, label, ch) => `<div class="srcrow"><a class="src" target="_blank" rel="noopener" href="${href(BOOKS.DDIA.mono, page)}">📖 ${BOOKS.DDIA.name} · ${label} <span>tr.${page}</span></a><div class="vi-row"><span class="vi-link off">Bản gốc (ấn bản 1): không có mục này</span><span class="vi-link off">Link trên là bản Việt (ấn bản 2, ${ch})</span></div></div>`;

const STEPS = [
 { short:"Đồng hồ vật lý", tag:"3.1 Khái niệm", cls:"", title:"Đồng hồ trôi, NTP và Berkeley",
   scene: sceneSync,
   body:`<p>Mỗi máy có một bộ dao động thạch anh đếm tích. Không có hai bộ nào chạy cùng tốc độ:</p>
     <ul><li><b>Tốc độ trôi</b> (drift) cỡ 10⁻⁵, tức gần 1 giây mỗi 11,6 ngày. <b>Độ lệch</b> (skew) là hiệu giữa hai đồng hồ lúc đọc.</li>
       <li><b>UTC</b> là giờ chuẩn; máy thu GPS hay đồng hồ nguyên tử cho giờ gần UTC nhất.</li>
       <li><b>NTP / Cristian</b>: hỏi máy chủ giờ, ghi bốn mốc T1–T4, ước lượng độ lệch θ = ((T2−T1) + (T3−T4))/2 và độ trễ δ.</li>
       <li><b>Berkeley</b>: không ai có giờ chuẩn, tiến trình điều phối lấy trung bình rồi bảo mỗi máy chỉnh bao nhiêu.</li></ul>`
     + note("insight", `<b>Khớp với nhau hay khớp với giờ thật.</b> Berkeley chỉ cần các máy khớp nhau. Nhiều bài toán chỉ cần thế, và Chương này sẽ đi tới chỗ không cần cả giờ thật lẫn giờ khớp: chỉ cần <b>thứ tự</b>.`),
   src:[["DS",252,"§6.1.1 Physical Clocks"],["DS",257,"§6.1.3 Clock Synchronization Algorithms"],["DS",259,"§6.1.3 Network Time Protocol"],["DS",260,"§6.1.3 The Berkeley Algorithm"],["DDIA",311,"Ch.8 Clock Synchronization and Accuracy",{vi:401, viLabel:"Ch.9"}]] },

 { short:"Lỗi: lệch giờ", tag:"3.1 Lỗi và cách sửa", cls:"fail", title:"Lệch giờ làm hỏng make, đồng hồ nhảy lùi",
   scene: sceneSyncFail,
   body: failBody({
     sym:`make không dịch lại file vừa sửa; một phép đo thời gian ra số âm; hạn chờ không bao giờ hết hoặc hết ngay.`,
     cause:`Hai máy so giờ của nhau trong khi đồng hồ lệch nhau. Và khi NTP thấy đồng hồ chạy nhanh, cách đơn giản nhất là <b>đặt lùi</b>, khiến mọi phép đo dựa trên đồng hồ giờ trên cùng một máy cũng sai.`,
     fixes:[["Chỉnh dần, không nhảy", `làm đồng hồ đi chậm hoặc nhanh hơn một chút (9 ms thay vì 10 ms mỗi ngắt) cho tới khi khớp.`, `trong lúc chỉnh, đồng hồ lệch giờ thật một ít; độ lệch lớn thì chỉnh rất lâu.`],
            ["Đồng hồ đơn điệu để đo khoảng", `dùng clock_gettime(CLOCK_MONOTONIC) hay System.nanoTime() cho hạn chờ và đo thời gian.`, `giá trị không so được giữa hai máy, chỉ có nghĩa trong một máy.`],
            ["Theo dõi độ lệch, loại máy lệch quá", `đo độ lệch liên tục, máy nào lệch quá ngưỡng thì loại khỏi cụm.`, `phải có hệ thống giám sát, và mất một máy.`]] }),
   src:[["DS",251,"§6.1 Clock Synchronization (ví dụ make)"],["DS",259,"§6.1.3 (không cho đồng hồ chạy lùi)"],["DDIA",310,"Ch.8 Monotonic Versus Time-of-Day Clocks",{vi:399, viLabel:"Ch.9"}],["DDIA",313,"Ch.8 Relying on Synchronized Clocks",{vi:403, viLabel:"Ch.9"}]] },

 { short:"Đồng hồ không tin được", tag:"3.2 Mô hình", cls:"deep", title:"Khoảng tin cậy, lease và tiến trình bị dừng",
   scene: sceneClocks,
   body:`<p>Kleppmann tách hai câu hỏi: đồng hồ <b>sai bao nhiêu</b>, và chương trình <b>có biết</b> là nó sai không.</p>
     <ul><li>Mỗi lần đọc giờ thực ra là một <b>khoảng tin cậy</b>, nhưng hầu hết API chỉ trả một số.</li>
       <li><b>Lease</b> (khoá có hạn) dựa vào đồng hồ của người giữ: "còn 10 giây".</li>
       <li>Giữa hai dòng code, tiến trình có thể bị <b>dừng</b> bất kỳ bao lâu: GC, máy ảo bị tạm ngưng, swap, ổ đĩa chậm, SIGSTOP.</li></ul>
     <p>Ghép ba điều đó lại: một nút có thể tin mình còn giữ khoá trong khi khoá đã thuộc về nút khác.</p>`
     + note("deep", `<b>Hệ thống thời gian thực.</b> Muốn bảo đảm phản hồi trong hạn phải có hệ điều hành thời gian thực, cấp phát bộ nhớ có giới hạn, không GC. Tốn kém, nên hầu hết hệ phân tán chấp nhận rằng tiến trình có thể bị dừng và thiết kế để vẫn đúng.`),
   src:[["DDIA",309,"Ch.8 Unreliable Clocks",{vi:398, viLabel:"Ch.9"}],["DDIA",315,"Ch.8 Clock readings have a confidence interval",{vi:406, viLabel:"Ch.9"}],["DDIA",317,"Ch.8 Process Pauses",{vi:408, viLabel:"Ch.9"}],["DBI",197,"Ch.8 Clocks and Time"]] },

 { short:"Lỗi: tin giờ máy", tag:"3.2 Lỗi và cách sửa", cls:"fail", title:"Mất ghi vì timestamp, hai leader vì GC",
   scene: sceneClocksFail,
   body: failBody({
     sym:`Một lần cập nhật "biến mất" không dấu vết; hoặc file trong kho bị hỏng vì hai nút cùng ghi, mỗi nút đều tin mình là leader.`,
     cause:`<b>Last write wins</b> chọn bản có timestamp lớn nhất, nhưng timestamp lấy từ đồng hồ của từng nút, nên lần ghi đến sau ở nút có giờ chậm sẽ thua. Còn lease thì hết hạn trong lúc người giữ bị dừng, và người giữ không có cách nào biết.`,
     fixes:[["Fencing token", `mỗi lần cấp lease kèm một số tăng dần; kho từ chối lần ghi có token nhỏ hơn token lớn nhất đã thấy.`, `kho phải tự kiểm token; mọi lần ghi phải mang token.`],
            ["Đồng hồ logic thay timestamp", `đánh số theo nhân quả (Lamport, version vector) để biết lần ghi nào thực sự đến sau.`, `phải mang số phiên bản theo dữ liệu; ghi đồng thời thì vẫn phải gộp.`],
            ["Báo trước GC, rút nút ra", `coi GC như một lần ngừng có kế hoạch: báo trước, ngừng nhận việc, nhả lease.`, `cần runtime hỗ trợ; không che được mọi kiểu dừng nên vẫn cần fencing.`]] }),
   src:[["DDIA",313,"Ch.8 Timestamps for ordering events (Hình 8-3)",{vi:403, viLabel:"Ch.9"}],["DDIA",323,"Ch.8 The leader and the lock",{vi:415, viLabel:"Ch.9"}],["DDIA",325,"Ch.8 Fencing tokens",{vi:418, viLabel:"Ch.9"}],["DDIA",321,"Ch.8 Limiting the impact of garbage collection",{vi:412, viLabel:"Ch.9"}]] },

 { short:"Lamport", tag:"3.3 Cơ chế", cls:"", title:"Xảy ra trước và đồng hồ Lamport",
   scene: sceneLamport,
   body:`<p>Lamport (1978) nhận ra: để xếp thứ tự sự kiện, không cần giờ thật, chỉ cần quan hệ <b>xảy ra trước</b> (a → b):</p>
     <ul><li>a và b trong cùng tiến trình, a làm trước: a → b.</li>
       <li>a là gửi một tin, b là nhận chính tin đó: a → b.</li>
       <li>Bắc cầu: a → b và b → c thì a → c. Không có quan hệ nào thì hai sự kiện là <b>đồng thời</b>.</li></ul>
     <p><b>Đồng hồ Lamport</b>: mỗi tiến trình giữ bộ đếm C; tăng trước mỗi sự kiện; tin gửi kèm C; khi nhận, đặt C = max(C, C_tin) + 1. Ghép thêm id tiến trình để có <b>thứ tự toàn phần</b>.</p>`
     + note("insight", `<b>Một chiều thôi.</b> a → b thì C(a) < C(b), nhưng C(a) < C(b) <b>không</b> nói a → b. Muốn biết hai sự kiện có đồng thời không thì cần vector clock (mục 3.4).`),
   src:[["DS",263,"§6.2.1 Lamport's Logical Clocks"],["DS",264,"Hình 6-9 (ba tiến trình, ba nhịp)"],["DS",265,"Hình 6-10 (vị trí đồng hồ trong middleware)"],["DDIA",367,"Ch.9 Lamport timestamps",{vi:466, viLabel:"Ch.10"}]] },

 { short:"Lỗi: lệch bản sao", tag:"3.3 Lỗi và cách sửa", cls:"fail", title:"Hai bản sao áp dụng khác thứ tự",
   scene: sceneLamportFail,
   body: failBody({
     sym:`Hai bản sao của cùng một tài khoản chênh nhau $1 dù đã nhận đủ cùng các cập nhật.`,
     cause:`Cộng $100 và cộng 1% lãi <b>không giao hoán</b>. Mỗi bản sao áp dụng cập nhật theo thứ tự tin tới, mà thứ tự tới mỗi nơi khác nhau.`,
     fixes:[["Multicast thứ tự toàn phần", `mỗi cập nhật mang timestamp Lamport, gửi cho mọi bản sao; mỗi bản sao xếp hàng theo (ts, id) và chỉ áp dụng tin đầu hàng khi mọi bên đã ack.`, `mỗi cập nhật tốn ack của mọi bên; một bên chậm hay chết là cả nhóm đứng.`],
            ["Một nút xếp thứ tự", `mọi cập nhật qua một sequencer (thường là leader) gán số liên tục.`, `nút cổ chai, và khi nó chết phải chọn lại một cách an toàn (Chương 11).`]] }),
   src:[["DS",266,"§6.2.1 Example: Totally Ordered Multicasting (Hình 6-11)"],["DDIA",370,"Ch.9 Total Order Broadcast",{vi:476, viLabel:"Ch.10"}]] },

 { short:"Vector clock", tag:"3.4 Cơ chế", cls:"", title:"Vector clock: phát hiện đồng thời",
   scene: sceneVector,
   body:`<p>Mỗi tiến trình Pi giữ vector VC_i với một ô cho mỗi tiến trình:</p>
     <ul><li>VC_i[i] đếm số sự kiện của chính Pi.</li>
       <li>VC_i[j] là số sự kiện của Pj mà Pi <b>biết</b> đã xảy ra.</li>
       <li>Gửi tin kèm vector; nhận tin thì lấy <b>max từng ô</b> rồi tăng ô của mình.</li></ul>
     <p>So sánh: V(a) ≤ V(b) ở mọi ô (và khác ở ít nhất một ô) thì a → b. Không bên nào ≤ bên nào thì a và b <b>đồng thời</b>.</p>`
     + note("deep", `<b>Version vector.</b> Trong cơ sở dữ liệu nhiều leader hay không leader, vector được gắn vào <b>dữ liệu</b> thay vì tiến trình, mỗi bản sao một ô. Kleppmann dùng nó để phát hiện ghi đồng thời; Petrov mô tả cách Dynamo-style store dùng nó.`),
   src:[["DS",267,"§6.2.2 Vector Clocks"],["DS",269,"§6.2.2 Enforcing Causal Communication"],["DDIA",206,"Ch.5 Detecting Concurrent Writes",{vi:269, viLabel:"Ch.6"}],["DDIA",213,"Ch.5 Version vectors",{vi:274, viLabel:"Ch.6"}],["DBI",253,"Ch.12 Vector clocks"]] },

 { short:"Lỗi: ghi bị đè", tag:"3.4 Lỗi và cách sửa", cls:"fail", title:"Ghi đồng thời bị đè mất",
   scene: sceneVectorFail,
   body: failBody({
     sym:`Món hàng vừa thêm vào giỏ biến mất; hoặc kích thước siêu dữ liệu cứ phình ra theo số thiết bị từng ghi.`,
     cause:`Hai lần ghi <b>đồng thời</b> không có thứ tự tự nhiên. Chọn một bằng timestamp là vứt lần kia. Còn nếu vector có một ô cho mỗi khách thì số ô tăng không giới hạn.`,
     fixes:[["Giữ cả hai bản, gộp khi đọc", `bản sao giữ mọi bản đồng thời (siblings); lần đọc sau gộp rồi ghi lại kèm vector đã gộp.`, `ứng dụng tự viết hàm gộp; phần bị xoá cần dấu xoá (tombstone).`],
            ["Một ô cho mỗi bản sao", `version vector theo bản sao, không theo khách (dotted version vector của Riak).`, `cài khó hơn một chút, nhưng vector chỉ dài bằng số bản sao.`],
            ["Kiểu dữ liệu tự gộp (CRDT)", `dùng tập hợp, bộ đếm, danh sách có luật gộp tự động.`, `chỉ có cho một số kiểu dữ liệu và tốn thêm siêu dữ liệu.`]] }),
   src:[["DDIA",208,"Ch.5 Last write wins (discarding concurrent writes)",{vi:254, viLabel:"Ch.6"}],["DDIA",212,"Ch.5 Merging concurrently written values",{vi:273, viLabel:"Ch.6"}],["DDIA",213,"Ch.5 Version vectors",{vi:274, viLabel:"Ch.6"}],["DDIA",196,"Ch.5 Automatic Conflict Resolution (CRDT)",{vi:257, viLabel:"Ch.6"}]] },

 { short:"Thứ tự nhân quả", tag:"3.5 Mô hình", cls:"deep", title:"Nhân quả: thứ tự bộ phận đủ dùng",
   scene: sceneCausal,
   body:`<p>Kleppmann chỉ ra rằng phần lớn những gì ta muốn khi nói "thứ tự" thực ra là <b>nhân quả</b>: câu trả lời sau câu hỏi, đọc thấy bản đã ghi, snapshot nhất quán.</p>
     <ul><li>Nhân quả là <b>thứ tự bộ phận</b>: hai việc đồng thời không cần xếp.</li>
       <li><b>Tuyến tính hoá</b> (linearizability, Chương 9) mạnh hơn: xếp mọi thao tác thành một đường, nên kéo theo nhân quả, nhưng tốn hơn nhiều.</li>
       <li><b>Timestamp Lamport</b> (bộ đếm, id) cho một thứ tự toàn phần nhất quán với nhân quả, không cần leader.</li></ul>`
     + note("insight", `<b>Nhân quả nhất quán</b> là mô hình mạnh nhất mà vẫn chạy được khi mạng bị chia cắt. Đó là lý do nó đáng học kỹ (DDIA ch.9).`),
   src:[["DDIA",361,"Ch.9 Ordering Guarantees",{vi:462, viLabel:"Ch.10"}],["DDIA",367,"Ch.9 Lamport timestamps",{vi:466, viLabel:"Ch.10"}],["DS",269,"§6.2.2 Enforcing Causal Communication"]] },

 { short:"Lỗi: số sai thứ tự", tag:"3.5 Lỗi và cách sửa", cls:"fail", title:"Sinh số sai nhân quả, tên đăng nhập bị trùng",
   scene: sceneCausalFail,
   body: failBody({
     sym:`Thao tác sau mang số nhỏ hơn thao tác trước; hai tài khoản cùng tên dù hệ thống "có kiểm trùng".`,
     cause:`Các cách sinh số không điều phối (số lẻ/chẵn mỗi nút, timestamp giờ máy, dải số cấp trước) không giữ nhân quả. Còn timestamp Lamport giữ nhân quả nhưng chỉ cho biết ai thắng <b>sau khi</b> đã gom đủ mọi thao tác, trong khi kiểm trùng cần trả lời ngay.`,
     fixes:[["Timestamp Lamport", `thay số lẻ/chẵn bằng (bộ đếm Lamport, id nút); đọc thấy số nào thì nhảy lên trên số đó.`, `số không liên tục; vẫn không đủ cho ràng buộc duy nhất.`],
            ["Một nút quyết theo khoá", `mọi yêu cầu cho cùng một tên đi về một nút (theo phân vùng) và nút đó quyết theo thứ tự nó thấy.`, `nút đó là điểm nghẽn của khoá ấy, chuyển giao khi nó chết phải an toàn.`],
            ["Quảng bá thứ tự toàn phần", `ghi mọi yêu cầu vào một log có thứ tự chung; mọi nút đọc log và đồng ý ai đến trước.`, `cần đồng thuận để giữ log khi có lỗi (Chương 11, 12).`]] }),
   src:[["DDIA",366,"Ch.9 Noncausal sequence number generators",{vi:464, viLabel:"Ch.10"}],["DDIA",369,"Ch.9 Timestamp ordering is not sufficient",{vi:468, viLabel:"Ch.10"}],["DDIA",370,"Ch.9 Total Order Broadcast",{vi:476, viLabel:"Ch.10"}]] },

 { short:"TrueTime, HLC", tag:"3.6 Cơ chế", cls:"", title:"TrueTime và Hybrid Logical Clock",
   scene: sceneTrueTime,
   body:`<p>Hai cách đưa giờ thật trở lại mà vẫn giữ thứ tự:</p>
     <ul><li><b>TrueTime</b> (Google Spanner): TT.now() trả khoảng [sớm nhất, muộn nhất] chắc chắn chứa giờ thật. Giao dịch lấy cận trên làm timestamp rồi <b>chờ</b> (commit-wait) cho tới khi cận dưới vượt qua nó. Sai số ε được giữ dưới khoảng 7 ms nhờ GPS và đồng hồ nguyên tử ở mỗi trung tâm dữ liệu.</li>
       <li><b>Hybrid Logical Clock</b>: timestamp = (giờ vật lý, bộ đếm). Thấy timestamp lớn hơn thì nhảy lên như Lamport. Giá trị luôn gần giờ thật. CockroachDB, YugabyteDB dùng cách này.</li></ul>`
     + note("deep", `<b>Vì sao phải chờ.</b> Hai khoảng tin cậy chồng lên nhau thì không biết cái nào trước. Chờ hết khoảng là cách biến "không chắc" thành "chắc chắn" bằng độ trễ, nên Google phải giảm ε càng nhiều càng tốt.`),
   src:[["DDIA",316,"Ch.8 Synchronized clocks for global snapshots",{vi:407, viLabel:"Ch.9"}],["DBI",289,"Ch.13 Distributed Transactions with Spanner (TrueTime)"],["DS",255,"§6.1.2 Global Positioning System"]],
   extra: viOnly(467, "Hybrid logical clocks", "Ch.10") },

 { short:"Lỗi: snapshot thiếu", tag:"3.6 Lỗi và cách sửa", cls:"fail", title:"Đọc sau mà không thấy dữ liệu vừa ghi",
   scene: sceneTrueTimeFail,
   body: failBody({
     sym:`Người dùng lưu xong, mở trang khác (chạy ở máy khác) thì không thấy thay đổi vừa lưu.`,
     cause:`Snapshot đọc theo timestamp, timestamp lại lấy từ giờ của từng máy. Máy ghi chạy nhanh, máy đọc chạy chậm: giao dịch đọc chạy sau nhưng nhận timestamp nhỏ hơn giao dịch ghi.`,
     fixes:[["Commit-wait", `đồng hồ có cận sai số; giao dịch ghi chờ hết khoảng bất định rồi mới báo xong.`, `mỗi commit chờ thêm khoảng 2ε; cần GPS và đồng hồ nguyên tử.`],
            ["Hybrid Logical Clock", `timestamp đi theo tin nhắn; máy đọc đẩy đồng hồ của mình lên trước khi đọc.`, `chỉ đúng khi timestamp được chuyển theo; còn lại phải xử lý vùng không chắc chắn bằng cách đọc lại.`],
            ["Một bộ cấp timestamp", `mọi giao dịch xin số từ một bộ cấp số tăng dần (kiểu timestamp oracle của TiDB, Percolator).`, `thêm một lượt đi về mỗi giao dịch; bộ cấp số là điểm nghẽn cần sao lưu.`]] }),
   src:[["DDIA",316,"Ch.8 Synchronized clocks for global snapshots",{vi:407, viLabel:"Ch.9"}],["DDIA",369,"Ch.9 Timestamp ordering is not sufficient",{vi:468, viLabel:"Ch.10"}],["DBI",289,"Ch.13 Spanner"]],
   extra: viOnly(467, "Hybrid logical clocks", "Ch.10") },

 { short:"Snapshot toàn cục", tag:"3.7 Cơ chế", cls:"", title:"Snapshot toàn cục: Chandy–Lamport",
   scene: sceneSnap,
   body:`<p>Muốn chụp trạng thái của cả hệ thống (để làm checkpoint, phát hiện deadlock, kiểm tra tổng tiền) mà không dừng nó, ta cần một <b>lát cắt nhất quán</b>: nếu lát cắt chứa lần nhận một tin thì phải chứa cả lần gửi tin đó.</p>
     <p>Thuật toán <b>Chandy–Lamport</b> (1985), giả sử kênh FIFO:</p>
     <ul><li>Người khởi tạo ghi trạng thái của mình rồi gửi <b>marker</b> trên mọi kênh ra.</li>
       <li>Lần đầu nhận marker: ghi trạng thái của mình, ghi kênh vừa nhận là rỗng, gửi marker tiếp.</li>
       <li>Đã ghi rồi mà nhận tin thường trên một kênh chưa có marker: tin đó thuộc về <b>trạng thái của kênh</b>.</li>
       <li>Mỗi tiến trình xong khi đã nhận marker trên mọi kênh vào.</li></ul>`
     + note("deep", `<b>Nguồn.</b> DS (§8.6) định nghĩa lát cắt nhất quán và checkpoint phối hợp; các sách trong kho không trình bày từng bước Chandy–Lamport. Phần thuật toán ở đây theo bài báo gốc "Distributed Snapshots" (Chandy và Lamport, 1985).`),
   src:[["DS",382,"§8.6.1 Checkpointing (lát cắt nhất quán)"],["DS",385,"§8.6.2 Coordinated Checkpointing"]] },

 { short:"Lỗi: snapshot sai", tag:"3.7 Lỗi và cách sửa", cls:"fail", title:"Snapshot theo giờ máy ra tổng sai",
   scene: sceneSnapFail,
   body: failBody({
     sym:`Bản chụp cho tổng tiền 320 trong hệ chỉ có 300; khôi phục từ bản chụp thì có tin được nhận hai lần hoặc chưa từng được gửi.`,
     cause:`Mỗi máy tự chụp lúc "12:00" theo đồng hồ của mình, nên lát cắt có thể chứa lần <b>nhận</b> một tin mà không chứa lần <b>gửi</b> nó. Đó không phải trạng thái hệ thống từng đi qua.`,
     fixes:[["Marker Chandy–Lamport", `để thứ tự gửi/nhận marker quyết định ai chụp lúc nào, và ghi cả tin trên kênh.`, `cần kênh FIFO, thêm tin marker trên mọi kênh, phải lưu tin trên kênh.`],
            ["Dừng cả hệ thống", `dừng mọi tiến trình, chờ hết tin trên đường, rồi chụp.`, `hệ thống ngừng phục vụ trong lúc chụp.`],
            ["Snapshot theo timestamp", `cơ sở dữ liệu nhiều phiên bản đọc mọi bản ghi ≤ một timestamp giữ nhân quả.`, `cần TrueTime, HLC hoặc bộ cấp số; phải giữ phiên bản cũ.`]] }),
   src:[["DS",382,"§8.6.1 Checkpointing (lát cắt không nhất quán)"],["DS",385,"§8.6.2 Coordinated Checkpointing"],["DDIA",316,"Ch.8 Synchronized clocks for global snapshots",{vi:407, viLabel:"Ch.9"}]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 3",
   html: quizHTML,
   body:`<p>Chín câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Viết ba tiến trình Go hoặc Python gửi tin ngẫu nhiên cho nhau, mỗi tin kèm vector clock. In ra mọi cặp sự kiện đồng thời, rồi kiểm lại bằng tay với hình vẽ thời gian.`)
     + note("tip", `<b>Chương sau.</b> Chương 4 bàn về sao chép dữ liệu: leader và follower, độ trễ sao chép, và các lỗi đọc dữ liệu cũ mà chương này đã chuẩn bị công cụ để hiểu.`),
   src:[["DS",251,"Ch.6 Synchronization (cả chương)"],["DDIA",295,"Ch.8 The Trouble with Distributed Systems (cả chương)",{vi:384, viLabel:"Ch.9"}],["DDIA",361,"Ch.9 Ordering Guarantees",{vi:462, viLabel:"Ch.10"}]] },
];
const LEARN = [["Đồng hồ vật lý, NTP", 1], ["Đồng hồ không tin được", 3], ["Lamport, xảy ra trước", 5], ["Vector clock", 7], ["Thứ tự nhân quả", 9], ["TrueTime, HLC", 11], ["Snapshot toàn cục", 13]];
