"use strict";
/* pt-ui.js: bộ vẽ cảnh và bộ điều khiển bước. Chép từ truc-quan/page-replacement.html (mục 2 và 7). */
/* =====================================================================
   2. Bộ vẽ cảnh 3D (pt-3d.js): giữ vật thể theo id; giữa hai nhịp mọi số (vị trí, cỡ, độ mờ)
      chuyển mượt; mỗi khung hình chiếu lại toàn cảnh theo máy quay. Kéo trên cảnh để xoay,
      kéo dọc bằng chuột để nghiêng; nút góc chuẩn, nhìn từ trên, tự xoay (tắt sẵn).
   ===================================================================== */
const SVG = document.getElementById("svg"), NS = "http://www.w3.org/2000/svg";
const STAGE = document.getElementById("stage");
STAGE.classList.add("d3");
const L3 = document.createElementNS(NS, "g"); L3.setAttribute("id", "L3"); SVG.appendChild(L3);
const live = new Map();
const MOVE = 620, INS = {top: 92, bot: 96, side: 16};
const CAM = {yaw: .6, pitch: .62, dist: 14, R: 5, at: [0, 0, 0]};
let camGoal = {yaw: .6, pitch: .62}, camFrom = null, camT0 = 0, userCam = false, spin = false, floorGrid = null, dirtyUntil = 0;
const now3 = () => performance.now();
function snap(e, t){
  const u = G3.ease((t - e.t0) / MOVE), A = e.from, B = e.to, o = {...B};
  const L = (x, y) => typeof x === "number" && typeof y === "number" ? x + (y - x) * u : y;
  const LA = (x, y) => Array.isArray(x) && Array.isArray(y) && x.length === y.length ? y.map((v, i) => Array.isArray(v) ? LA(x[i], v) : L(x[i], v)) : y;
  for (const k of ["c", "s", "p"]) if (B[k]) o[k] = LA(A[k], B[k]);
  for (const k of ["r", "h"]) if (B[k] !== undefined) o[k] = L(A[k], B[k]);
  if (B.pts && A.pts && A.pts.length === B.pts.length) o.pts = LA(A.pts, B.pts);
  o.op = L(A.op ?? 1, B.op ?? 1);
  if (B.arc && o.p && u < 1) o.p = [o.p[0], o.p[1] + Math.sin(u * Math.PI) * B.arc, o.p[2]];
  return o;
}
function render(specs){
  const t = now3(), objs = to3d(specs, sc), seen = new Set();
  for (const o of objs){
    if (o.k === "cam"){ setCamGoal(o); continue; }
    seen.add(o.id);
    const e = live.get(o.id);
    if (e){ const cur = snap(e, t); e.from = cur; e.to = o; e.t0 = t; e.dying = false; }
    else {
      const st = {...o};
      if (o.from){ if (o.p) st.p = o.from; if (o.c) st.c = o.from; }
      else st.op = 0;
      live.set(o.id, {from: st, to: o, t0: t});
    }
  }
  for (const [id, e] of live) if (!seen.has(id) && !e.dying){ e.from = snap(e, t); e.to = {...e.from, op: 0, arc: 0}; e.t0 = t; e.dying = true; }
  dirtyUntil = t + MOVE + 50; kick();
}
function setCamGoal(o){
  const g = {yaw: o.yaw, pitch: o.pitch, key: o.key};
  if (camGoal && g.yaw === camGoal.yaw && g.pitch === camGoal.pitch){ camGoal = g; kick(); return; }
  camGoal = g; if (!userCam) tweenCam(g);
}
function tweenCam(g){ camFrom = {yaw: CAM.yaw, pitch: CAM.pitch, to: g}; camT0 = now3(); dirtyUntil = camT0 + 800; kick(); }
// Mọi vật thể (trừ lớp fx) của mọi nhịp trong một vòng chạy, theo từng khung: khung nhìn tính một lần cho cả vòng (QA-RULES R4)
function everyFrame(make){
  const t = make(), L = (t.phases || 2) - 1, out = [];
  t.reset(); out.push(t.ents(L));
  for (let n = 0; n < 200 && t.step(); n++) for (let p = 0; p <= L; p++) out.push(t.ents(p));
  return out.map(e => e.filter(s => !s.fx));
}
/* mỗi góc chuẩn (màn trộn có thể đổi góc theo màn) có tâm nhìn và cỡ riêng, tính từ mọi khung dùng góc đó */
const camKey = c => c ? (c.key || "") + ":" + c.yaw + "," + c.pitch : "";
let fitGroups = null, fitCache = {}, fitWH = "";
function fit(frames){
  const all = [], G = new Map();
  for (const e of frames){
    const objs = to3d(e, sc), c = objs.find(o => o.k === "cam"), k = camKey(c);
    if (!G.has(k)) G.set(k, {cam: c, pts: []});
    G.get(k).pts.push(...G3.ptsOf(objs)); all.push(...objs);
  }
  fitGroups = G; fitCache = {}; fitWH = "";
  const b = G3.bounds(all.filter(o => o.k !== "label"));
  floorGrid = b ? {id: "grid", k: "grid", x0: Math.floor(b[0] - 1), x1: Math.ceil(b[3] + 1), z0: Math.floor(b[2] - 1), z1: Math.ceil(b[5] + 1), step: 1} : null;
  dirtyUntil = now3() + 50; kick();
}
function fitFor(c, W, H){
  if (!fitGroups) return null;
  const wh = W + "x" + H; if (wh !== fitWH){ fitWH = wh; fitCache = {}; }
  const k = camKey(c), g = fitGroups.get(k) || fitGroups.values().next().value;
  if (!g) return null;
  return fitCache[k] = fitCache[k] || G3.fitCam(g.pts, {yaw: g.cam.yaw, pitch: g.cam.pitch, dist: CAM.dist}, W, H, INS);
}
/* tâm nhìn và cỡ đi theo góc chuẩn hiện tại; khi người xem tự xoay vẫn giữ tâm và cỡ của góc chuẩn */
let snapFit = false;
function refit(W, H, dt){
  const f = fitFor(camGoal, W, H); if (!f) return false;
  const u = snapFit ? 1 : Math.min(1, dt * 5); snapFit = false;
  let moving = false;
  for (let i = 0; i < 3; i++){ const d = f.at[i] - CAM.at[i]; if (Math.abs(d) > .002){ CAM.at[i] += d * u; moving = true; } else CAM.at[i] = f.at[i]; }
  const dR = f.R - CAM.R; if (Math.abs(dR) > .002){ CAM.R += dR * u; moving = true; } else CAM.R = f.R;
  return moving;
}
let raf = 0;
function kick(){ if (!raf) raf = requestAnimationFrame(loop3); }
let lastT = 0;
function loop3(t){
  raf = 0;
  const dt = lastT ? Math.min(.1, (t - lastT) / 1000) : 0; lastT = t;
  if (camFrom){ const u = G3.ease((t - camT0) / 750), dy = ((camFrom.to.yaw - camFrom.yaw) % (2*Math.PI) + 3*Math.PI) % (2*Math.PI) - Math.PI;
    CAM.yaw = camFrom.yaw + dy * u; CAM.pitch = camFrom.pitch + (camFrom.to.pitch - camFrom.pitch) * u; if (u >= 1) camFrom = null; }
  if (spin){ CAM.yaw += dt * .16; dirtyUntil = t + 100; }
  const W = Math.max(1, SVG.clientWidth), H = Math.max(1, SVG.clientHeight);
  SVG.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const fitting = refit(W, H, dt || .016);
  const objs = [];
  if (floorGrid) objs.push(floorGrid);
  for (const [id, e] of live){ const o = snap(e, t); if (e.dying && t - e.t0 > MOVE) { live.delete(id); continue; } objs.push(o); }
  L3.innerHTML = G3.frame(objs, CAM, W, H, INS).svg;
  if (t < dirtyUntil || camFrom || spin || drag3 || fitting) kick(); else lastT = 0;
}
/* điều khiển máy quay */
const camBar = document.createElement("div"); camBar.className = "cam3";
camBar.innerHTML = `<button data-c="home" title="Về góc nhìn dễ đọc nhất">Góc chuẩn</button><button data-c="top" title="Nhìn thẳng từ trên xuống">Từ trên</button><button data-c="spin" title="Tự xoay quanh cảnh">Tự xoay</button>`;
STAGE.appendChild(camBar);
const setSpin = v => { spin = v; camBar.querySelector("[data-c=spin]").classList.toggle("on", v); kick(); };
camBar.addEventListener("click", e => {
  const c = e.target.closest("button"); if (!c) return;
  if (c.dataset.c === "spin"){ setSpin(!spin); if (spin) userCam = true; return; }
  setSpin(false);
  if (c.dataset.c === "home"){ userCam = false; tweenCam(camGoal); }
  if (c.dataset.c === "top"){ userCam = true; tweenCam({yaw: 0, pitch: 1.52}); }
});
let drag3 = null;
SVG.style.touchAction = "pan-y";
SVG.addEventListener("pointerdown", e => { drag3 = {x: e.clientX, y: e.clientY, yaw: CAM.yaw, pitch: CAM.pitch, mouse: e.pointerType === "mouse"}; SVG.setPointerCapture(e.pointerId); STAGE.classList.add("grab"); });
SVG.addEventListener("pointermove", e => {
  if (!drag3) return;
  const dx = e.clientX - drag3.x, dy = e.clientY - drag3.y;
  if (Math.abs(dx) + Math.abs(dy) < 3) return;
  userCam = true; camFrom = null; setSpin(false);
  CAM.yaw = drag3.yaw + dx * .008;
  if (drag3.mouse) CAM.pitch = Math.min(1.53, Math.max(.12, drag3.pitch + dy * .006));
  kick();
});
const endDrag = () => { drag3 = null; STAGE.classList.remove("grab"); };
SVG.addEventListener("pointerup", endDrag); SVG.addEventListener("pointercancel", endDrag);
document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });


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
  if (!sc || !sc.step) return false;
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
    else tTick = setTimeout(() => { if (!sc) return; sc.reset(); draw(LAST()); schedule(); }, HOLD);
  }, sc.tick || TICK);
}
function pause(){ playing = false; clearTimeout(tTick); updStatus(); }
function play(){ playing = true; updStatus(); if (sc && sc.ents){ if (!tick()){ sc.reset(); draw(LAST()); } schedule(); } }
function updStatus(){ stEl.classList.toggle("paused", !playing); stEl.querySelector("span").textContent = playing ? "Đang chạy · Space để dừng" : "Tạm dừng · Space để chạy"; }
stEl.addEventListener("click", () => playing ? pause() : play());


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
  if (sc){ live.clear(); userCam = false; setSpin(false); camGoal = null; fit(everyFrame(s.scene)); draw(LAST()); snapFit = true; if (camGoal){ CAM.yaw = camGoal.yaw; CAM.pitch = camGoal.pitch; camFrom = null; } }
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
window.addEventListener("resize", () => kick());
// giao diện sáng/tối
const SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
const MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const setTheme = t => { document.documentElement.dataset.theme = t; $("#theme").innerHTML = t === "dark" ? SUN : MOON; try { localStorage.setItem("tq-theme", t); } catch(e){} };
$("#theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
let saved = null; try { saved = localStorage.getItem("tq-theme"); } catch(e){}
setTheme(saved || "dark");
{ const m = /#\/(\d+)/.exec(location.hash); show(m ? +m[1] - 1 : 0); }
