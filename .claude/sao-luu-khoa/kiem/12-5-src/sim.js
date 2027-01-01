// mô phỏng 1 giây một nhịp
function run(o) {
  const c = { load0:200, load1:900, cap:100, min:4, max:20, target:60, slots:8, nodeWait:120, start:60, win:30, sync:15, mode:"cpu", per:60, end:600, queueMax:Infinity, ...o };
  const pods = [...Array(c.min)].map(() => ({ born:-999, ready:-999 }));
  let slots = c.slots, nodeAt = null, q = 0, lost = 0; const util = [], load = [], log = [], rows = [], recs = [];
  const L = t => t < 0 ? c.load0 : c.load1;
  for (let t = 1; t <= c.end; t++) {
    if (nodeAt !== null && t >= nodeAt) { slots += 8; nodeAt = null; }
    let used = pods.filter(p => p.born !== null).length;
    for (const p of pods) if (p.born === null) { if (used < slots) { p.born = t; p.ready = t + c.start; used++; } else if (nodeAt === null) nodeAt = t + c.nodeWait; }
    const ready = pods.filter(p => p.born !== null && p.ready <= t);
    const cap = ready.length * c.cap, lam = t <= 0 ? c.load0 : c.load1;
    const demand = q + lam, served = Math.min(cap, demand);
    q = demand - served; if (q > c.queueMax) { lost += q - c.queueMax; q = c.queueMax; }
    const u = served / cap * 100; for (const p of ready) (p.u || (p.u = [])).push([t, u]);
    load.push(lam);
    rows.push({ t, ready: ready.length, total: pods.length, q, cap, served });
    if (t % c.sync) continue;
    const avgW = a => a.reduce((s, x) => s + x, 0) / a.length;
    const view = pods.map(p => {
      const ok = p.born !== null && p.ready <= t - (p.born < 0 ? 0 : c.win);
      if (!ok) return { ready:false, value:0 };
      const s = []; for (let k = t - c.win + 1; k <= t; k++) { const f = (p.u||[]).find(x => x[0] === k); s.push(f ? f[1] : c.load0 / (c.min*c.cap) * 100); }
      return { ready:true, value: avgW(s) };
    });
    const n = pods.length, rd = view.filter(p => p.ready);
    let want;
    if (c.mode === "cpu") {
      const avg = rd.reduce((s, p) => s + p.value, 0) / rd.length;
      let ratio = avg / c.target;
      if (ratio > 1 && rd.length < n) { ratio = rd.reduce((s,p)=>s+p.value,0) / n / c.target; if (ratio < 1) ratio = 1; }
      want = Math.abs(ratio - 1) <= 0.1 + 1e-9 ? n : Math.ceil((ratio < 1 ? rd.length : n) * ratio - 1e-9);
      var shown = avg;
    } else {
      const w = []; for (let k = t - c.win + 1; k <= t; k++) w.push(k <= 0 ? c.load0 : c.load1);
      const total = avgW(w); const ratio = total / n / c.per;
      want = Math.abs(ratio - 1) <= 0.1 ? n : Math.ceil(total / c.per - 1e-9);
      var shown = total / n;
    }
    recs.push([t, want]);
    const stab = Math.max(...recs.filter(r => r[0] > t - 300).map(r => r[1]));
    let next = want < n ? Math.min(n, stab) : want;
    next = Math.min(next, Math.max(n + 4, n * 2), c.max); next = Math.max(next, c.min);
    log.push({ t, shown: Math.round(shown), ready: rd.length, n, next, q: Math.round(q), actualReady: ready.length });
    while (pods.length < next) pods.push({ born:null, ready:Infinity });
    if (next < pods.length) pods.length = next;
  }
  const peak = Math.max(...rows.map(r => r.q));
  const peakAt = rows.find(r => r.q === peak).t;
  const clear = rows.find(r => r.t > peakAt && r.q === 0);
  const ge9 = rows.find(r => r.cap >= c.load1);
  return { log, rows, peak, peakAt, clear: clear && clear.t, ge9: ge9 && ge9.t, lost: Math.round(lost), maxPods: Math.max(...rows.map(r=>r.total)) };
}
module.exports = run;
if (require.main === module) {
  const sc = { truoc:{}, ha_muc:{ target:40, min:6 }, rps:{ mode:"rps" }, rps_pause:{ mode:"rps", slots:24 }, sau:{ mode:"rps", slots:24, start:30, min:6, max:16 }, lich:{ min:15, slots:24, max:16 }, max16:{ max:16 }, shed:{ queueMax:900 } };
  for (const [k, v] of Object.entries(sc)) { const r = run(v); console.log("==", k, "peak", Math.round(r.peak), "at", r.peakAt, "clear", r.clear, "du tai", r.ge9, "lost", r.lost, "max", r.maxPods);
    console.log(r.log.filter((l,i)=> l.next !== l.n || i%4===3).slice(0,16).map(l=>`t${l.t} cpu${l.shown} ${l.actualReady}/${l.n}->${l.next} q${l.q}`).join(" | ")); }
}
