// “Health = hỏi thử mọi thứ, hỏng một cái là không khỏe.” Viết lại cho đúng.
function createHealth(clock, opt) {
  const ok = {};
  const healthy = () => Object.keys(opt.checks).every(name => ok[name] !== false);
  return {
    started() {},
    beat() {},
    report(name, good) { ok[name] = good; },
    live: healthy,
    ready: healthy,
    degraded: () => [],
  };
}

function pickTargets(pods, panicPct) {
  return pods.filter(p => p.ready).map(p => p.id);
}
