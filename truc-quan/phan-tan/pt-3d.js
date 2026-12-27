"use strict";
/* pt-3d.js: cảnh 3D cho khoá Hệ phân tán. Nạp sau pt-core.js, trước chNN.js.
   - G3: bộ vẽ 3D bằng SVG (phối cảnh, xoay quanh trục đứng, nhìn xuống theo góc pitch).
     Không dùng WebGL: mỗi khung chiếu khối, trụ, đường, chấm rồi vẽ lại thành SVG, màu theo biến CSS sáng/tối.
   - Chữ luôn là chữ SVG phẳng, quay về người xem, cỡ cố định không co theo khoảng cách (QA-RULES R3).
   - KIT3: bộ hình 3D có cùng chữ ký với bộ hình phẳng f2box, f2circ… nên các khung nhìn seqV, chartV, gridV,
     graphV vẽ được cả phẳng lẫn 3D. Mặt "floor" đặt hình trên sàn; mặt "wall" dựng biểu đồ đứng.
   - fromIso: đổi vật thể iso cũ (block, label, pill) sang vật thể 3D, nên cảnh cũ vẫn chạy.
   Toạ độ thế giới: x sang phải, y lên trên, z ra xa. */

const G3 = (() => {
  const r1 = v => Math.round(v * 10) / 10;
  const TONE = {
    base:  ["var(--surface)", "var(--muted)", "var(--ink-strong)"],
    soft:  ["var(--sunken)", "var(--card-line)", "var(--muted)"],
    accent:["var(--wash)", "var(--accent)", "var(--accent-ink)"],
    green: ["var(--green-bg)", "var(--green)", "var(--green)"],
    red:   ["var(--red-bg)", "var(--red)", "var(--red-ink)"],
    amber: ["var(--amber-bg)", "var(--amber)", "var(--amber-ink)"],
    violet:["var(--violet-bg)", "var(--violet)", "var(--violet)"],
    dark:  ["var(--ink-strong)", "var(--ink-strong)", "var(--bg)"],
    muted: ["var(--sunken)", "var(--muted)", "var(--muted)"],
    faint: ["var(--sunken)", "var(--faint)", "var(--faint)"],
  };
  const T = t => TONE[t || "base"] || TONE.base;
  const INK = t => ({ink: "var(--ink-strong)", muted: "var(--muted)", faint: "var(--faint)", line: "var(--card-line)"})[t] || T(t)[1];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

  /* máy quay: nhìn vào tâm c.at; f là hệ số phóng để khối cầu bán kính c.R vừa vùng nhìn */
  /* khung gần vuông hoặc dọc (điện thoại): giãn khoảng cách giữa các vật theo chiều sâu sàn (hoặc chiều cao tường của biểu đồ),
     không giãn hình dạng vật, để dùng phần cao còn trống và nới các nhãn ra */
  function stretchOf(c, W, H, ins = {}){
    const vw = Math.max(40, W - 2 * (ins.side || 0)), vh = Math.max(40, H - (ins.top || 0) - (ins.bot || 0));
    const tall = Math.min(1, Math.max(0, (vh / vw - .6) / .4)), wf = Math.min(1, Math.max(0, ((c.pitch ?? .9) - .3) / .5));
    return [1 + .8 * tall * (1 - wf), 1 + 1.7 * tall * wf];
  }
  function stretch(objs, k){
    const [ky, kz] = k; if (ky === 1 && kz === 1) return objs;
    const P = p => p && [p[0], p[1] * ky, p[2] * kz];
    return objs.map(o => {
      if (!o) return o;
      if (o.k === "box") return {...o, c: P(o.c), s: [o.s[0], o.s[1] * ky, o.floor ? o.s[2] * kz : o.s[2]]};
      if (o.k === "cyl") return {...o, c: P(o.c)};
      if (o.k === "dot" || o.k === "label") return {...o, p: P(o.p), from: o.from ? P(o.from) : o.from, under: o.under ? {...o.under, c: P(o.under.c), s: [o.under.s[0], o.under.s[1] * ky, o.under.s[2]]} : o.under};
      if (o.k === "line") return {...o, pts: o.pts.map(P)};
      return o;
    });
  }
  function camera(c, W, H, ins = {}){
    const top = ins.top || 0, bot = ins.bot || 0, side = ins.side || 0;
    const vw = Math.max(40, W - 2 * side), vh = Math.max(40, H - top - bot);
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const dist = c.dist || 14, f = Math.min(vw, vh * 1.25) * 0.5 * dist / (c.R || 5) * (c.zoom || 1);
    const at = c.at || [0, 0, 0], ox = side + vw / 2, oy = top + vh / 2;
    const proj = ([x, y, z]) => {
      x -= at[0]; y -= at[1]; z -= at[2];
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      const y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp;
      const d = Math.max(.5, dist + z2), s = f / d;
      return [ox + x1 * s, oy - y2 * s, d, s];
    };
    const eye = [at[0] - dist * cp * sy, at[1] + dist * sp, at[2] - dist * cp * cy];
    const lv = [-0.5, 0.85, -0.55], light = norm([lv[0] * cy + lv[2] * sy, lv[1], -lv[0] * sy + lv[2] * cy]);
    return {proj, eye, light, W, H};
  }

  const FACES = [
    [[0, 1, 0], [2, 3, 7, 6]], [[0, -1, 0], [0, 1, 5, 4]],
    [[1, 0, 0], [1, 3, 7, 5]], [[-1, 0, 0], [0, 2, 6, 4]],
    [[0, 0, 1], [4, 5, 7, 6]], [[0, 0, -1], [0, 1, 3, 2]],
  ];
  const poly = pts => pts.map(p => r1(p[0]) + "," + r1(p[1])).join(" ");
  const shadeOv = (pts, sh) => sh >= 0.35 ? `<polygon points="${pts}" fill="#fff" opacity="${(Math.round((sh - 0.35) * 16) / 100)}"/>`
                                          : `<polygon points="${pts}" fill="#000" opacity="${(Math.round((0.35 - sh) * 14) / 100)}"/>`;
  const strokeOf = (o, tn) => o.hl ? INK(o.hl) : tn[1];
  const swOf = o => o.hl ? 2.6 : 1.3;

  function drawBox(o, cam){
    const [cx, by, cz] = o.c, [w, h, d] = o.s, tn = T(o.tone), op = o.op ?? 1;
    const V = [];
    for (let i = 0; i < 8; i++) V.push([cx + (i & 1 ? w / 2 : -w / 2), by + (i & 2 ? h : 0), cz + (i & 4 ? d / 2 : -d / 2)]);
    const P = V.map(cam.proj); let s = "";
    for (const [n, ix] of FACES){
      const fc = ix.reduce((a, i) => [a[0] + V[i][0] / 4, a[1] + V[i][1] / 4, a[2] + V[i][2] / 4], [0, 0, 0]);
      const te = [cam.eye[0] - fc[0], cam.eye[1] - fc[1], cam.eye[2] - fc[2]];
      if (n[0] * te[0] + n[1] * te[1] + n[2] * te[2] <= 0) continue;
      const pts = poly(ix.map(i => P[i])), L = cam.light, sh = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
      s += `<polygon points="${pts}" style="fill:${o.fill || tn[0]}"/>${shadeOv(pts, sh)}<polygon points="${pts}" fill="none" style="stroke:${strokeOf(o, tn)}" stroke-width="${swOf(o)}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>`;
    }
    return `<g opacity="${op}">${s}</g>`;
  }
  /* trụ tròn đứng (nút đồ thị, sự kiện): vỏ là bao lồi của hai vòng tròn, nắp trên tô riêng */
  function drawCyl(o, cam){
    const [cx, by, cz] = o.c, r = o.r, h = o.h, n = 28, tn = T(o.tone), op = o.op ?? 1;
    const top = [], bot = [];
    for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; top.push(cam.proj([cx + Math.cos(a) * r, by + h, cz + Math.sin(a) * r])); bot.push(cam.proj([cx + Math.cos(a) * r, by, cz + Math.sin(a) * r])); }
    const hullPts = hull2([...top, ...bot]), st = strokeOf(o, tn), sw = swOf(o), da = o.dash ? ' stroke-dasharray="5 4"' : "";
    const tp = poly(top), hp = poly(hullPts);
    let s = `<polygon points="${hp}" style="fill:${tn[0]}"/><polygon points="${hp}" fill="#000" opacity=".08"/>`;
    s += `<polygon points="${tp}" style="fill:${tn[0]}"/>${shadeOv(tp, cam.light[1])}`;
    s += `<polygon points="${hp}" fill="none" style="stroke:${st}" stroke-width="${sw}" stroke-linejoin="round"${da}/><polygon points="${tp}" fill="none" style="stroke:${st}" stroke-width="${Math.max(1, sw - .6)}"${da}/>`;
    return `<g opacity="${op}">${s}</g>`;
  }
  function hull2(P){
    const pts = P.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of pts.slice().reverse()){ while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function drawLine(o, cam){
    const P = o.pts.map(cam.proj), col = o.ink ? INK(o.ink) : INK(o.tone || "muted"), w = o.w || 2;
    let pts = P;
    let head = "";
    if (o.arrow && P.length >= 2){
      const B = P[P.length - 1]; let A = P[P.length - 2];
      for (let i = P.length - 2; i >= 0 && Math.hypot(B[0] - A[0], B[1] - A[1]) < 4; i--) A = P[i];
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, hl = 10, hw = 5.5;
      const bx = B[0] - ux * hl, by = B[1] - uy * hl;
      head = `<polygon points="${r1(B[0])},${r1(B[1])} ${r1(bx - uy * hw)},${r1(by + ux * hw)} ${r1(bx + uy * hw)},${r1(by - ux * hw)}" style="fill:${col}"/>`;
      pts = P.slice(0, -1).concat([[bx, by]]);
    }
    let cross = "";
    if (o.cross){ const B = P[P.length - 1]; cross = `<path d="M${r1(B[0] - 7)} ${r1(B[1] - 7)}L${r1(B[0] + 7)} ${r1(B[1] + 7)}M${r1(B[0] + 7)} ${r1(B[1] - 7)}L${r1(B[0] - 7)} ${r1(B[1] + 7)}" style="stroke:var(--red)" stroke-width="3" stroke-linecap="round"/>`; }
    return `<g opacity="${o.op ?? 1}"><polyline points="${poly(pts)}" fill="none" style="stroke:${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash === true ? "6 5" : o.dash}"` : ""}/>${head}${cross}</g>`;
  }
  function drawDot(o, cam){
    const [X, Y, , s] = cam.proj(o.p), r = Math.max(o.min || 4, o.r * s), tn = T(o.tone);
    return `<g opacity="${o.op ?? 1}"><circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(r)}" style="fill:${o.fill ? tn[1] : tn[0]};stroke:${tn[1]}" stroke-width="1.8"/>` +
      `<circle cx="${r1(X - r * .3)}" cy="${r1(Y - r * .3)}" r="${r1(r * .3)}" fill="#fff" opacity=".35"/></g>`;
  }
  function drawGrid(o, cam){
    let s = "";
    const line = (a, b) => { const A = cam.proj(a), B = cam.proj(b); s += `M${r1(A[0])} ${r1(A[1])}L${r1(B[0])} ${r1(B[1])}`; };
    for (let x = o.x0; x <= o.x1 + 1e-6; x += o.step) line([x, 0, o.z0], [x, 0, o.z1]);
    for (let z = o.z0; z <= o.z1 + 1e-6; z += o.step) line([o.x0, 0, z], [o.x1, 0, z]);
    return `<path d="${s}" fill="none" style="stroke:var(--grid)" stroke-width="1"/>`;
  }

  /* ---------- nhãn ----------
     style "tag": khung viền (nhãn nổi, có thể đẩy tránh nhau); "pill": viên tô màu; "plain": chữ trên nền mờ;
     "in": chữ trên mặt vật thể, không nền. lines [{text, size, weight, color}] hoặc text/sub. */
  const CW = 0.58;
  const twid = (t, sz) => String(t).length * sz * CW;
  function labelLines(o){
    if (o.lines){
      const L = o.lines.map((l, i) => typeof l === "string" ? {text: l, size: i ? 12.5 : 14} : l);
      /* màn hẹp: nhãn tên làn, tên hàng gộp thành một dòng cho khỏi đè làn bên cạnh */
      if (o.fold && FOLD && L.length > 1) return [{...L[0], text: L.map(l => l.text).join(" · "), size: Math.min(L[0].size || 14, 13)}];
      return L;
    }
    const L = [{text: o.text, size: o.size || (o.style === "pill" ? 12 : 13), weight: o.weight}];
    if (o.sub) L.push({text: o.sub, size: 12});
    return L;
  }
  /* cỡ chữ nhãn co lại trên màn hẹp (điện thoại) để các làn, hàng không đè nhau */
  let TS = 1, FOLD = false;
  function measure(o){
    const L = labelLines(o).map(l => ({...l, size: (l.size || 13) * TS})), gap = (o.gap || 17) * TS;
    const padX = o.style === "in" ? 2 : o.style === "pill" ? 11 : 7, padY = o.style === "in" ? 1 : o.style === "pill" ? 4 : 3;
    const w = Math.max(...L.map(l => twid(l.text, l.size || 13))) + 2 * padX;
    const h = (L.length - 1) * gap + (L[0].size || 13) * 1.25 + 2 * padY;
    return {L, w, h, gap, padX, padY};
  }
  function placeLabels(labels, cam){
    const {W, H} = cam;
    const items = labels.map(o => {
      let [X, Y, d] = cam.proj(o.p);
      /* nhãn "dưới vật": bám mép dưới của hộp trên màn hình, đúng ở mọi góc xoay */
      if (o.under){ const u = o.under, q = [];
        for (const dx of [-.5, .5]) for (const dz of [-.5, .5]) q.push(cam.proj([u.c[0] + dx * u.s[0], u.c[1], u.c[2] + dz * u.s[2]]));
        X = q.reduce((t, v) => t + v[0], 0) / 4; Y = Math.max(...q.map(v => v[1])) + 5; d = Math.min(...q.map(v => v[2])); }
      const m = measure(o), a = o.under ? "middle" : o.anchor || "middle", va = o.under ? "top" : o.valign || "bottom";
      let x = a === "start" ? X - m.padX : a === "end" ? X - m.w + m.padX : X - m.w / 2;
      let y = va === "center" ? Y - m.h / 2 : va === "top" ? Y : Y - m.h;
      x += o.dx || 0; y += o.dy || 0;
      return {o, m, x, y, d, ax: X, ay: Y};
    });
    /* nhãn cố định (in, plain) đặt trước; nhãn nổi (tag, pill) đặt sau và được đẩy tránh */
    const isFree = i => (i.o.style === "tag" || i.o.style === "pill" || i.o.free) && !i.o.pin;
    const fixed = items.filter(i => !isFree(i));
    const free = items.filter(isFree).sort((a, b) => (b.o.pri || 0) - (a.o.pri || 0) || a.d - b.d);
    const placed = [];
    const clampIn = it => { it.x = Math.min(Math.max(it.x, 2), W - it.m.w - 2); it.y = Math.min(Math.max(it.y, 2), H - it.m.h - 2); };
    for (const it of fixed){ if (it.o.clamp !== false) clampIn(it); placed.push(it); }
    const over = (it, x, y) => placed.reduce((t, p) => { const ox = Math.min(x + it.m.w + 2, p.x + p.m.w + 2) - Math.max(x, p.x), oy = Math.min(y + it.m.h + 2, p.y + p.m.h + 2) - Math.max(y, p.y);
      return t + (ox > 0 && oy > 0 ? ox * oy : 0); }, 0);
    for (const it of free){
      clampIn(it);
      if (over(it, it.x, it.y) > 0){
        /* thử các chỗ quanh điểm neo, chọn chỗ gần nhất không chồng, nếu không có thì chỗ chồng ít nhất */
        let best = null;
        for (let r = 1; r <= 7; r++) for (const [kx, ky] of [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]){
          const x = Math.min(Math.max(it.x + kx * r * (it.m.w * .5 + 4) * .6, 2), W - it.m.w - 2), y = Math.min(Math.max(it.y + ky * r * (it.m.h + 4) * .6, 2), H - it.m.h - 2);
          const dd = Math.hypot(x - it.x, y - it.y);
          if (it.o.free && !it.o.style.match(/tag|pill/) && dd > 34) continue;   /* nhãn chữ thường chỉ được nhích gần chỗ của nó */
          const sc = over(it, x, y) * 50 + dd;
          if (!best || sc < best[0]) best = [sc, x, y];
        }
        if (best && over(it, best[1], best[2]) < over(it, it.x, it.y)){ it.x = best[1]; it.y = best[2]; }
      }
      placed.push(it);
    }
    return placed;
  }
  function drawLabel(it){
    const o = it.o, m = it.m, tn = T(o.tone), op = o.op ?? 1;
    let s = "";
    if (o.style === "tag") s += `<rect x="${r1(it.x)}" y="${r1(it.y)}" width="${r1(m.w)}" height="${r1(m.h)}" rx="7" style="fill:var(--surface);stroke:${o.tone ? tn[1] : "var(--card-line)"}" fill-opacity=".94"/>`;
    else if (o.style === "pill"){ const pt = PILL[o.tone || "dark"] || PILL.dark; s += `<rect x="${r1(it.x)}" y="${r1(it.y)}" width="${r1(m.w)}" height="${r1(m.h)}" rx="${r1(m.h / 2)}" style="fill:${pt[0]};stroke:${pt[2]}"/>`; }
    else if (o.style !== "in" && o.bg !== false) s += `<rect x="${r1(it.x)}" y="${r1(it.y)}" width="${r1(m.w)}" height="${r1(m.h)}" rx="4" style="fill:var(--bg)" opacity=".78"/>`;
    const a = o.anchor || "middle", tx = o.style === "tag" || o.style === "pill" || a === "middle" ? it.x + m.w / 2 : a === "start" ? it.x + m.padX : it.x + m.w - m.padX;
    const ta = o.style === "tag" || o.style === "pill" || a === "middle" ? "middle" : a;
    m.L.forEach((l, i) => {
      const sz = l.size || 13, y = it.y + m.padY + sz * .95 + i * m.gap;
      const col = l.color ? `var(${l.color})` : o.style === "pill" ? (PILL[o.tone || "dark"] || PILL.dark)[1] : o.style === "in" ? tn[2] : o.style === "tag" && o.tone && i === 0 ? tn[2] : i ? "var(--muted)" : "var(--ink-strong)";
      s += `<text x="${r1(tx)}" y="${r1(y)}" text-anchor="${ta}" font-size="${sz}" font-weight="${l.weight || (i ? 600 : 750)}" style="fill:${col}">${esc(l.text)}</text>`;
    });
    return `<g opacity="${op}">${s}</g>`;
  }
  const PILL = {accent: ["var(--wash)", "var(--accent-ink)", "var(--accent)"], dark: ["var(--ink-strong)", "var(--bg)", "var(--ink-strong)"],
    green: ["var(--green-bg)", "var(--green)", "var(--green)"], red: ["var(--red-bg)", "var(--red-ink)", "var(--red)"], amber: ["var(--amber-bg)", "var(--amber-ink)", "var(--amber)"],
    violet: ["var(--violet-bg)", "var(--violet)", "var(--violet)"]};

  /* tiêu đề màn: cố định ở góc trên trái màn hình, dưới viên trạng thái */
  function drawTitle(o, W){
    return o.lines.map((l, i) => { const L = typeof l === "string" ? {text: l} : l, sz = L.size || (i ? 13 : 15);
      return `<text x="2" y="${r1((o.y ?? 56) + i * 19)}" font-size="${sz}" font-weight="${L.weight || (i ? 600 : 800)}" style="fill:var(${L.color || (i ? "--muted" : "--ink-strong")})">${esc(L.text)}</text>`; }).join("");
  }

  /* một khung: lưới sàn, vật nằm sàn, vật thể từ xa tới gần, nhãn, tiêu đề */
  function frame(objs, c, W, H, ins){
    objs = stretch(objs, stretchOf(c, W, H, ins));
    const cam = camera(c, W, H, ins), back = [], mid = [], labels = [], tops = [];
    TS = Math.min(1, Math.max(.92, W / 560)); FOLD = W < 480;
    for (const o of objs){
      if (!o || (o.op ?? 1) <= .01) continue;
      if (o.k === "label"){ labels.push(o); continue; }
      if (o.k === "title"){ tops.push(o); continue; }
      if (o.k === "grid" || o.floor){ back.push(o); continue; }
      const ref = o.k === "box" ? [o.c[0], o.c[1] + o.s[1] / 2, o.c[2]] : o.k === "cyl" ? [o.c[0], o.c[1] + o.h / 2, o.c[2]] : o.k === "dot" ? o.p : o.pts[Math.floor(o.pts.length / 2)];
      mid.push([cam.proj(ref)[2] - (o.bias || 0), o]);
    }
    mid.sort((a, b) => b[0] - a[0]);
    back.sort((a, b) => (a.layer || 0) - (b.layer || 0));
    const one = o => o.k === "box" ? drawBox(o, cam) : o.k === "cyl" ? drawCyl(o, cam) : o.k === "dot" ? drawDot(o, cam) : o.k === "grid" ? drawGrid(o, cam) : drawLine(o, cam);
    const placed = placeLabels(labels, cam);
    const svg = back.map(one).join("") + mid.map(([, o]) => one(o)).join("") + placed.map(drawLabel).join("") + tops.map(o => drawTitle(o, W)).join("");
    return {svg, labels: placed, cam};
  }

  /* các điểm đặc trưng của vật thể (góc hộp, mép trụ, đầu đường, neo nhãn) để khớp khung nhìn trên màn hình */
  function ptsOf(objs){
    const P = [];
    for (const o of objs){
      if (!o || o.k === "grid" || o.k === "title" || o.k === "cam") continue;
      if (o.k === "box"){ for (const dx of [-.5, .5]) for (const dz of [-.5, .5]) for (const dy of [0, 1]) P.push([o.c[0] + dx * o.s[0], o.c[1] + dy * o.s[1], o.c[2] + dz * o.s[2]]); }
      else if (o.k === "cyl"){ for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (const dy of [0, 1]) P.push([o.c[0] + dx * o.r, o.c[1] + dy * o.h, o.c[2] + dz * o.r]); }
      else if (o.k === "dot") P.push(o.p);
      else if (o.k === "line") P.push(...o.pts);
      else if (o.k === "label" && !o.under) P.push(o.p);
    }
    return P;
  }
  /* chọn tâm nhìn và bán kính để toàn bộ điểm nằm gọn giữa vùng vẽ (trừ dải tiêu đề, chú thích) ở góc c */
  function fitCam(P, c, W, H, ins = {}){
    if (!P.length) return {at: c.at || [0, 0, 0], R: c.R || 5};
    const [ky, kz] = stretchOf(c, W, H, ins); P = P.map(p => [p[0], p[1] * ky, p[2] * kz]);
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const p of P) for (let i = 0; i < 3; i++){ b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i]); }
    let at = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], R = Math.max(1.5, .5 * Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]));
    const top = ins.top || 0, bot = ins.bot || 0, side = ins.side || 0, vw = W - 2 * side, vh = H - top - bot, ox = side + vw / 2, oy = top + vh / 2;
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp];
    /* lề: chừa chỗ cho nhãn dưới vật (~34px) và nhãn hai bên (~40px) */
    const mx = Math.min(44, vw * .1), mTop = 14, mBot = 40;
    for (let it = 0; it < 6; it++){
      const cam = camera({...c, at, R}, W, H, ins);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of P){ const q = cam.proj(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const cx = (x0 + x1) / 2, cyy = (y0 - mTop + y1 + mBot) / 2, sc = Math.max((x1 - x0) / (vw - 2 * mx), (y1 - y0) / (vh - mTop - mBot), .2);
      const s0 = cam.proj(at)[3];
      for (let i = 0; i < 3; i++) at[i] += right[i] * (cx - ox) / s0 - up[i] * (cyy - oy) / s0;
      R = Math.max(1, R * sc);
    }
    return {at, R};
  }

  /* hộp bao thế giới của các vật thể (để khớp khung nhìn) */
  function bounds(objs){
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], add = p => { for (let i = 0; i < 3; i++){ b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i]); } };
    for (const o of objs){
      if (!o) continue;
      if (o.k === "box"){ add([o.c[0] - o.s[0] / 2, o.c[1], o.c[2] - o.s[2] / 2]); add([o.c[0] + o.s[0] / 2, o.c[1] + o.s[1], o.c[2] + o.s[2] / 2]); }
      else if (o.k === "cyl"){ add([o.c[0] - o.r, o.c[1], o.c[2] - o.r]); add([o.c[0] + o.r, o.c[1] + o.h, o.c[2] + o.r]); }
      else if (o.k === "dot" || o.k === "label") add(o.p);
      else if (o.k === "line") o.pts.forEach(add);
    }
    return b[0] > b[3] ? null : b;
  }
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const arc = (a, b, h, n = 24) => { const pts = []; for (let i = 0; i <= n; i++){ const u = i / n; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)]); } return pts; };
  return {frame, camera, bounds, ptsOf, fitCam, ease, lerp, arc, measure, twid, T, INK};
})();

/* =====================================================================
   KIT3: bộ hình 3D cùng chữ ký với bộ hình phẳng (xem pt-core.js, mục Hình phẳng).
   Toạ độ màn hình phẳng (X, Y) đổi sang thế giới theo mặt phẳng:
     floor: x = X/50, z = Y/50, nằm trên sàn (sơ đồ thời gian, bảng, đồ thị)
     wall:  x = X/50, y = (base − Y)/50, z = 0, dựng đứng (biểu đồ)
   ===================================================================== */
const KS = 1 / 50;
const TVAR = t => ({accent: "--accent", green: "--green", red: "--red", amber: "--amber-ink", violet: "--violet", dark: "--ink-strong"})[t] || "--muted";
function KIT3(plane = "floor", base = 290){
  const W = plane === "wall";
  const at = (X, Y, lift = 0) => W ? [X * KS, (base - Y) * KS, -lift] : [X * KS, lift, -Y * KS];
  const txtCol = c => c ? c : undefined;
  return {
    plane,
    box(id, X, Y, w, h, o = {}){
      const out = [];
      if (W){
        const solid = o.solid !== false, dep = solid ? .55 : .05;
        out.push({id, k: "box", c: [(X + w / 2) * KS, (base - Y - h) * KS, solid ? 0 : .3], s: [w * KS, h * KS, dep], tone: o.tone, hl: o.hl, op: o.opacity ?? (solid ? 1 : .55), dash: o.dash, floor: !solid, layer: -1});
      } else {
        const th = o.solid === false ? .05 : o.hl ? .42 : .16;
        out.push({id, k: "box", c: [(X + w / 2) * KS, 0, -(Y + h / 2) * KS], s: [w * KS, th, h * KS], tone: o.tone, hl: o.hl, op: o.opacity, dash: o.dash, floor: o.solid === false, layer: 1});
        if (o.text !== undefined && o.text !== "") out.push({id: id + "~t", k: "label", style: "in", p: [(X + w / 2) * KS, th, -(Y + h / 2) * KS], valign: "center", lines: [{text: String(o.text), size: o.size || 14, weight: 800}], tone: o.tone, op: o.opacity});
        if (o.sub) out.push({id: id + "~s", k: "label", style: "plain", p: [(X + w / 2) * KS, 0, -(Y + h + 13) * KS], valign: "center", lines: [{text: o.sub, size: 12.5, color: "--muted", weight: 650}], op: o.opacity});
      }
      return out;
    },
    circ(id, X, Y, R, o = {}){
      const out = [];
      if (W){ out.push({id, k: "dot", p: at(X, Y), r: R * KS, tone: o.tone, fill: false, op: o.opacity, min: 5}); return out; }
      const h = o.solid === false ? .1 : .38;
      out.push({id, k: "cyl", c: at(X, Y), r: R * KS, h, tone: o.tone, hl: o.hl, op: o.opacity, dash: o.dash});
      if (o.text !== undefined && o.text !== "") out.push({id: id + "~t", k: "label", style: "in", p: at(X, Y, h), valign: "center", lines: [{text: String(o.text), size: o.size || 14, weight: 800}], tone: o.tone, op: o.opacity});
      if (o.sub){ const sy = o.subUp ? Y - R - 13 : Y + R + 15; out.push({id: id + "~s", k: "label", style: "plain", p: at(X, sy), valign: "center", lines: [{text: o.sub, size: 12.5, color: "--muted", weight: 650}], op: o.opacity}); }
      return out;
    },
    line(id, X1, Y1, X2, Y2, o = {}){
      const out = [], lift = W ? 0 : .03;
      const a = at(X1, Y1, lift), b = at(X2, Y2, lift);
      const pts = o.arc ? G3.arc(a, b, o.arc) : [a, b];
      out.push({id, k: "line", pts, tone: o.tone || "muted", w: o.w || 2, dash: o.dash, arrow: o.arrow, cross: o.cross, op: o.opacity, floor: !o.arc, layer: 2});
      if (o.text){
        const t = o.at ?? .5, m = o.arc ? pts[Math.round(t * (pts.length - 1))] : [G3.lerp(a[0], b[0], t), G3.lerp(a[1], b[1], t), G3.lerp(a[2], b[2], t)];
        out.push({id: id + "~t" + o.text, k: "label", style: "plain", free: true, p: m, valign: "center", dx: o.tdx || 0, dy: o.arc ? -12 : (o.tdy ?? -12), lines: [{text: o.text, size: o.size || 12.5, weight: 750, color: o.tcolor ? o.tcolor.replace(/^var\((--[\w-]+)\)$/, "$1") : TVAR(o.tone)}], op: o.opacity});
      }
      return out;
    },
    path(id, pts, o = {}){
      return [{id, k: "line", pts: pts.map(([X, Y]) => at(X, Y, W ? 0 : .03)), tone: o.tone || "accent", w: o.w || 3, dash: o.dash ? "7 5" : null, op: o.opacity, layer: 3, floor: !W, bias: W ? 1 : 0}];
    },
    dot(id, X, Y, text, o = {}){
      const lift = W ? 0 : .3, out = [], p = at(X, Y, lift);
      out.push({id, k: "dot", p, r: .17, tone: o.tone || "accent", fill: !text, op: o.opacity, from: o.from ? at(...o.from, lift) : null, arc: o.arc, bias: .5});
      if (text) out.push({id: id + "~t", k: "label", style: "pill", tone: o.tone || "accent", p, valign: "center", pin: true, lines: [{text: String(text), size: 12, weight: 800}], from: o.from ? at(...o.from, lift) : null, arc: o.arc, op: o.opacity});
      return out;
    },
    text(id, X, Y, lines, o = {}){
      const L = lines.map((l, i) => typeof l === "string" ? {text: l, size: i ? 13 : 15} : l), an = o.anchor || "start";
      return [{id, k: "label", style: "plain", p: at(X, Y), anchor: an, valign: "center", lines: L, gap: o.gap || 19, op: o.opacity, bg: o.bg,
        fold: an === "start" && L.length > 1, free: !W && an === "middle"}];
    },
    pill(id, X, Y, text, tone = "dark"){
      return [{id, k: "label", style: "pill", tone, p: at(X, Y, W ? 0 : .2), valign: "center", lines: [{text, size: 12, weight: 750}], pri: 2}];
    },
    title(lines){ return [{id: "ttl", k: "title", lines}]; },
  };
}

/* =====================================================================
   Cảnh 3D: scene3 giống scene2 (màn, nhịp, tiêu đề, chú thích) nhưng vẽ bằng KIT3.
   Mỗi cảnh có cam: góc nhìn chuẩn (dễ đọc nhất) theo kiểu hình; màn trộn đổi góc theo khung nhìn của màn.
   ===================================================================== */
const CAM3 = {
  seq:   {yaw: -.04, pitch: .98},
  grid:  {yaw: -.04, pitch: .98},
  graph: {yaw: -.1, pitch: .9},
  chart: {yaw: -.3, pitch: .3},
  iso:   {yaw: -.42, pitch: .74},
};
const flat3 = a => a.flat ? a.flat(1) : [].concat(...a);
function scene3(o){
  const F = [];
  o.acts.forEach((a, ai) => a.beats.forEach((b, bi) => F.push({a, ai, b, bi, n: F.length})));
  if (o.prep) o.prep(F);
  let k = -1;
  const title = f => {
    if (!f) return [{text: o.idleTitle, size: 15}].concat(o.idleSub ? [{text: o.idleSub, size: 13}] : []);
    const col = f.a.fail ? "--red" : f.a.fix ? "--green" : "--ink-strong", sub = f.b.sub ?? f.a.sub;
    return [{text: f.a.t, size: 15, color: col}].concat(sub ? [{text: sub, size: 13}] : []);
  };
  return {
    is3d: true, phases: o.phases || 3, seg: o.seg || 680, tick: o.tick || 2900,
    reset(){ k = -1; }, step(){ if (k >= F.length - 1) return false; k++; return true; },
    ents(ph){
      const f = F[k] || null, out = flat3(o.draw(f, ph));
      out.push({id: "ttl", k: "title", lines: title(f)});
      const cam = (o.camOf && o.camOf(f)) || o.cam;
      if (cam) out.push({id: "cam", k: "cam", ...cam});
      return out;
    },
    caption(){ const f = F[k]; return f ? f.b.cap : o.idle; },
  };
}
/* mỗi khung nhìn vẽ bằng bộ hình K; vật thể 3D trả về dạng mảng nên được làm phẳng */
const viewOf = (V, o, K) => { const v = V(o, K); return {prep: v.prep, draw: (f, ph) => flat3(v.draw(f, ph))}; };
const seq3 = o => scene3({cam: CAM3.seq, ...o, ...viewOf(seqV, o, KIT3("floor"))});
const grid3 = o => scene3({cam: CAM3.grid, ...o, ...viewOf(gridV, o, KIT3("floor"))});
const graph3 = o => scene3({cam: CAM3.graph, ...o, ...viewOf(graphV, o, KIT3("floor"))});
const chart3 = o => scene3({cam: CAM3.chart, ...o, ...viewOf(chartV, o, KIT3("wall", o.Y1 ?? 290))});
/* màn trộn: a.view là một trong "seq", "chart", "grid", "graph" kèm tuỳ chọn riêng a.vo; hoặc a.view là khung nhìn tạo sẵn bằng V3 */
const V3 = (kind, opts) => {
  const V = {seq: seqV, chart: chartV, grid: gridV, graph: graphV}[kind];
  const K = kind === "chart" ? KIT3("wall", opts.Y1 ?? 290) : KIT3("floor");
  return {...viewOf(V, opts, K), kind, cam: {...CAM3[kind], ...(opts.cam || {})}};
};
function mix3(o){
  const views = [];
  o.acts.forEach(a => { if (!views.includes(a.view)) views.push(a.view); });
  return scene3({...o,
    prep(F){ views.forEach(v => v.prep && v.prep(F.filter(f => f.a.view === v))); },
    camOf: f => { const v = f ? f.a.view : (o.idleView || views[0]); return {...v.cam, key: "v" + views.indexOf(v)}; },
    draw(f, ph){
      const v = f ? f.a.view : (o.idleView || views[0]), vi = views.indexOf(v);
      return v.draw(f, ph).map(e => ({...e, id: `v${vi}_${e.id}`}));
    }});
}

/* =====================================================================
   fromIso: vật thể iso cũ (đơn vị điểm ảnh iso) → vật thể 3D. 1 đơn vị thế giới = 40 đơn vị iso.
   iso (x, y, z): x, y trên sàn, z lên trên → thế giới (x, z, y).
   ===================================================================== */
const IS = 1 / 40;
const PAL3 = {cream: "base", pad: "soft", gray: "soft", dark: "dark", accent: "accent", amber: "amber", green: "green", rose: "red"};
function fromIso(s){
  if (s.k) return [s];
  const op = s.opacity ?? 1, out = [];
  const W3 = ([x, y, z = 0]) => [x * IS, z * IS, -y * IS];
  if (s.kind === "block"){
    const [x, y, z = 0] = s.pos, c = W3([x + s.w / 2, y + s.d / 2, z]);
    const from = s.from ? W3([s.from[0] + s.w / 2, s.from[1] + s.d / 2, s.from[2] || 0]) : null;
    const tone = PAL3[s.pal || "cream"] || "base";
    out.push({id: s.id, k: "box", c, s: [s.w * IS, s.h * IS, s.d * IS], tone, hl: s.hl, op, from, floor: !!s.ground, layer: s.ground ? 0 : undefined, bias: s.fx ? .4 : 0, fx: !!s.fx});
    const topY = c[1] + s.h * IS;
    if (s.top && s.top.text !== undefined && s.top.text !== "")
      out.push({id: s.id + "~t", k: "label", style: s.fx ? "pill" : "in", tone: s.fx ? tone : tone, p: [c[0], topY, c[2]], valign: "center", pin: true,
        lines: [{text: String(s.top.text), size: Math.max(12, s.top.size || 13), weight: 800}], op, from: from ? [from[0], from[1] + s.h * IS, from[2]] : null});
    const f = s.front;
    if (f){
      const t = [f.label, f.panel, f.text, f.sub].filter(v => v !== undefined && v !== "");
      if (t.length) out.push({id: s.id + "~f", k: "label", style: "plain", p: [c[0], c[1] + s.h * IS * .5, c[2] - s.d * IS / 2], valign: "center",
        lines: t.map((v, i) => ({text: String(v), size: i ? 12 : 13, weight: i ? 650 : 800})), op});
    }
    if (s.bits) out.push({id: s.id + "~b", k: "label", style: "plain", p: [c[0] + s.w * IS / 2, c[1] + s.h * IS * .5, c[2]], valign: "center", anchor: "start",
      lines: [{text: s.bits.map(([n, v]) => n + " " + v).join("  "), size: 12, weight: 700}], op});
    return out;
  }
  if (s.kind === "label"){
    const p = W3(s.pos), L = s.lines.map((l, i) => ({text: l.text, size: Math.max(12, l.size || 12), weight: l.weight || (i ? 600 : 800), color: l.color || (i ? "--muted" : "--ink-strong")}));
    if (s.id === "tAct") return [{id: "ttl", k: "title", lines: L}];
    return [{id: s.id, k: "label", style: "plain", p, isoUnder: (s.anchor || "middle") === "middle" && s.valign === "top" && s.ground, anchor: s.anchor || "start", valign: s.valign === "top" ? "top" : s.valign === "bottom" ? "bottom" : "center", lines: L, gap: s.gap || 17, op}];
  }
  if (s.kind === "pill") return [{id: s.id, k: "label", style: "pill", tone: s.tone || "accent", p: W3(s.pos), valign: "center", lines: [{text: s.text, size: 12, weight: 750}], op, pri: 2}];
  if (s.kind === "ring") return [];
  if (s.kind === "arrow"){ const a = W3(s.pos), b = W3([s.pos[0] + s.to[0], s.pos[1] + s.to[1], 0]); return [{id: s.id, k: "line", pts: [[a[0], .03, a[2]], [b[0], .03, b[2]]], tone: "accent", w: 2.4, dash: "5 4", arrow: true, floor: true, layer: 2, op}]; }
  return [];
}
/* chuẩn hoá đầu ra của một cảnh bất kỳ thành vật thể 3D */
function to3d(specs, sc){
  const out = flat3(specs.map(fromIso));
  const boxes = out.filter(o => o.k === "box" && !o.floor && !o.fx);
  for (const l of out){
    if (!l.isoUnder) continue;
    let best = null;
    for (const b of boxes){ const dd = Math.hypot(l.p[0] - b.c[0], l.p[2] - b.c[2]); if (dd < 2.6 && (!best || dd < best[0])) best = [dd, b]; }
    if (best) l.under = best[1];
  }
  if (!out.some(o => o.k === "cam")) out.push({id: "cam", k: "cam", ...((sc && sc.cam) || CAM3.iso)});
  return out;
}
if (typeof module !== "undefined") module.exports = {G3, KIT3, scene3, seq3, grid3, graph3, chart3, mix3, V3, fromIso, to3d, CAM3};
