// Lời giải mẫu
const share = e => e.share ?? 1;
const edgesOf = (g, s) => g.calls.filter(e => e.from === s);

// Độ trễ mỗi dịch vụ, lặp tới khi không đổi (đồ thị có thể có vòng)
function latencies(g, down, err) {
  const lat = {};
  for (const s in g.services) lat[s] = down.has(s) ? Infinity : g.services[s].ms;
  for (let round = 0; round < 100; round++) {
    let changed = false;
    for (const s in g.services) {
      if (down.has(s)) continue;
      const v = hold(g, s, lat, err);
      if (Math.abs(v - lat[s]) > 1e-6) { lat[s] = v; changed = true; }
    }
    if (!changed) break;
  }
  return lat;
}

// Một request chờ bao lâu trên một cạnh
function wait(e, lat, err) {
  const slow = lat[e.to] > e.timeout;
  if ((slow || err.has(e.to)) && e.breaker) return 0;            // mạch mở: hỏng ngay
  return slow ? e.timeout * (e.tries ?? 1) : lat[e.to];          // mềm hay cứng đều chờ như nhau
}

// Một request giữ chỗ của dịch vụ s bao lâu (ms)
const hold = (g, s, lat, err) =>
  edgesOf(g, s).reduce((sum, e) => sum + share(e) * wait(e, lat, err), g.services[s].ms);

const full = (svc, ms) => svc.rps * ms > svc.slots * 1000;       // Little: số request đang giữ chỗ > số chỗ

function errors(g, down) {
  const err = new Set();
  for (let changed = true; changed;) {
    changed = false;
    const lat = latencies(g, down, err);
    for (const e of g.calls) {
      if (e.soft || !share(e) || down.has(e.from) || err.has(e.from)) continue;
      if (down.has(e.to) || err.has(e.to) || lat[e.to] > e.timeout) { err.add(e.from); changed = true; }
    }
  }
  return err;
}

function simulate(graph, fault) {
  const g = { calls: graph.calls, services: {} };
  for (const s in graph.services) g.services[s] = { ...graph.services[s], ms: fault[s] ?? graph.services[s].ms };
  const names = Object.keys(g.services).sort();
  const down = new Map();
  for (;;) {
    const set = new Set(down.keys()), err = errors(g, set), lat = latencies(g, set, err);
    let best = null;
    for (const s of names) {
      const svc = g.services[s];
      if (down.has(s) || !full(svc, hold(g, s, lat, err))) continue;
      let via = null, most = 0;
      for (const e of edgesOf(g, s)) {
        const w = share(e) * wait(e, lat, err);
        if (lat[e.to] > e.timeout && (w > most || (w === most && w > 0 && e.to < via))) { via = e.to; most = w; }
      }
      const at = svc.slots / svc.rps + (down.has(via) ? down.get(via).at : 0);
      if (!best || at < best.at - 1e-9) best = { name: s, at, via };
    }
    if (!best) break;
    down.set(best.name, best);
  }
  const set = new Set(down.keys()), err = errors(g, set);
  return { down: [...down.values()], err: [...err].sort(), ok: names.filter(s => !set.has(s) && !err.has(s)) };
}

function recover(graph, downNames) {
  const down = new Set(downNames);
  for (;;) {
    const lat = latencies(graph, down, new Set());
    const next = [...down].sort().find(s => !full(graph.services[s], hold(graph, s, lat, new Set())));
    if (next === undefined) return [...down].sort();
    down.delete(next);
  }
}

function bestCut(graph, fault) {
  const score = r => [r.ok.filter(s => !(s in fault)).length, -r.down.filter(d => !(d.name in fault)).length];
  const better = (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
  let top = score(simulate(graph, fault)), pick = null;
  const key = e => e.from + ">" + e.to;
  for (const edge of graph.calls.filter(e => e.optional).sort((a, b) => key(a) < key(b) ? -1 : 1)) {
    const calls = graph.calls.map(e => e === edge ? { ...e, breaker: true, soft: true } : e);
    const s = score(simulate({ services: graph.services, calls }, fault));
    if (better(s, top)) { top = s; pick = { from: edge.from, to: edge.to }; }
  }
  return pick;
}
const S = (slots, rps, ms) => ({ slots, rps, ms });
const C = (from, to, timeout, tries = 1, more = {}) => ({ from, to, timeout, tries, ...more });
const G = { services: { gateway: S(1000,500,5), home: S(100,150,20), search: S(100,100,30), cart: S(100,100,15), checkout: S(60,20,40),
  product: S(200,330,10), recommend: S(100,330,30), inventory: S(100,120,10), payment: S(50,20,100), user: S(200,520,5) },
 calls: [ C("gateway","user",10000), C("gateway","home",10000,1,{share:.3}), C("gateway","search",10000,1,{share:.2}), C("gateway","cart",10000,1,{share:.16}), C("gateway","checkout",10000,1,{share:.04}),
  C("home","product",2000,3), C("search","product",2000,3), C("cart","product",2000,3,{share:.8}), C("cart","inventory",2000,3,{optional:true}),
  C("checkout","cart",3000,2), C("checkout","inventory",2000,3), C("checkout","payment",3000), C("checkout","user",2000,3),
  C("product","recommend",5000,1,{optional:true}) ] };
const show = r => console.log(r.down.map(d => d.name + "@" + d.at.toFixed(2) + "<" + d.via).join("  "), "| err", r.err.join(","), "| ok", r.ok.join(","));
show(simulate(G, { recommend: 8000 }));
show(simulate(G, {}));
console.log(bestCut(G, { recommend: 8000 }));
const cut = { services: G.services, calls: G.calls.map(e => e.from === "product" ? { ...e, breaker: true, soft: true } : e) }; show(simulate(cut, { recommend: 8000 }));
const br = { services: G.services, calls: G.calls.map(e => e.from === "product" ? { ...e, breaker: true } : e) }; show(simulate(br, { recommend: 8000 }));
const down = simulate(G, { recommend: 8000 }).down.map(d => d.name);
console.log(recover(G, down));
const loop = { services: G.services, calls: [...G.calls, C("recommend","product",2000,3,{share:.2})] };
show(simulate(loop, {})); show(simulate(loop, { recommend: 8000 })); console.log(recover(loop, down));
console.log(recover({ services: G.services, calls: loop.calls.map(e => e.from === "recommend" ? { ...e, breaker: true } : e) }, down));
