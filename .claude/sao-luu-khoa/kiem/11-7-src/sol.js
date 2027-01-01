// Lời giải mẫu
function createHealth(clock, opt) {
  const born = clock.now();
  let isStarted = false, lastBeat = born;
  const checks = new Map();
  for (const [name, kind] of Object.entries(opt.checks))
    // riêng: phải chứng minh là tốt. chung: coi là tốt cho tới khi thấy hỏng
    checks.set(name, { kind, up: kind === "shared", streak: 0, at: -Infinity });

  const live = () => isStarted
    ? clock.now() - lastBeat <= opt.maxBeatAgeMs      // chỉ nhìn nhịp tim
    : clock.now() - born <= opt.startupMs;            // đang khởi động

  return {
    started() { isStarted = true; lastBeat = clock.now(); },
    beat() { lastBeat = clock.now(); },
    report(name, good) {
      const c = checks.get(name);
      if (!c) return;
      c.at = clock.now();
      if (good === c.up) { c.streak = 0; return; }    // kết quả cùng trạng thái: xóa chuỗi ngược
      if (++c.streak >= (good ? opt.rise : opt.fall)) { c.up = good; c.streak = 0; }
    },
    live,
    ready() {
      if (!isStarted || !live()) return false;
      for (const c of checks.values())
        if (c.kind === "own" && (!c.up || clock.now() - c.at > opt.staleMs)) return false;
      return true;
    },
    degraded: () => [...checks].filter(([, c]) => c.kind === "shared" && !c.up).map(([name]) => name),
  };
}

function pickTargets(pods, panicPct) {
  const serving = pods.filter(p => p.serving);
  const ready = serving.filter(p => p.ready);
  const panic = ready.length * 100 < panicPct * serving.length;   // quá ít pod “khỏe”: đừng tin nữa
  return (panic ? serving : ready).map(p => p.id);
}
