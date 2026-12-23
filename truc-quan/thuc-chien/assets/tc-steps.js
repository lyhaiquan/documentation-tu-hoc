/* Bên dưới lớp vỏ: bộ máy animation TỪNG BƯỚC dùng chung.
   Bài chỉ cần khai báo kịch bản (các chế độ, mỗi chế độ nhiều bước) và một hàm draw vẽ một bước.

   TC.stepper({
     el: "#demo", vb: [900, 372], aria: "mô tả cảnh",
     modes: [{ name: "Tên tab", sub: "dòng phụ", steps: [{ n: "lời dẫn", term: [["$ lệnh","p"],["kết quả","ok"]], hl: ["khóa"], bad: ["khóa"], ...dữ liệu riêng }] }],
     legend: [["hit","trả về"], ["fail","lỗi"]],         // tùy chọn: chấm màu + chữ
     term: true,                                         // tùy chọn: ô terminal cộng dồn dòng qua các bước
     table: { title: "Bảng", rows: [["khóa","Tên"]], values: m => ({khóa:"giá trị"}) },   // tùy chọn: bảng tô sáng theo step.hl/bad
     draw(g, S, M, i) { ... }                            // vẽ bước S (thứ i) của chế độ M bằng các hàm của g
   });

   Các hàm vẽ trong g (đơn vị viewBox):
     g.box(x,y,w,h,{title,sub,state:"hl"|"ok"|"bad"|"ghost",fill:"none",key,r})   ô, chữ canh trái trong ô
     g.text(x,y,s,{size,anchor,weight,color,mono,key})
     g.arrow([x1,y1],[x2,y2],nhãn,{bad,ok,key})          mũi tên có nghĩa, nhãn ở giữa
     g.dot(x,y,{color,r,key,label})
     g.line([x1,y1],[x2,y2],{color,dash,width})
     g.c(tên) → màu theo chế độ (ent, line, mu, text, acc, ok, bad, warn, purple, blue, panel, panel2)
   key: phần tử mới xuất hiện so với bước trước sẽ hiện dần (fade-in).                                    */
(function () {
  window.TC = window.TC || {};
  TC.stepper = opt => {
    const host = document.querySelector(opt.el);
    const [W, H] = opt.vb || [900, 372];
    host.classList.add("demo");
    host.innerHTML = `
      <div class="modes" id="modes">${opt.modes.map((m, i) =>
        `<button class="mode${i ? "" : " on"}" data-m="${i}">${m.name}${m.sub ? `<small>${m.sub}</small>` : ""}</button>`).join("")}</div>
      <svg class="stage" id="stage" viewBox="0 0 ${W} ${H}" role="img" aria-label="${opt.aria || ""}"></svg>
      ${opt.legend ? `<div class="legend">${opt.legend.map(([k, t]) => `<span class="k ${k}">${t}</span>`).join("")}</div>` : ""}
      ${opt.term || opt.table ? `<div class="below">${opt.term ? '<div class="term"></div>' : ""}${opt.table ? `<div class="elf"><h4>${opt.table.title}</h4><table></table></div>` : ""}</div>` : ""}
      <div class="narr"><div class="clock">Bước 1</div><div class="txt"></div></div>
      <div class="stepbar" id="stepbar"></div>
      <div class="ctrl">
        <button class="cbtn prev">◀ Lùi</button>
        <button class="cbtn play">▶ Tự chạy</button>
        <button class="cbtn next">Tiếp ▶</button>
        <button class="cbtn restart">↺ Từ đầu</button>
        <label>Tốc độ <input type="range" class="speed" min="0.5" max="2" step="0.25" value="1"><span class="spv">1×</span></label>
      </div>`;
    if (!opt.table !== !opt.term) host.querySelector(".below").style.gridTemplateColumns = "1fr";
    const svg = host.querySelector("svg"), KIT = TC.svgKit(svg, W), el = KIT.el, css = TC.css;
    const $ = s => host.querySelector(s);
    let mode = 0, step = 0, playing = false, timer = null, speed = 1, prevKeys = new Set(), curKeys = new Set();

    const C = () => ({
      ent: css("--ent"), line: css("--entline"), mu: css("--muted"), text: css("--text"), acc: css("--accent"),
      ok: css("--hit"), bad: css("--fail"), warn: css("--miss"), purple: css("--refresh"), blue: css("--wait"),
      panel: css("--panel"), panel2: css("--panel2"), mono: css("--mono"),
      // sắc riêng cho CHỮ có màu: đủ tương phản trên nền ô ở cả hai chế độ
      t: { acc: css("--accent-t"), ok: css("--hit-t"), warn: css("--miss-t"), bad: css("--fail-t"), purple: css("--refresh-t"), blue: css("--wait-t") },
    });
    let col = C();
    const wrap = key => {
      if (key) curKeys.add(key);
      return el("g", { class: key && !prevKeys.has(key) ? "appear" : "" });
    };
    const g = {
      c: n => col[n] || n,
      text(x, y, s, o = {}) {
        const p = wrap(o.key);
        const t = el("text", { x, y, "text-anchor": o.anchor || "start", "font-size": o.size || 16, "font-weight": o.weight || 400,
          fill: o.color ? col.t[o.color] || g.c(o.color) : col.text, ...(o.mono ? { "font-family": col.mono } : {}),
          ...(o.halo ? { "paint-order": "stroke", stroke: col.panel, "stroke-width": 5 } : {}) }, p);
        t.textContent = s; return t;
      },
      box(x, y, w, h, o = {}) {
        const p = wrap(o.key);
        const st = o.state;
        const stroke = st === "bad" ? col.bad : st === "hl" ? col.acc : st === "ok" ? col.ok : st === "warn" ? col.warn : col.line;
        el("rect", { x, y, width: w, height: h, rx: o.r ?? 10, fill: st === "ghost" || o.fill === "none" ? "none" : g.c(o.fill || "ent"),
          stroke, "stroke-width": st && st !== "ghost" ? 2.5 : 1.5, "stroke-dasharray": st === "ghost" ? "5 5" : "",
          opacity: st === "ghost" ? 0.6 : 1 }, p);
        const pad = o.pad ?? 14, cx = o.center ? x + w / 2 : x + pad, an = o.center ? "middle" : "start";
        if (o.title && o.sub) {
          el("text", { x: cx, y: y + h / 2 - (o.mono ? 8 : 6), "text-anchor": an, "font-size": o.ts || 15, "font-weight": 700, fill: st === "ghost" ? col.mu : col.text,
            ...(o.mono ? { "font-family": col.mono } : {}) }, p).textContent = o.title;
          el("text", { x: cx, y: y + h / 2 + 20, "text-anchor": an, "font-size": o.ss || 13.5, fill: col.mu }, p).textContent = o.sub;
        } else if (o.title) {
          el("text", { x: cx, y: y + h / 2 + 6, "text-anchor": an, "font-size": o.ts || 16, "font-weight": o.tw || 600,
            fill: st === "ghost" ? col.mu : col.text, ...(o.mono ? { "font-family": col.mono } : {}) }, p).textContent = o.title;
        }
        if (o.mark) el("text", { x: x + w - 10, y: y + h / 2 + 7, "text-anchor": "end", "font-size": 18, "font-weight": 700,
          fill: o.mark === "✕" ? col.t.bad : col.t.ok }, p).textContent = o.mark;
        return p;
      },
      line(a, b, o = {}) {
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: g.c(o.color || "line"), "stroke-width": o.width || 1.5,
          "stroke-dasharray": o.dash || "" }, wrap(o.key));
      },
      arrow(a, b, label, o = {}) {
        const c = o.bad ? col.bad : o.ok ? col.ok : o.color ? g.c(o.color) : col.acc;
        const id = "m" + c.replace(/[^a-z0-9]/gi, "");
        if (!svg.querySelector("#" + id)) {
          const m = el("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
          el("path", { d: "M0,0 L10,5 L0,10 z", fill: c }, m);
        }
        const p = wrap(o.key);
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, "stroke-width": 2.5, class: o.still ? "" : "flow", "marker-end": `url(#${id})` }, p);
        if (label) {
          const mx = o.lx ?? (a[0] + b[0]) / 2, my = o.ly ?? (a[1] + b[1]) / 2 - 10;
          el("text", { x: mx, y: my, "text-anchor": "middle", "font-size": o.size || 15, "font-weight": 700, fill: col.t[o.bad ? "bad" : o.ok ? "ok" : o.color || "acc"] || c,
            "paint-order": "stroke", stroke: col.panel, "stroke-width": 5 }, p).textContent = label;
        }
      },
      dot(x, y, o = {}) {
        const p = wrap(o.key);
        el("circle", { cx: x, cy: y, r: o.r || 7, fill: g.c(o.color || "acc") }, p);
        if (o.label) el("text", { x, y: y + 4.5, "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: "#fff" }, p).textContent = o.label;
      },
    };
    let defs;

    function draw() {
      const M = opt.modes[mode], S = M.steps[step];
      col = C();
      svg.innerHTML = ""; defs = el("defs");
      curKeys = new Set();
      opt.draw(g, S, M, step, mode);
      prevKeys = curKeys;
      KIT.fit();
      if (opt.term) {
        const lines = M.steps.slice(0, step + 1).flatMap(s => s.term || []);
        $(".term").innerHTML = lines.map(([t, c]) => `<div class="${c || ""}">${TC.esc(t)}</div>`).join("") || '<div class="p">&nbsp;</div>';
      }
      if (opt.table) {
        const vals = opt.table.values(M, mode), hl = new Set(S.hl || []), bad = new Set(S.bad || []);
        $(".elf table").innerHTML = opt.table.rows.map(([k, name]) =>
          `<tr class="${bad.has(k) ? "bad" : hl.has(k) ? "hl" : ""}"><td>${name}</td><td>${TC.esc(vals[k] ?? "")}</td></tr>`).join("");
      }
      $(".narr .txt").textContent = S.n;
      $(".narr .clock").textContent = `Bước ${step + 1}/${M.steps.length}`;
      $("#stepbar").innerHTML = M.steps.map((_, i) => `<button class="${i <= step ? "on" : ""}" data-i="${i}" aria-label="Bước ${i + 1}"></button>`).join("");
    }
    const go = i => { step = Math.max(0, Math.min(opt.modes[mode].steps.length - 1, i)); draw(); };
    const setPlay = p => { playing = p; clearTimeout(timer); $(".play").textContent = p ? "⏸ Dừng" : "▶ Tự chạy"; if (p) tick(); };
    const tick = () => { timer = setTimeout(() => {
      if (!playing) return;
      if (step < opt.modes[mode].steps.length - 1) { go(step + 1); tick(); } else setPlay(false);
    }, (opt.ms || 3800) / speed); };
    host.querySelectorAll(".mode").forEach(b => b.onclick = () => {
      mode = +b.dataset.m; host.querySelectorAll(".mode").forEach(x => x.classList.toggle("on", x === b));
      prevKeys = new Set(); setPlay(false); go(0);
    });
    $(".prev").onclick = () => { setPlay(false); go(step - 1); };
    $(".next").onclick = () => { setPlay(false); go(step + 1); };
    $(".restart").onclick = () => { prevKeys = new Set(); go(0); setPlay(true); };
    $(".play").onclick = () => { if (!playing && step === opt.modes[mode].steps.length - 1) { prevKeys = new Set(); go(0); } setPlay(!playing); };
    $("#stepbar").onclick = e => { if (e.target.dataset.i) { setPlay(false); go(+e.target.dataset.i); } };
    $(".speed").oninput = e => { speed = +e.target.value; $(".spv").textContent = speed + "×"; };
    (TC.themeHooks || []).push(() => { prevKeys = curKeys; draw(); });
    draw();
    return { go, get mode() { return mode; }, get step() { return step; } };
  };
})();
