"use strict";
/* pt-ui.js: bộ vẽ cảnh và bộ điều khiển bước. Chép từ truc-quan/page-replacement.html (mục 2 và 7). */
/* =====================================================================
   2. Bộ vẽ cảnh: giữ các vật thể theo id, chỉ đổi vị trí/nội dung,
      CSS transition lo phần chuyển động mượt giữa các nhịp và các bước.
   ===================================================================== */
const SVG = document.getElementById("svg"), NS = "http://www.w3.org/2000/svg";
const LAYER = { scene: document.getElementById("L-scene"), fx: document.getElementById("L-fx"), rings: document.getElementById("L-rings") };
const live = new Map();
const keyOf = s => JSON.stringify(s, (k, v) => (k === "pos" || k === "from" || k === "id" || k === "opacity") ? undefined : v);
function depthOf(s){
  const [w, d] = BOX[s.kind] ? BOX[s.kind](s) : [0, 0];
  return (s.ground ? -1e5 : 0) + (s.depth ?? (s.pos[0] + w/2 + s.pos[1] + d/2 + s.pos[2]*0.02));
}
function render(specs){
  const seen = new Set();
  for (const s of specs){
    seen.add(s.id);
    const layer = (s.kind === "ring" || s.kind === "arrow") ? LAYER.rings : (s.fx || s.kind === "pill") ? LAYER.fx : LAYER.scene;
    const [X, Y] = P(...s.pos);
    const tf = `translate(${r2(X)}px, ${r2(Y)}px)`, key = keyOf(s);
    let e = live.get(s.id);
    if (e && e.layer !== layer){ e.g.remove(); live.delete(s.id); e = null; }
    if (!e){
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "ent"); g.innerHTML = DRAW[s.kind](s);
      if (s.from){ const [fx, fy] = P(...s.from); g.style.transform = `translate(${r2(fx)}px, ${r2(fy)}px)`; g.style.opacity = 1; }
      else { g.style.transform = `translate(${r2(X)}px, ${r2(Y - (s.appear === "fade" ? 0 : s.kind === "pill" ? 6 : 14))}px)`; g.style.opacity = 0; }
      const dp = depthOf(s); g.__depth = dp;
      const before = [...layer.children].find(c => c.__depth > dp);
      layer.insertBefore(g, before || null);
      g.getBoundingClientRect();              // ép trình duyệt chốt vị trí đầu trước khi chuyển động
      g.style.transform = tf; g.style.opacity = String(s.opacity ?? 1);
      live.set(s.id, {g, key, layer, kind: s.kind});
    } else {
      if (e.key !== key){
        const rot = e.g.querySelector(".rot");
        if (s.kind === "hand" && rot) rot.style.transform = `rotate(${s.angle}deg)`;
        else e.g.innerHTML = DRAW[s.kind](s);
        e.key = key;
      }
      if (e.g.style.transform !== tf) e.g.style.transform = tf;
      const op = String(s.opacity ?? 1); if (e.g.style.opacity !== op) e.g.style.opacity = op;
    }
  }
  for (const [id, e] of live) if (!seen.has(id)){
    e.g.style.opacity = 0; live.delete(id);
    setTimeout(() => e.g.remove(), 400);
  }
}
// Mọi vật thể (trừ lớp fx) của mọi nhịp trong một vòng chạy: khung nhìn tính một lần cho cả vòng,
// nên cảnh đổi chế độ (vật thể mới, nhãn dài ra) không bao giờ tràn khung (QA-RULES R4).
function everyFrame(make){
  const t = make(), L = (t.phases || 2) - 1, out = [];
  t.reset(); out.push(...t.ents(L));
  for (let n = 0; n < 200 && t.step(); n++) for (let p = 0; p <= L; p++) out.push(...t.ents(p));
  return out.filter(s => !s.fx && s.kind !== "pill");
}
let fitAll = null;
// Khung nhìn: tính từ các vật thể tĩnh, nhãn và mũi tên; lề tính bằng pixel màn hình (QA-RULES R4)
let vb = [-300, -200, 600, 400], vbAnim = null;
function fit(specs){
  const W = Math.max(1, SVG.clientWidth), H = Math.max(1, SVG.clientHeight);
  const side = 28, top = 58, bot = 92;  // px: viên trạng thái ở trên, bong bóng chú thích ở dưới
  let k = 1, b = null;
  for (let it = 0; it < 4; it++){       // nhãn to lên khi k nhỏ, nên lặp vài lần cho khớp
    b = sceneBounds(specs, k); if (!b) return;
    k = Math.min((W - 2*side) / (b[2] - b[0]), (H - top - bot) / (b[3] - b[1]), 1.6);
  }
  const [x0, y0, x1, y1] = b;
  SVG.style.setProperty("--tk", r2(1 / k));
  const tw = W / k, th = H / k, tx = (x0 + x1)/2 - tw/2, ty = y0 - top/k - ((H - top - bot)/k - (y1 - y0))/2;
  const from = vb.slice(), to = [tx, ty, tw, th], t0 = performance.now();
  cancelAnimationFrame(vbAnim);
  const stepVB = now => {
    const k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3);
    vb = from.map((v, i) => v + (to[i] - v) * e);
    SVG.setAttribute("viewBox", vb.map(r2).join(" "));
    const g = document.getElementById("gridrect");
    g.setAttribute("x", r2(vb[0] - vb[2]*.15)); g.setAttribute("y", r2(vb[1] - vb[3]*.1)); g.setAttribute("width", r2(vb[2]*1.3)); g.setAttribute("height", r2(vb[3]*1.2));
    if (k < 1) vbAnim = requestAnimationFrame(stepVB);
  };
  vbAnim = requestAnimationFrame(stepVB);
}


/* =====================================================================
   7. Bộ điều khiển: tự chạy từng nhịp (2 pha), tạm dừng, chuyển bước
   ===================================================================== */
const $ = s => document.querySelector(s);
const stageEl = $("#stage"), cardEl = $("#card"), capEl = $("#caption"), stEl = $("#status");
let cur = 0, sc = null, ph = 1, playing = true, tTick = null, tPhase = [];
const LAST = () => ((sc && sc.phases) || 2) - 1;       // pha cuối = trạng thái đã ổn định
const clearPhases = () => { tPhase.forEach(clearTimeout); tPhase = []; };
const TICK = 1700, PHASE = 620, HOLD = 3200;

function draw(p){
  ph = p;
  if (!sc || !sc.ents) return;
  render(sc.ents(ph));
  capEl.innerHTML = sc.caption ? `<div>${sc.caption(ph)}</div>` : "";
  sc.onTick && sc.onTick();
}
// Một nhịp: trả false nếu chuỗi đã hết (khi đó giữ kết quả rồi chạy lại)
function tick(){
  clearPhases();
  if (!sc.step()) return false;
  const seg = sc.seg || PHASE;
  draw(0); for (let p = 1; p <= LAST(); p++) tPhase.push(setTimeout(() => draw(p), p*seg));
  return true;
}
// chạy hết hàng đợi thao tác (nút bấm, bấm vào khối) với đủ animation, rồi dừng
function drain(){ clearTimeout(tTick); if (tick() && sc.pending && sc.pending()) tTick = setTimeout(drain, sc.tick || TICK); }
function schedule(){
  clearTimeout(tTick);
  if (!playing || !sc || !sc.ents) return;
  tTick = setTimeout(() => {
    if (tick()) schedule();
    else tTick = setTimeout(() => { sc.reset(); draw(LAST()); schedule(); }, HOLD);
  }, sc.tick || TICK);
}
function pause(){ playing = false; clearTimeout(tTick); updStatus(); }
function play(){ playing = true; updStatus(); if (sc && sc.ents){ if (!tick()){ sc.reset(); draw(LAST()); } schedule(); } }
function updStatus(){ stEl.classList.toggle("paused", !playing); stEl.querySelector("span").textContent = playing ? "Đang chạy · Space để dừng" : "Tạm dừng · Space để chạy"; }
stEl.addEventListener("click", () => playing ? pause() : play());
// bấm vào khối trong cảnh: cảnh nào có onPick(id) thì tự xử lý
LAYER.scene.addEventListener("click", e => {
  if (!sc || !sc.onPick) return;
  for (const [id, en] of live) if (en.g.contains(e.target)){ if (sc.onPick(id)) { pause(); drain(); } break; }
});

function show(i){
  i = Math.max(0, Math.min(STEPS.length - 1, i)); cur = i;
  clearTimeout(tTick); clearPhases();
  const s = STEPS[i];
  sc = s.scene ? s.scene() : null;
  stageEl.classList.toggle("is-html", !!s.html);
  if (s.html){ render([]); capEl.innerHTML = ""; s.html($("#html")); }
  else { $("#html").innerHTML = ""; sc.reset(); }
  cardEl.innerHTML = `<div class="stepmeta"><span>Bước ${i+1} / ${STEPS.length}</span><span class="pill ${s.cls}">${s.tag}</span></div>
    <h2>${s.title}</h2>${s.body}<div class="sources"><h4>Đọc trong sách của bạn · bản gốc, bản Việt, song ngữ</h4>${s.src.map(x => src(...x)).join("")}${s.extra ? s.extra : ""}</div>`;
  cardEl.scrollTop = 0;
  s.init && s.init(cardEl, sc);
  if (sc){ fitAll = everyFrame(s.scene); draw(LAST()); requestAnimationFrame(() => fit(fitAll)); }
  const done = LEARN.filter(([, at]) => i > at).length;
  $("#learn").innerHTML = `<h3><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-icon)" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>Bạn sẽ học<span>${done}/${LEARN.length}</span></h3><ul>` +
    LEARN.map(([t, at], j) => { const st = i > at ? "done" : (j === 0 || i > LEARN[j-1][1]) ? "now" : ""; return `<li class="${st}"><i>${st === "done" ? "✓" : ""}</i>${t}</li>`; }).join("") + `</ul>`;
  [...$("#steps").children].forEach((b, j) => { b.className = j === i ? "on" : j < i ? "done" : ""; });
  $("#steps").children[i].scrollIntoView({block:"nearest", inline:"center", behavior:"smooth"});
  $("#prev").disabled = i === 0;
  $("#next").querySelector("span").textContent = i === STEPS.length - 1 ? "Hoàn thành" : "Tiếp";
  updStatus();
  schedule();
}
STEPS.forEach((s, i) => $("#steps").insertAdjacentHTML("beforeend", `<button title="${s.short}"><span class="d">${i+1}</span><span class="n">${i+1}</span><span class="l">${s.short}</span></button>`));
$("#steps").addEventListener("click", e => { const b = e.target.closest("button"); if (b) location.hash = "#/" + ([...$("#steps").children].indexOf(b) + 1); });
const go = i => { location.hash = "#/" + (i + 1); };
$("#prev").onclick = () => cur > 0 && go(cur - 1);
$("#next").onclick = () => cur < STEPS.length - 1 && go(cur + 1);
window.addEventListener("hashchange", () => { const m = /#\/(\d+)/.exec(location.hash); show(m ? +m[1] - 1 : 0); });
document.addEventListener("keydown", e => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === "ArrowRight" && cur < STEPS.length - 1) go(cur + 1);
  else if (e.key === "ArrowLeft" && cur > 0) go(cur - 1);
  else if (e.key === " " && sc){ e.preventDefault(); playing ? pause() : play(); }
  else if (e.key === "." && sc){ pause(); if (!tick()){ sc.reset(); draw(LAST()); } }
});
window.addEventListener("resize", () => { if (sc) fit(fitAll || sc.ents(LAST())); });
// giao diện sáng/tối
const SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
const MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const setTheme = t => { document.documentElement.dataset.theme = t; $("#theme").innerHTML = t === "dark" ? SUN : MOON; try { localStorage.setItem("tq-theme", t); } catch(e){} };
$("#theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
let saved = null; try { saved = localStorage.getItem("tq-theme"); } catch(e){}
setTheme(saved || "dark");
{ const m = /#\/(\d+)/.exec(location.hash); show(m ? +m[1] - 1 : 0); }
