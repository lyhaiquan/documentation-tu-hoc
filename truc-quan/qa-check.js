/* qa-check.js: kiểm QA-RULES (R1–R4) trên một trang trực quan đang mở.
   Cách dùng (console hoặc javascript_tool, trang mở qua server cục bộ):
     const s = document.createElement("script"); s.src = "qa-check.js?" + Date.now(); document.body.append(s);
     window.__qa = qaCheck({step: 9, ops: 40});   // chạy nền, xong thì xem  await window.__qa
   Script tạm dừng cảnh, tự chạy từng nhịp (kèm các nút thao tác nếu cảnh có api),
   lấy mẫu vị trí THẬT của các khối mỗi sampleMs trong lúc đang chuyển động, và đếm vi phạm:
     R1 khối chồng khối · R2 khối che chữ của nhãn/bệ · R3 chữ nhỏ hơn minTextPx · R4 ra ngoài khung hoặc dưới chú thích/viên trạng thái. */
(function(){
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const cross = (o, a, b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
  function hull(pts){
    pts = pts.slice().sort((a, b) => a[0]-b[0] || a[1]-b[1]);
    const lo = [], up = [];
    for (const p of pts){ while (lo.length > 1 && cross(lo[lo.length-2], lo[lo.length-1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of pts.reverse()){ while (up.length > 1 && cross(up[up.length-2], up[up.length-1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  // SAT: hai đa giác lồi chồng nhau sâu hơn tol pixel?
  function overlap(A, B, tol = 1){
    for (const poly of [A, B]) for (let i = 0; i < poly.length; i++){
      const p = poly[i], q = poly[(i+1) % poly.length], n = [q[1]-p[1], p[0]-q[0]], L = Math.hypot(...n) || 1;
      const proj = P => { let lo = Infinity, hi = -Infinity; for (const v of P){ const d = (v[0]*n[0] + v[1]*n[1]) / L; lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
      const [a0, a1] = proj(A), [b0, b1] = proj(B);
      if (a1 - tol <= b0 || b1 - tol <= a0) return false;
    }
    return true;
  }
  const rectPoly = r => [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]];
  const pathPts = d => { const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number), out = []; for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i+1]]); return out; };

  function snapshot(minTextPx){
    const stage = document.getElementById("stage").getBoundingClientRect();
    const cap = document.querySelector("#caption > div"), st = document.getElementById("status");
    const blocks = [], texts = [], boxes = [], small = [];
    for (const [id, e] of live){
      if (e.layer !== LAYER.scene) continue;
      let spec = {}; try { spec = JSON.parse(e.key); } catch(_){}
      const fading = e.g.style.opacity === "0";
      const m = new DOMMatrix(getComputedStyle(e.g).transform), ctm = e.layer.getScreenCTM();
      const toScreen = ([x, y]) => { const p = new DOMPoint(x + m.e, y + m.f).matrixTransform(ctm); return [p.x, p.y]; };
      const sils = [...e.g.querySelectorAll(".sil")];
      if (sils.length && !spec.ground && !fading){
        const pts = sils.flatMap(s => { const tf = s.closest("g[transform]"); const dy = tf && tf !== e.g ? +(/translate\(0 (-?[\d.]+)\)/.exec(tf.getAttribute("transform")) || [0, 0])[1] : 0; return pathPts(s.getAttribute("d")).map(([x, y]) => [x, y + dy]); });
        blocks.push({id, poly: hull(pts.map(toScreen))});
      }
      for (const t of e.g.querySelectorAll("text")){
        // cỡ chữ thật trên màn hình = cỡ chữ × (cao trên màn hình / cao trong toạ độ riêng), tính cả mọi phép phóng
        const bb = t.getBBox(), cr = t.getBoundingClientRect();
        const px = (+t.getAttribute("font-size") || 12) * (bb.height ? cr.height / bb.height : ctm.a);
        if (px < minTextPx) small.push(`${id}: "${t.textContent}" ${px.toFixed(1)}px`);
        if (spec.ground || e.kind === "label") texts.push({id, txt: t.textContent, poly: rectPoly(t.getBoundingClientRect())});
      }
      if (!fading) boxes.push({id, r: e.g.getBoundingClientRect()});
    }
    return {stage, cap: cap && cap.textContent.trim() ? cap.getBoundingClientRect() : null, st: st.getBoundingClientRect(), blocks, texts, boxes, small};
  }

  function judge(s, v, when){
    const add = (k, msg) => { v[k].count++; if (v[k].ex.length < 12 && !v[k].ex.includes(msg)) v[k].ex.push(msg); };
    for (let i = 0; i < s.blocks.length; i++) for (let j = i + 1; j < s.blocks.length; j++)
      if (overlap(s.blocks[i].poly, s.blocks[j].poly)) add("R1", `${s.blocks[i].id} × ${s.blocks[j].id} @${when}`);
    for (const t of s.texts) for (const b of s.blocks) if (b.id !== t.id && overlap(t.poly, b.poly)) add("R2", `${b.id} che "${t.txt}" @${when}`);
    for (let i = 0; i < s.texts.length; i++) for (let j = i + 1; j < s.texts.length; j++){
      const a = s.texts[i], b = s.texts[j];
      if (a.id !== b.id && overlap(a.poly, b.poly)) add("R2", `chữ "${a.txt}" đè chữ "${b.txt}" @${when}`);
    }
    for (const m of s.small) add("R3", m);
    const M = 8;
    for (const {id, r} of s.boxes){
      if (r.width === 0) continue;
      if (r.left < s.stage.left + M || r.right > s.stage.right - M || r.top < s.stage.top || r.bottom > s.stage.bottom) add("R4", `${id} ra ngoài khung @${when}`);
      const hit = q => q && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top;
      if (hit(s.cap)) add("R4", `${id} dưới chú thích @${when}`);
      if (hit(s.st)) add("R4", `${id} dưới viên trạng thái @${when}`);
    }
  }

  window.qaCheck = async function({step, ops = 40, sampleMs = 60, minTextPx = 12} = {}){
    if (step) { location.hash = "#/" + step; await sleep(1200); }
    pause();
    const v = {R1:{count:0, ex:[]}, R2:{count:0, ex:[]}, R3:{count:0, ex:[]}, R4:{count:0, ex:[]}}, t0 = performance.now();
    const api = sc && sc.api, extra = api ? [
      () => api.scan(), () => api.newPage(), () => api.newPage(), () => api.newPage(), () => api.evict(),
      () => { const p = [...live.keys()].filter(k => k.startsWith("pg_")).pop(); if (p) api.access(p.slice(3)); },
      () => { const p = [...live.keys()].find(k => k.startsWith("pg_")); if (p) api.access(p.slice(3)); },
    ] : [];
    judge(snapshot(minTextPx), v, "đầu");
    for (let n = 0; n < ops; n++){
      if (extra.length && n % 3 === 1) extra[(n / 3 | 0) % extra.length]();
      if (!tick()){ sc.reset(); draw(LAST()); }
      const dur = (LAST() + 1) * (sc.seg || PHASE) + 450;
      for (let t = 0; t <= dur; t += sampleMs){ await sleep(sampleMs); judge(snapshot(minTextPx), v, `nhịp ${n}+${t}ms`); }
    }
    const out = {step: cur + 1, ops, viewport: innerWidth + "×" + innerHeight, giay: ((performance.now() - t0)/1000).toFixed(0)};
    for (const k in v) out[k] = v[k];
    window.__qaResult = out;
    return out;
  };
})();
