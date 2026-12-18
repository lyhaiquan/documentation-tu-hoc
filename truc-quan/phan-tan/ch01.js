"use strict";
/* ch01.js: Chương 1, Nền tảng và mô hình hệ thống.
   Mỗi đơn vị kiến thức (1.1–1.7) là một bước có cảnh động; bước cuối là câu hỏi ôn tập.
   Cảnh theo cùng giao kèo với truc-quan/page-replacement.html:
   reset(), step() (sang nhịp sau, false nếu hết), ents(phase), caption(phase).
   Bố cục theo QA-RULES: khối đứng yên trên bệ, tin nhắn bay ở lớp fx, nhãn đặt ở vùng trống. */

/* ---------- Vật thể dùng chung ---------- */
const NW = 46, NH = 28;                       // nút (máy): rộng = sâu 46, cao 28
const node = (id, x, y, text, o = {}) => ({id, kind:"block", pos:[x, y, o.z ?? 0], w: o.w || NW, d: o.d || NW, h: o.h || NH, r:7,
  pal: o.pal || "cream", hl: o.hl || null, opacity: o.opacity,
  top:{text, size: o.size || 15, color: o.pal === "dark" ? "#f6efe8" : o.pal === "rose" ? "#5c2a23" : o.pal === "green" ? "#1f3a22" : o.pal === "accent" ? "#5a2410" : "#2a221d"}});
const pad = (id, x, y, w, d, o = {}) => ({id, kind:"block", ground:true, pos:[x, y, 0], w, d, h: o.h || 8, pal: o.pal || "pad", r: o.r ?? 7, opacity: o.opacity});
const label = (id, x, y, lines, o = {}) => ({id, kind:"label", ground:true, pos:[x, y, 0], anchor: o.anchor || "middle", valign: o.valign || "top", gap: o.gap || 18,
  lines: lines.map((l, i) => typeof l === "string" ? {text:l, size: i ? 13 : 15} : l)});
// tin nhắn: khối nhỏ bay ở lớp fx từ đỉnh nút này tới đỉnh nút kia
const crown = (n, dz = 14) => [n.pos[0] + (n.w - 18)/2, n.pos[1] + (n.d - 18)/2, (n.pos[2] || 0) + n.h + dz];
const msg = (id, from, to, text, pal = "accent", o = {}) => ({id, kind:"block", fx:true, from, pos:to, w:18, d:18, h:8, r:3, pal, opacity: o.opacity,
  top: text ? {text, size:12, color: pal === "rose" ? "#5c2a23" : pal === "green" ? "#1f3a22" : "#5a2410"} : undefined});
const mid = (a, b, t = .5) => a.map((v, i) => v + (b[i] - v) * t);
const pill = (id, at, text, tone = "accent", dz = 44) => ({id, kind:"pill", pos:[at[0], at[1], at[2] + dz], text, tone});
// đặt theo toạ độ màn hình: điểm (X, Y) trên sàn → [x, y] thế giới
const W = (X, Y) => [(X/C + 2*Y)/2, (2*Y - X/C)/2];

/* =====================================================================
   1.1 Hệ phân tán là gì: nhiều máy, một hệ thống
   ===================================================================== */
function sceneWhat(){
  const PX = 0, PY = 0, PW = 352, PD = 72;
  const sx = i => PX + 16 + i*82, SY = PY + 13;
  const C1 = node("c1", 70, 170, "Khách"), C2 = node("c2", 150, 110, "Khách 2");
  const S = i => ({pos:[sx(i), SY, 8], w:NW, d:NW, h:NH});
  const STORY = [
    {to:0, cap:`Khách gửi <b>GET /ảnh</b>. Middleware chọn S1 trả lời. Khách không biết máy nào phục vụ: <b>trong suốt về vị trí</b> và <b>truy cập</b>.`},
    {to:1, cap:`Lần sau S2 trả lời, vì ảnh được <b>nhân bản</b> trên nhiều máy. Khách vẫn thấy một dịch vụ duy nhất: <b>trong suốt về nhân bản</b>.`},
    {to:0, crash:2, cap:`S3 sập. Middleware chuyển yêu cầu sang S1: <b>che lỗi</b>. Sách nhấn mạnh che lỗi trọn vẹn là không thể, vì không phân biệt được máy chết với máy chậm.`},
    {to:1, both:true, cap:`Hai khách gửi cùng lúc tới cùng dữ liệu. Middleware xếp thứ tự để không ai thấy trạng thái nửa vời: <b>trong suốt về tương tranh</b>.`},
    {to:3, grow:true, cap:`Tải tăng thì <b>thêm máy S4</b> mà khách không phải đổi gì. Đây là mở rộng theo kích thước (scalability về size).`},
    {to:3, grow:true, cap:`S4 nhận việc ngay. Mở rộng khó hơn khi khách ở xa (độ trễ địa lý) và khi máy thuộc nhiều tổ chức (quản trị).`},
  ];
  let k = -1;
  return {
    reset(){ k = -1; }, step(){ if (k >= STORY.length - 1) return false; k++; return true; },
    ents(ph){
      const st = STORY[k] || {}, crashed = k >= 2, grown = k >= 4;
      const out = [pad("mw", PX, PY, PW, PD), label("tmw", ...W(40, -44), ["Middleware", "một hệ thống thống nhất"], {valign:"bottom"})];
      for (let i = 0; i < 4; i++){
        if (i === 3 && !grown) continue;
        const dead = i === 2 && crashed, busy = k >= 0 && (st.to === i) && ph === 0;
        out.push({...node("s" + i, sx(i), SY, "S" + (i + 1), {z:8, pal: dead ? "rose" : i === 3 ? "green" : "cream", hl: dead ? "red" : busy ? "accent" : null}), appear:"fade"});
      }
      out.push(C1, label("tc1", 70 + 23 + 52, 170 + 23 + 52, ["Khách"]));
      if (k === 3) out.push({...C2, appear:"fade"});
      if (k >= 0){
        const tgt = S(st.to), sTop = crown({pos:tgt.pos, w:NW, d:NW, h:NH});
        if (ph === 0){
          out.push(msg("rq" + k, crown(C1), sTop, "?"));
          if (st.both) out.push(msg("rq2" + k, crown(C2), sTop, "?"));
          if (st.crash !== undefined) out.push(pill("pc" + k, crown({pos:S(2).pos, w:NW, d:NW, h:NH}), "S3 sập", "red", 30));
        } else {
          out.push(msg("rp" + k, sTop, crown(C1), "✓", "green"));
          if (st.both) out.push(msg("rp2" + k, sTop, crown(C2), "✓", "green"));
        }
      }
      return out;
    },
    caption(){ return k < 0 ? "Ba máy độc lập, nối với nhau qua mạng. Middleware làm chúng trông như <b>một</b> hệ thống." : STORY[k].cap; },
  };
}

/* =====================================================================
   1.2 Ngụy biện và lỗi từng phần: A không phân biệt được sáu chuyện
   ===================================================================== */
function scenePartial(){
  const A = node("A", 0, 0, "A"), B = node("B", 250, 0, "B");
  const link = pad("link", 58, 6, 180, 34, {h:5});
  const CASES = [
    {k:"ok",    t:"Bình thường", cap:"Yêu cầu tới B, B xử lý, phản hồi về A. Mạng trông giống một lời gọi hàm, nhưng chỉ khi mọi thứ trơn tru."},
    {k:"lostRq",t:"Mất yêu cầu", cap:"Yêu cầu rơi giữa đường (cáp, switch, hàng đợi đầy). B không hề biết. A chỉ thấy <b>hết giờ</b>."},
    {k:"crash", t:"B sập", cap:"B đã sập. Yêu cầu tới nơi nhưng không ai xử lý. Từ phía A: vẫn chỉ là <b>hết giờ</b>."},
    {k:"lostRp",t:"Mất phản hồi", cap:"B <b>đã xử lý</b> (bộ đếm tăng) nhưng phản hồi rơi mất. A thấy hết giờ. Nếu A gửi lại, B có thể làm <b>hai lần</b>."},
    {k:"slow",  t:"B quá tải", cap:"B còn sống nhưng đang nghẽn (GC, hàng đợi dài). Phản hồi tới <b>sau</b> khi A đã bỏ cuộc."},
    {k:"part",  t:"Đứt mạng", cap:"Đường nối bị cắt (phân vùng). Cả A lẫn B vẫn chạy. A lại chỉ thấy <b>hết giờ</b>."},
  ];
  let k = -1;
  const aTop = crown(A), bTop = crown(B);
  return {
    phases: 3, seg: 700, tick: 2900,
    reset(){ k = -1; }, step(){ if (k >= CASES.length - 1) return false; k++; return true; },
    ents(ph){
      const c = CASES[k] || {k:"idle"};
      const bDead = c.k === "crash", cut = c.k === "part";
      const DID = ["ok", "lostRp", "slow"];
      const processed = CASES.slice(0, Math.max(0, k)).filter(x => DID.includes(x.k)).length + (DID.includes(c.k) && ph >= 1 ? 1 : 0);
      const out = [{...link, pal: cut ? "rose" : "pad"}, A, {...B, pal: bDead ? "rose" : c.k === "slow" ? "amber" : "cream", hl: bDead ? "red" : null}];
      out.push(label("tA", 23 + 58, 23 + 58, ["Nút A", "người gọi"]));
      out.push(label("tB", 250 + 23 + 58, 23 + 58, ["Nút B", `đã xử lý: ${processed}`]));
      out.push(label("tCase", ...W(235, -52), [{text: k < 0 ? "Sáu chuyện có thể xảy ra" : `${k + 1}/6 · ${c.t}`, size:15}], {valign:"bottom"}));
      if (k < 0) return out;
      const midP = mid(aTop, bTop);
      if (ph === 0){
        out.push(msg("rq" + k, aTop, cut || c.k === "lostRq" ? midP : mid(aTop, bTop, .82), "?"));
      } else if (ph === 1){
        if (c.k === "lostRq" || cut) out.push(msg("rq" + k, aTop, midP, "?", "rose", {opacity:0}), pill("px" + k, midP, cut ? "đứt mạng" : "mất gói", "red", 30));
        else if (c.k === "crash") out.push(msg("rq" + k, aTop, bTop, "?", "accent", {opacity:0}));
        else if (c.k === "slow") out.push(msg("rq" + k, aTop, bTop, "?"), pill("pq" + k, bTop, "xếp hàng…", "amber", 30));
        else out.push(msg("rp" + k, bTop, c.k === "lostRp" ? midP : mid(bTop, aTop, .82), "✓", "green"));
      } else {
        if (c.k === "ok") out.push(msg("rp" + k, bTop, aTop, "✓", "green", {opacity:0}), pill("pa" + k, aTop, "nhận được ✓", "green", 30));
        else {
          if (c.k === "lostRp") out.push(msg("rp" + k, bTop, midP, "✓", "rose", {opacity:0}));
          if (c.k === "slow") out.push(msg("rp" + k, bTop, midP, "✓", "green"));
          out.push(pill("pa" + k, aTop, "hết giờ: vì sao?", "red", 30));
        }
      }
      return out;
    },
    caption(ph){ return k < 0 ? "A gửi yêu cầu cho B qua mạng rồi chờ. Theo dõi xem A <b>thấy</b> gì trong từng chuyện." : CASES[k].cap; },
  };
}

/* =====================================================================
   1.3 Kiến trúc: tập trung, nhiều tầng, ngang hàng có cấu trúc
   ===================================================================== */
function sceneArch(){
  const MODES = [
    {name:"Client–server", n:3},
    {name:"Ba tầng", n:3},
    {name:"Ngang hàng (vòng Chord)", n:3},
  ];
  // vòng 6 peer: bán kính đủ để các khối cách nhau ≥ rộng + cao (R1)
  const RC = [150, 60], RR = 118, PN = 6, PS = 40;
  const ring = j => { const a = (-90 + j * 60) * Math.PI / 180; return [RC[0] + RR*Math.cos(a) - PS/2, RC[1] + RR*Math.sin(a) - PS/2]; };
  const IDS = [0, 10, 21, 32, 45, 56];   // id trên vòng 0..63
  const LOOK = [[0, 3, 4], [1, 4, 5], [5, 1, 2]]; // đường tra cứu đúng theo bảng finger: 0→32→45 (khoá 40), 10→45→56 (khoá 50), 56→10→21 (khoá 20)
  let k = -1;
  const mode = () => k < 0 ? 0 : Math.floor(k / 3), sub = () => k < 0 ? -1 : k % 3;
  return {
    phases: 3, seg: 620, tick: 2500,
    reset(){ k = -1; }, step(){ if (k >= 8) return false; k++; return true; },
    ents(ph){
      const m = mode(), s = sub(), out = [];
      out.push(label("tMode", ...W(55, -40), [{text:`${m + 1}/3 · ${MODES[m].name}`, size:16}], {valign:"bottom"}));
      if (m === 0){
        const cl = [[-20, 130], [60, 160], [140, 190]], srv = node("srv", 230, 10, "Server", {pal:"dark", size:14});
        cl.forEach(([x, y], i) => out.push(node("cl" + i, x, y, "K" + (i + 1))));
        out.push(srv, label("tsrv", 230 + 23 + 54, 10 + 23 + 54, ["Một server", "mọi yêu cầu dồn về"]));
        if (s >= 0){
          const n = s + 1;
          for (let i = 0; i < n; i++){
            const c = crown(node("", ...cl[i], "")), t = crown(srv);
            if (ph === 0) out.push(msg(`q${k}_${i}`, c, mid(c, t, .5), "?"));
            if (ph === 1) out.push(msg(`q${k}_${i}`, c, t, "?"));
            if (ph === 2) out.push(msg(`r${k}_${i}`, t, c, "✓", "green"));
          }
          if (s === 2 && ph === 1) out.push(pill("pb" + k, crown(srv), "nút cổ chai", "red", 30));
        }
      } else if (m === 1){
        const T = [node("t0", -20, 120, "Khách"), node("t1", 110, 40, "App", {pal:"accent"}), node("t2", 240, -40, "DB", {pal:"dark"})];
        out.push(...T);
        out.push(label("lt0", -20 + 23 + 52, 120 + 23 + 52, ["Trình bày"]), label("lt1", 110 + 23 + 52, 40 + 23 + 52, ["Xử lý nghiệp vụ"]), label("lt2", 240 + 23 + 52, -40 + 23 + 52, ["Dữ liệu"]));
        if (s >= 0){
          const a = crown(T[0]), b = crown(T[1]), c = crown(T[2]);
          if (ph === 0) out.push(msg("m" + k, a, b, "?"));
          if (ph === 1) out.push(msg("m" + k, b, c, "SQL"));
          if (ph === 2) out.push(msg("m" + k, c, a, "✓", "green"));
        }
      } else {
        out.push(pad("ringpad", RC[0] - RR - 34, RC[1] - RR - 34, 2*RR + 68, 2*RR + 68, {r: RR + 34}));
        for (let j = 0; j < PN; j++){
          const [x, y] = ring(j), L = s >= 0 ? LOOK[s] : [];
          const on = L.includes(j);
          out.push(node("p" + j, x, y, String(IDS[j]), {z:8, w:PS, d:PS, h:22, size:15, pal: on ? (j === L[2] ? "green" : "accent") : "cream"}));
        }
        out.push(label("tring", ...W(78, 232), ["6 peer trên vòng id 0–63", "mỗi peer nhớ vài finger"]));
        if (s >= 0){
          const L = LOOK[s], p = j => crown({pos:[...ring(j), 8], w:PS, d:PS, h:22});
          if (ph === 0) out.push(pill("pk" + k, p(L[0]), `tìm khoá ${[40, 50, 20][s]}`, "dark", 24));
          if (ph === 1) out.push(msg("h" + k, p(L[0]), p(L[1]), "→"));
          if (ph === 2) out.push(msg("h" + k, p(L[1]), p(L[2]), "→"), pill("pf" + k, p(L[2]), "giữ khoá", "green", 24));
        }
      }
      return out;
    },
    caption(){
      const m = mode(), s = sub();
      if (k < 0) return "Cùng một dịch vụ, ba cách sắp xếp máy. Mỗi chế độ chạy ba nhịp.";
      if (m === 0) return s < 2 ? `Mọi khách gửi tới <b>một</b> server. Đơn giản, dễ nhất quán, nhưng server là điểm nghẽn và điểm chết duy nhất.` : `Thêm khách thì tải dồn hết lên server. Muốn mở rộng phải tách server ra nhiều tầng hoặc nhiều bản.`;
      if (m === 1) return [`Tầng trình bày gửi yêu cầu cho tầng ứng dụng.`, `Tầng ứng dụng tự trở thành <b>client</b> của tầng dữ liệu.`, `Kết quả đi ngược về khách. Mỗi tầng mở rộng riêng được (phân tán dọc).`][s];
      return [`Không có server trung tâm. Mỗi peer giữ một khúc không gian khoá và biết vài peer khác (finger).`, `Tra cứu nhảy theo finger, mỗi bước rút ngắn khoảng cách một nửa: cỡ O(log N) bước.`, `Peer giữ khoá trả lời. Thêm hay bớt peer chỉ ảnh hưởng hàng xóm gần (phân tán ngang).`][s];
    },
  };
}

/* =====================================================================
   1.4 Mô hình đồng bộ: Δ có tồn tại không?
   ===================================================================== */
function sceneSync(){
  const A = node("A", 0, 0, "A"), B = node("B", 250, 0, "B");
  const DELTA = 100;
  const PLAN = [
    {mode:"Đồng bộ", d:[40, 70, 95, 60]},
    {mode:"Bất đồng bộ", d:[50, 240, 30, 900]},
    {mode:"Bán đồng bộ", d:[180, 260, 70, 80]},
  ];
  const flat = []; PLAN.forEach((p, mi) => p.d.forEach((d, i) => flat.push({mi, i, d, gst: mi === 2 && i >= 2})));
  let k = -1, wrong = 0;
  const aTop = crown(A), bTop = crown(B);
  return {
    phases: 3, seg: 700, tick: 2800,
    reset(){ k = -1; wrong = 0; }, step(){ if (k >= flat.length - 1) return false; k++; if (flat[k].d > DELTA) wrong++; return true; },
    ents(ph){
      const f = flat[k], out = [pad("track", 58, 6, 180, 34, {h:5}), A, B];
      const late = f && f.d > DELTA;
      out[2] = {...B, hl: f && ph === 0 ? "accent" : null};
      const frac = f ? Math.min(1, DELTA / f.d) : 1;
      out.push(label("tA", 23 + 58, 23 + 58, ["Nút A", `timeout Δ = ${DELTA} ms`]));
      out.push(label("tB", 250 + 23 + 58, 23 + 58, ["Nút B", "vẫn sống, gửi nhịp tim"]));
      out.push(label("tMode", ...W(235, -52), [{text: f ? `${PLAN[f.mi].mode}${f.mi === 2 ? (f.gst ? " · sau GST" : " · trước GST") : ""}` : "Ba mô hình thời gian", size:15},
        {text: f ? `nhịp ${f.i + 1}: trễ ${f.d} ms · nghi oan ${wrong - (late && ph < 1 ? 1 : 0)}` : "nghi oan 0", size:13}], {valign:"bottom", gap:19}));
      if (!f) return out;
      if (ph === 0) out.push(msg("hb" + k, bTop, mid(bTop, aTop, late ? frac * .9 : .9), "♥"));
      else if (ph === 1){
        if (late) out.push(msg("hb" + k, bTop, mid(bTop, aTop, frac), "♥"), pill("ps" + k, aTop, "quá Δ: nghi B chết", "red", 30));
        else out.push(msg("hb" + k, bTop, aTop, "♥", "green"), pill("ps" + k, aTop, "kịp Δ ✓", "green", 30));
      } else {
        if (late) out.push(msg("hb" + k, bTop, aTop, "♥", "rose"), pill("ps" + k, aTop, `tới sau ${f.d} ms: nghi oan`, "amber", 30));
        else out.push(msg("hb" + k, bTop, aTop, "♥", "green", {opacity:0}));
      }
      return out;
    },
    caption(){
      const f = flat[k];
      if (!f) return "A dùng timeout Δ để đoán B còn sống. Đoán đúng hay không phụ thuộc vào việc độ trễ có cận trên hay không.";
      if (f.mi === 0) return `<b>Đồng bộ</b>: độ trễ luôn ≤ Δ đã biết. Hết Δ mà chưa thấy tin thì B chắc chắn đã chết. Dễ lập luận nhưng mạng thật không hứa vậy.`;
      if (f.mi === 1) return `<b>Bất đồng bộ</b>: không có cận trên. Trễ ${f.d} ms vẫn là mạng "bình thường". Timeout nào cũng có lúc nghi oan, nên không phát hiện lỗi chắc chắn được.`;
      return f.gst ? `<b>Bán đồng bộ</b>: sau thời điểm GST (không biết trước), độ trễ lại nằm dưới Δ. Raft và Paxos chỉ cần giả định này để <b>tiến triển</b>.` : `<b>Bán đồng bộ</b>: trước GST hệ có thể chậm tuỳ ý. Thuật toán phải giữ <b>an toàn</b> ngay cả lúc này.`;
    },
  };
}

/* =====================================================================
   1.5 Mô hình lỗi: bốn bản sao, bốn kiểu hỏng
   ===================================================================== */
function sceneFaults(){
  const C = node("C", -10, 110, "Khách");
  const R = [[130, -110], [208, -32], [286, 46], [364, 124]];   // một cột dọc trên màn hình, mỗi bản sao cách 78 (R1: ≥ (rộng + sâu)/2 + cao = 74)
  const KIND = ["crash-stop", "crash-recovery", "omission", "Byzantine"];
  const STORY = [
    {cap:`Khách hỏi cả bốn bản sao giá trị của <b>x</b>. Lúc đầu mọi bản sao đều đúng: x = 5.`},
    {down:[0], cap:`<b>Crash-stop</b>: R1 dừng hẳn và không bao giờ quay lại. Thuật toán chỉ cần đếm nó là đã mất.`},
    {down:[0, 1], cap:`<b>Crash-recovery</b>: R2 cũng sập, nhưng sẽ quay lại. Thứ còn trên <b>đĩa</b> giữ được, thứ trong RAM thì mất.`},
    {down:[0], back:[1], cap:`R2 khởi động lại, nạp trạng thái từ đĩa rồi trả lời tiếp. Thuật toán phải tính tới mọi trạng thái R2 có thể tỉnh dậy.`},
    {down:[0], omit:[2], cap:`<b>Omission</b>: R3 vẫn chạy nhưng bỏ sót tin (hàng đợi đầy, đứt mạng tạm thời). Với khách, nó giống chết một lúc.`},
    {down:[0], byz:[3], cap:`<b>Byzantine</b>: R4 vẫn trả lời nhưng sai (x = 9), do lỗi phần mềm hoặc cố ý. Đây là lớp lỗi khó chịu nhất.`},
    {down:[0], byz:[3], cap:`Muốn vẫn ra đúng: chịu f lỗi crash cần đa số trong 2f + 1 nút; chịu f lỗi Byzantine cần hơn 2/3, tức 3f + 1 nút.`},
  ];
  let k = -1;
  return {
    phases: 3, seg: 650, tick: 2700,
    reset(){ k = -1; }, step(){ if (k >= STORY.length - 1) return false; k++; return true; },
    ents(ph){
      const st = STORY[k] || {}, out = [C, label("tC", -10 + 23 + 52, 110 + 23 + 52, ["Khách"])];
      const cTop = crown(C);
      R.forEach(([x, y], i) => {
        const down = (st.down || []).includes(i) && !(st.back || []).includes(i);
        const pal = down ? "dark" : (st.byz || []).includes(i) ? "rose" : (st.back || []).includes(i) ? "green" : (st.omit || []).includes(i) ? "amber" : "cream";
        const n = node("r" + i, x, y, down ? "R" + (i + 1) + " ✕" : "R" + (i + 1), {pal, size:15});
        out.push(n, label("lr" + i, ...W((x - y)*Math.cos(Math.PI/6) + 54, (x + y)/2 + 14), [{text: KIND[i], size:13, weight:700, color: k >= i + 1 || (i === 0 && k >= 1) ? "--accent" : "--muted"}], {anchor:"start", valign:""}));
        if (k < 0) return;
        const t = crown(n);
        if (ph === 0) out.push(msg(`q${k}_${i}`, cTop, mid(cTop, t, .85), "x?"));
        else if (ph === 1){
          if (down) out.push(msg(`q${k}_${i}`, cTop, t, "x?", "accent", {opacity:0}));
          else if ((st.omit || []).includes(i)) out.push(msg(`q${k}_${i}`, cTop, mid(cTop, t, .5), "x?", "rose", {opacity:0}));
          else out.push(msg(`a${k}_${i}`, t, mid(t, cTop, .3), (st.byz || []).includes(i) ? "9" : "5", (st.byz || []).includes(i) ? "rose" : "green"));
        }
      });
      if (k >= 0 && ph === 2){
        const ok = R.filter((_, i) => !(((st.down || []).includes(i) && !(st.back || []).includes(i)) || (st.omit || []).includes(i))).length;
        const bad = (st.byz || []).length;
        out.push(pill("pr" + k, [cTop[0] + 30, cTop[1] - 30, cTop[2]], `${ok} trả lời${bad ? ` · ${bad} sai` : ""}`, bad ? "amber" : "green", 30));
      }
      return out;
    },
    caption(){ return k < 0 ? "Mô hình lỗi nói chính xác một tiến trình được phép hỏng <b>kiểu gì</b>. Thuật toán chỉ đúng trong mô hình nó giả định." : STORY[k].cap; },
  };
}

/* =====================================================================
   1.6 Hai vị tướng: luôn thiếu một ACK
   ===================================================================== */
function sceneGenerals(){
  const GA = node("ga", 0, 0, "Tướng A", {size:14}), GB = node("gb", 300, 0, "Tướng B", {size:14});
  const CITY = {id:"city", kind:"block", pos:[125, -60, 0], w:96, d:56, h:46, r:6, pal:"dark", top:{text:"Thành", size:15, color:"#f6efe8"}};
  const VALLEY = [175, 120, 14];             // thung lũng trước thành: sứ giả đi vòng qua đây
  const SEQ = [
    {from:"A", t:"MSG", ok:true,  cap:`A gửi sứ giả: "tấn công lúc bình minh nếu anh đồng ý". A không biết sứ giả có tới nơi không.`},
    {from:"B", t:"ACK", ok:true,  cap:`B nhận được, gửi ACK. Nhưng B không biết ACK có tới không, nên B chưa dám đánh.`},
    {from:"A", t:"ACK²", ok:true, cap:`A nhận ACK, gửi ACK của ACK để B yên tâm. Giờ tới lượt A không biết tin này có tới.`},
    {from:"B", t:"ACK³", ok:false, cap:`Sứ giả bị bắt giữa đường. Ai gửi tin <b>cuối cùng</b> thì luôn không chắc. Thêm bao nhiêu lớp ACK cũng thế: bài toán vô nghiệm.`},
  ];
  let k = -1;
  return {
    phases: 3, seg: 700, tick: 2800,
    reset(){ k = -1; }, step(){ if (k >= SEQ.length - 1) return false; k++; return true; },
    ents(ph){
      const s = SEQ[k], out = [CITY, GA, GB,
        label("tA", 23 + 58, 23 + 58, ["Tướng A", `biết chắc: ${k < 1 ? "chưa" : k < 3 ? "B đã nhận" : "B đã nhận"}`]),
        label("tB", 300 + 23 + 58, 23 + 58, ["Tướng B", `biết chắc: ${k < 2 ? "chưa" : "A đã nhận ACK"}`]),
        label("tcity", ...W(178, -24), [{text:"Thành địch", size:15}, {text:"chỉ thắng nếu hai bên cùng đánh", size:13}], {valign:"bottom"})];
      if (!s) return out;
      const a = crown(GA), b = crown(GB), from = s.from === "A" ? a : b, to = s.from === "A" ? b : a;
      if (ph === 0) out.push(msg("m" + k, from, VALLEY, s.t));
      else if (ph === 1) out.push(s.ok ? msg("m" + k, VALLEY, to, s.t) : msg("m" + k, VALLEY, VALLEY, s.t, "rose"));
      else {
        if (s.ok) out.push(pill("pk" + k, to, `nhận ${s.t}`, "green", 28));
        else out.push(msg("m" + k, VALLEY, VALLEY, s.t, "rose", {opacity:0}), pill("pk" + k, VALLEY, "bị bắt", "red", 26), pill("pw" + k, from, "tới chưa?", "amber", 28));
      }
      return out;
    },
    caption(){ return k < 0 ? "Hai đạo quân ở hai phía thành, chỉ liên lạc bằng sứ giả có thể bị bắt. Họ cần <b>chắc chắn</b> cùng tấn công." : SEQ[k].cap; },
  };
}

/* =====================================================================
   1.7 Đo lường: trung vị, p95, p99 và đuôi khuếch đại
   ===================================================================== */
function sceneLatency(){
  // 20 yêu cầu, thời gian phản hồi (ms) đã sắp xếp; chiều cao khối theo thang log
  const LAT = [12,13,14,14,15,16,16,17,18,19,20,21,22,24,26,29,35,48,95,310];
  const hOf = ms => Math.round(8 + 26 * Math.log10(ms / 10) * 1.4);
  const BW = 13, BAR = i => W(-247 + i*26, 0);              // 20 cột nằm ngang trên màn hình, cách 26px (rộng 22.5)
  const BACK = [0, 1, 2, 3, 4].map(j => W(-166 + j*83, 0));   // 5 backend một hàng ngang, cách 83 (rộng 80)
  const FAN = [
    {slow:-1, cap:`Một yêu cầu của người dùng gọi <b>5 backend</b> song song. Lần này cả 5 đều nhanh.`},
    {slow:3, cap:`Chỉ một backend chậm (đuôi p99) là cả yêu cầu phải chờ nó: <b>khuếch đại độ trễ đuôi</b>.`},
    {slow:1, cap:`Nếu mỗi backend chậm 1% số lần, yêu cầu gọi 100 backend sẽ chậm khoảng 63% số lần (1 − 0,99¹⁰⁰, tự tính).`},
  ];
  let k = -1;
  const MARK = [["trung bình", null], ["p50", 9], ["p95", 18], ["p99", 19]];
  return {
    phases: 2,
    reset(){ k = -1; }, step(){ if (k >= MARK.length + FAN.length - 1) return false; k++; return true; },
    ents(ph){
      const out = [];
      if (k < MARK.length){
        const mk = k >= 0 ? MARK[k] : null;
        LAT.forEach((ms, i) => {
          const hi = mk && mk[1] === i, over = mk && mk[1] !== null && i > mk[1];
          out.push({id:"b" + i, kind:"block", pos:[...BAR(i), 0], w:BW, d:BW, h: hOf(ms), r:3, shadow:false,
            pal: hi ? "accent" : over ? "rose" : "cream", hl: hi ? "accent" : null});
        });
        out.push(label("trow", ...W(0, 40), ["20 yêu cầu, xếp theo thời gian", "chiều cao theo thang log của ms"]));
        out.push(label("tval", ...W(0, -90), [{text: !mk ? "Đo thời gian phản hồi" : mk[1] === null ? "trung bình = 39 ms" : `${mk[0]} = ${LAT[mk[1]]} ms`, size:16},
          {text: !mk ? "từng yêu cầu một" : mk[1] === null ? "bị kéo lên bởi một yêu cầu 310 ms" : `${mk[1] + 1}/20 yêu cầu nhanh hơn hoặc bằng`, size:13}], {valign:"bottom", gap:19}));
        if (mk && ph === 0 && mk[1] !== null){ const i = mk[1]; out.push(pill("pm" + k, [...BAR(i), hOf(LAT[i])], mk[0], "dark", 22)); }
      } else {
        const f = FAN[k - MARK.length], F = node("fe", ...W(0, 150), "Web", {pal:"dark", size:14});
        out.push(F, label("tfe", ...W(0, 222), ["Yêu cầu người dùng", f.slow < 0 ? "xong nhanh" : "xong khi backend chậm nhất xong"]));
        BACK.forEach(([x, y], i) => out.push(node("be" + i, x, y, "B" + (i + 1), {pal: i === f.slow ? "amber" : "cream", hl: i === f.slow && ph === 1 ? "amber" : null})));
        out.push(label("tval", ...W(0, -90), [{text: f.slow < 0 ? "Gọi song song 5 backend" : "Đuôi khuếch đại", size:16}], {valign:"bottom"}));
        BACK.forEach(([x, y], i) => {
          const t = crown(node("", x, y, "")), s = crown(F);
          if (ph === 0) out.push(msg(`q${k}_${i}`, s, t, "?"));
          else if (i !== f.slow) out.push(msg(`r${k}_${i}`, t, s, "✓", "green"));
          else out.push(msg(`r${k}_${i}`, t, mid(t, s, .3), "…", "accent"), pill("pw" + k, t, "chờ 310 ms", "amber", 26));
        });
      }
      return out;
    },
    caption(){
      if (k < 0) return "Không đo bằng một con số. Thời gian phản hồi là một <b>phân phối</b>; ta đọc nó bằng các phân vị.";
      if (k === 0) return `Trung bình 39 ms, nhưng 16/20 yêu cầu nhanh hơn thế. Một yêu cầu rất chậm kéo trung bình lên. Trung bình không cho biết người dùng điển hình chờ bao lâu.`;
      if (k === 1) return `<b>p50</b> (trung vị): một nửa yêu cầu nhanh hơn. Đây là trải nghiệm "điển hình".`;
      if (k === 2) return `<b>p95</b>: 95% yêu cầu nhanh hơn ${LAT[18]} ms. Các khối hồng là phần đuôi.`;
      if (k === 3) return `<b>p99</b> = ${LAT[19]} ms. Khách chậm nhất thường là khách nhiều dữ liệu nhất, nên SLO hay đặt trên p99.`;
      return FAN[k - MARK.length].cap;
    },
  };
}

/* =====================================================================
   Câu hỏi ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["A gửi yêu cầu cho B và không nhận được phản hồi sau timeout. A có thể kết luận gì?", ["B đã sập", "Mạng bị phân vùng", "Không kết luận được: mất yêu cầu, B sập, mất phản hồi hay B chậm đều trông giống nhau"], 2, "Đây là lỗi từng phần (partial failure). Từ phía A, mọi trường hợp chỉ là “không có phản hồi” (DDIA ch.8, Unreliable Networks; DBI ch.8, Fallacies)."],
    ["Phát biểu nào là một trong tám ngụy biện của Deutsch?", ["Mạng có thể mất gói", "Độ trễ bằng 0", "Đồng hồ các máy có thể lệch nhau"], 1, "Tám giả định sai: mạng tin cậy, mạng an toàn, mạng đồng nhất, topology không đổi, độ trễ bằng 0, băng thông vô hạn, chi phí truyền bằng 0, chỉ có một người quản trị (DS §1.2.5)."],
    ["Trong mô hình bất đồng bộ, vì sao không thể phát hiện lỗi chắc chắn?", ["Vì không có cận trên của độ trễ, nên nút chậm và nút chết trông như nhau", "Vì không có đồng hồ", "Vì tin nhắn có thể bị sửa"], 0, "Không có cận trên thì timeout nào cũng có thể nghi oan một nút chỉ đang chậm (DBI ch.8, System Synchrony)."],
    ["Một nút sập rồi khởi động lại, nạp trạng thái từ đĩa. Đó là mô hình lỗi nào?", ["Crash-stop", "Crash-recovery", "Byzantine"], 1, "Crash-recovery cần trạng thái bền và giao thức khôi phục; thuật toán phải tính tới mọi trạng thái mà nút có thể tỉnh dậy (DBI ch.8, Crash Faults)."],
    ["FLP chứng minh điều gì?", ["Không có đồng thuận trong mọi hệ phân tán", "Trong hệ hoàn toàn bất đồng bộ, không giao thức tất định nào đảm bảo đạt đồng thuận trong thời gian hữu hạn nếu có thể có một tiến trình sập", "Hai vị tướng không thể liên lạc"], 1, "FLP không cấm đồng thuận trong thực tế; nó nói cần thêm giả định về thời gian, ví dụ bán đồng bộ (DBI ch.8, FLP Impossibility)."],
    ["Vì sao nên theo dõi p99 thay vì thời gian phản hồi trung bình?", ["Vì p99 luôn nhỏ hơn", "Vì trung bình bị vài yêu cầu rất chậm kéo lệch và che mất trải nghiệm của phần đuôi", "Vì trung bình khó tính"], 1, "Phân vị cho biết bao nhiêu người dùng chờ lâu hơn một ngưỡng. Khi một yêu cầu gọi nhiều backend, đuôi còn bị khuếch đại (DDIA ch.1, Describing Performance)."],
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
   Nội dung các bước. Nguồn: DS = Tanenbaum & van Steen 2e, DBI = Petrov, DDIA = Kleppmann ấn bản 1
   (bản Việt của DDIA là ấn bản 2, chương đánh số khác, nên ghi trang riêng).
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const STEPS = [
 { short:"Hệ phân tán", tag:"1.1 Khái niệm", cls:"", title:"Nhiều máy, một hệ thống",
   scene: sceneWhat,
   body:`<p>Tanenbaum định nghĩa: hệ phân tán là <b>một tập máy tính độc lập</b> mà người dùng thấy như <b>một hệ thống thống nhất</b>. Các máy tự chủ; lớp <b>middleware</b> nằm giữa hệ điều hành và ứng dụng để che chỗ khác nhau giữa chúng.</p>
     <p>Bốn mục tiêu thiết kế:</p>
     <ul><li><b>Chia sẻ tài nguyên</b> dễ dàng.</li><li><b>Trong suốt phân tán</b>: che truy cập, vị trí, di chuyển, nhân bản, tương tranh và lỗi.</li><li><b>Mở</b>: giao diện chuẩn, thay được từng phần.</li><li><b>Mở rộng được</b> theo kích thước, địa lý và quản trị.</li></ul>`
     + note("deep", `<b>Đừng che hết.</b> Che hoàn toàn độ trễ và lỗi là không thể: không phân biệt được máy chết với máy rất chậm. Sách khuyên chỉ che tới mức không làm hiệu năng tệ đi và không đánh lừa người dùng.`)
     + note("tip", `<b>Mở rộng bằng gì?</b> Ba kỹ thuật chính: giấu độ trễ (gọi bất đồng bộ), <b>phân tán</b> công việc (như DNS) và <b>nhân bản</b>, kèm cái giá phải giữ các bản nhất quán.`),
   src:[["DS",21,"§1.1 Definition of a Distributed System"],["DS",23,"§1.2.2 Distribution Transparency"],["DS",28,"§1.2.4 Scalability"]] },

 { short:"Lỗi từng phần", tag:"1.2 Cơ chế", cls:"", title:"Mạng không phải lời gọi hàm",
   scene: scenePartial,
   body:`<p>Trên một máy, chương trình hoặc chạy hoặc không. Trong hệ phân tán, một phần có thể hỏng trong khi phần khác vẫn chạy: <b>lỗi từng phần</b> (partial failure), và nó <b>không tất định</b>.</p>
     <p>Khi A không nhận được phản hồi, A <b>không thể biết</b> chuyện gì đã xảy ra. Cách duy nhất là timeout, và timeout không cho biết B đã xử lý hay chưa.</p>
     <p>Tám giả định sai của Peter Deutsch (DS §1.2.5): mạng tin cậy, mạng an toàn, mạng đồng nhất, topology không đổi, <b>độ trễ bằng 0</b>, băng thông vô hạn, chi phí truyền bằng 0, chỉ có một người quản trị.</p>`
     + note("insight", `<b>Lỗi lan dây chuyền.</b> Một nút quá tải đẩy tải sang nút khác, rồi nút khác cũng gục. Petrov đề xuất circuit breaker, backoff có <b>jitter</b> để khách không thử lại cùng lúc, và checksum để dữ liệu hỏng không bị nhân bản đi.`)
     + lab(`Trong Ouroboros (nhánh <code>khung-go-ouroboros</code>), <code>dist/raft/memnet</code> giả lập mạng: <code>TestDropAll</code> (mất hết tin) và <code>TestDelayBounded</code> (trễ có cận). Chạy <code>go test ./dist/raft/memnet/ -run 'TestDropAll|TestDelayBounded' -v</code>.`),
   src:[["DBI",195,"Ch.8 Fallacies of Distributed Computing"],["DBI",200,"Ch.8 Network Partitions and Partial Failures"],["DBI",201,"Ch.8 Cascading Failures"],["DS",35,"§1.2.5 Pitfalls (8 giả định sai)"],
        ["DDIA",296,"Ch.8 Faults and Partial Failures",{vi:385, viLabel:"Ch.9"}],["DDIA",299,"Ch.8 Unreliable Networks",{vi:386, viLabel:"Ch.9"}]] },

 { short:"Kiến trúc", tag:"1.3 Kiến trúc", cls:"", title:"Tập trung, nhiều tầng, ngang hàng",
   scene: sceneArch,
   body:`<p>Phong cách kiến trúc nói các thành phần nối với nhau thế nào: <b>phân tầng</b>, <b>đối tượng</b>, <b>hướng sự kiện</b> (publish/subscribe) và <b>dữ liệu chung</b>. Kiến trúc hệ thống nói chúng được đặt lên máy nào:</p>
     <ul><li><b>Tập trung</b>: client–server, có thể tách nhiều tầng (trình bày, xử lý, dữ liệu). Chia theo tầng là <b>phân tán dọc</b>.</li>
       <li><b>Phi tập trung</b>: ngang hàng (P2P). Có cấu trúc như Chord (vòng id, tra cứu O(log N)) hoặc không cấu trúc (lan tin ngẫu nhiên). Đây là <b>phân tán ngang</b>.</li>
       <li><b>Lai</b>: edge server, BitTorrent (tracker tập trung + trao đổi ngang hàng).</li></ul>`
     + note("insight", `<b>Đánh đổi.</b> Tập trung dễ giữ nhất quán nhưng có điểm nghẽn và điểm chết duy nhất. Ngang hàng chịu lỗi và mở rộng tốt hơn nhưng tra cứu và giữ nhất quán khó hơn. Phần lớn khóa học này (Raft, sharding) là đi tìm điểm giữa.`),
   src:[["DS",53,"§2.1 Architectural Styles"],["DS",55,"§2.2.1 Centralized Architectures"],["DS",62,"§2.2.2 Decentralized Architectures (Chord)"],["DS",71,"§2.2.3 Hybrid Architectures"]] },

 { short:"Mô hình thời gian", tag:"1.4 Mô hình", cls:"deep", title:"Đồng bộ, bất đồng bộ, bán đồng bộ",
   scene: sceneSync,
   body:`<p>Trước khi viết thuật toán phân tán, phải nói rõ giả định về <b>thời gian</b>:</p>
     <ul><li><b>Đồng bộ</b>: độ trễ tin nhắn, tốc độ tiến trình và độ lệch đồng hồ đều có cận trên đã biết. Dùng được timeout để phát hiện lỗi chắc chắn.</li>
       <li><b>Bất đồng bộ</b>: không có cận nào. Không thể phân biệt nút chết với nút chậm.</li>
       <li><b>Bán đồng bộ</b>: phần lớn thời gian có cận, nhưng đôi lúc vượt. Đây là mô hình sát thực tế nhất.</li></ul>
     <p>Mạng Ethernet và IP dùng <b>chuyển mạch gói</b> và hàng đợi để tận dụng đường truyền, nên độ trễ không có cận. Mạng điện thoại cũ dành sẵn băng thông cho mỗi cuộc gọi nên trễ có cận, nhưng lãng phí.</p>`
     + note("deep", `<b>An toàn và tiến triển.</b> Thuật toán tốt (như Raft) giữ <b>an toàn</b> (safety) trong mọi trường hợp, kể cả bất đồng bộ, và chỉ cần bán đồng bộ để <b>tiến triển</b> (liveness). Nếu giả định thời gian sai, Raft có thể tạm có hai nút tưởng mình là leader, và giao thức phải xử lý được.`),
   src:[["DBI",211,"Ch.8 System Synchrony"],["DDIA",306,"Ch.8 Synchronous Versus Asynchronous Networks",{vi:395, viLabel:"Ch.9"}],["DDIA",328,"Ch.8 System Model and Reality",{vi:424, viLabel:"Ch.9"}]] },

 { short:"Mô hình lỗi", tag:"1.5 Mô hình", cls:"deep", title:"Một nút được phép hỏng kiểu gì",
   scene: sceneFaults,
   body:`<p>Mô hình lỗi nói chính xác tiến trình có thể hỏng ra sao. Từ dễ tới khó:</p>
     <ul><li><b>Crash-stop</b>: dừng hẳn, không quay lại.</li><li><b>Crash-recovery</b>: dừng rồi quay lại, cần trạng thái bền trên đĩa.</li>
       <li><b>Omission</b>: bỏ sót bước hoặc tin nhắn; bao gồm cả phân vùng mạng. Nút quá chậm cũng trông như bỏ sót.</li>
       <li><b>Byzantine</b> (tuỳ ý): vẫn chạy nhưng làm sai, có thể cố ý lừa.</li></ul>
     <p>Tanenbaum chia kỹ hơn: crash, omission (gửi/nhận), <b>timing</b> (trả lời ngoài khung thời gian), <b>response</b> (trả lời sai) và arbitrary.</p>`
     + note("insight", `<b>Che lỗi bằng dư thừa.</b> Phần lớn hệ thực tế (và Raft) giả định crash-recovery, không Byzantine. Chịu f nút sập cần đa số trong 2f + 1 nút. Hệ chịu Byzantine (máy bay, blockchain) cần hơn 2/3 nút trung thực.`),
   src:[["DBI",212,"Ch.8 Failure Models, Crash Faults"],["DBI",213,"Ch.8 Omission Faults"],["DBI",214,"Ch.8 Arbitrary Faults, Handling Failures"],["DS",343,"§8.1.2 Failure Models"],
        ["DDIA",326,"Ch.8 Byzantine Faults",{vi:420, viLabel:"Ch.9"}],["DDIA",328,"Ch.8 System Model and Reality",{vi:424, viLabel:"Ch.9"}]] },

 { short:"Hai vị tướng, FLP", tag:"1.6 Giới hạn", cls:"deep", title:"Hai giới hạn bất khả",
   scene: sceneGenerals,
   body:`<p><b>Hai vị tướng</b>: khi đường liên lạc có thể mất tin, hai bên <b>không bao giờ</b> chắc chắn cùng đồng ý, dù gửi bao nhiêu lớp ACK. Bài toán không giả định gì về thời gian. Đây là lý do "chính xác một lần" phải làm ở tầng ứng dụng (khử trùng lặp), không trông vào mạng.</p>
     <p><b>FLP</b> (Fischer, Lynch, Paterson 1985): trong hệ <b>hoàn toàn bất đồng bộ</b>, nếu có thể có <b>một</b> tiến trình sập mà không báo trước, thì không giao thức tất định nào đảm bảo đạt đồng thuận trong thời gian hữu hạn.</p>
     <p>Đồng thuận đúng phải thoả ba tính chất: <b>Agreement</b> (mọi nút quyết cùng giá trị), <b>Validity</b> (giá trị do một nút đề xuất), <b>Termination</b> (mọi nút đều quyết).</p>`
     + note("insight", `<b>FLP không cấm đồng thuận.</b> Nó chỉ nói cần thêm giả định: bán đồng bộ, bộ phát hiện lỗi hoặc ngẫu nhiên. Raft và Paxos ở Chương 11–12 dùng timeout, nên luôn an toàn và chỉ "kẹt" khi mạng cực xấu.`)
     + note("tip", `<b>Nguồn còn thiếu.</b> Bài báo FLP gốc chưa có trong thư mục sách; phần này dựa vào tóm tắt của Petrov.`),
   src:[["DBI",208,"Ch.8 Two Generals' Problem"],["DBI",210,"Ch.8 FLP Impossibility"],["DDIA",326,"Ch.8 Byzantine Generals (so sánh)",{vi:421, viLabel:"Ch.9"}]] },

 { short:"Đo p50/p99", tag:"1.7 Đo lường", cls:"sim", title:"Đọc độ trễ bằng phân vị",
   scene: sceneLatency,
   body:`<p>Thời gian phản hồi không phải một số mà là một <b>phân phối</b>: cùng một yêu cầu, lúc nhanh lúc chậm (GC, mất gói, page fault, chuyển ngữ cảnh).</p>
     <ul><li><b>Trung bình</b> không cho biết người dùng điển hình chờ bao lâu.</li><li><b>p50</b> (trung vị): một nửa nhanh hơn.</li><li><b>p95, p99, p999</b>: phần <b>đuôi</b>. Amazon đặt yêu cầu nội bộ theo p999 vì khách chậm nhất thường là khách mua nhiều nhất.</li></ul>
     <p><b>Tải</b> cũng phải mô tả bằng tham số riêng của hệ (yêu cầu/giây, tỉ lệ đọc/ghi). Ví dụ Twitter: fan-out khi đăng bài so với khi đọc timeline.</p>`
     + note("insight", `<b>Khuếch đại đuôi.</b> Một yêu cầu gọi nhiều backend song song thì chậm theo backend chậm nhất. Đuôi p99 của từng backend thành trải nghiệm thường gặp của người dùng.`)
     + note("tip", `<b>Đo đúng cách.</b> Đo ở phía khách, và đừng lấy trung bình các phân vị. Gộp histogram rồi mới tính phân vị. Xếp hàng sau một yêu cầu chậm (head-of-line blocking) làm phía khách thấy chậm hơn phía server báo.`)
     + lab(`<code>internal/perf</code> trong Ouroboros (nhánh <code>khung-go-ouroboros</code>): <code>perf.Measure</code> đo thông lượng và p99, <code>perf.Check</code> đánh trượt khi p99 vượt ngưỡng. Chạy <code>OURO_PERF=1 go test ./internal/perf/ -v</code>.`),
   src:[["DDIA",35,"Ch.1 Describing Performance",{vi:52, viLabel:"Ch.2"}],["DDIA",38,"Ch.1 Percentiles in Practice",{vi:57, viLabel:"Ch.2"}],["DDIA",33,"Ch.1 Describing Load (Twitter)",{vi:49, viLabel:"Ch.2"}]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 1",
   html: quizHTML,
   body:`<p>Sáu câu chốt lại chương. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + note("tip", `<b>Chương sau.</b> Chương 2 đi vào cách các nút nói chuyện: RPC, ngữ nghĩa khi có lỗi, mã hoá, timeout và backoff.`),
   src:[["DS",21,"Ch.1 Introduction (cả chương)"],["DBI",195,"Ch.8 (cả chương, từ Fallacies)"],["DDIA",295,"Ch.8 The Trouble with Distributed Systems (cả chương)",{vi:384, viLabel:"Ch.9"}]] },
];
const LEARN = [["Hệ phân tán và các mục tiêu", 0], ["Lỗi từng phần, 8 giả định sai", 1], ["Các kiểu kiến trúc", 2], ["Mô hình thời gian và lỗi", 4], ["Hai vị tướng và FLP", 5], ["Đo độ trễ bằng phân vị", 6]];
