// Lời giải mẫu
function makeCache({ maxmemory, policy, samples, now, makeDict }) {
  const data = makeDict();       // key -> { value, seen }
  const expires = makeDict();    // chỉ các key có TTL: key -> thời điểm hết hạn
  let used = 0, clock = 0, evicted = 0, expired = 0;

  function remove(key) {
    const e = data.get(key);
    if (!e) return false;
    used -= e.value.length;
    data.delete(key);
    expires.delete(key);
    return true;
  }
  const isExpired = key => expires.has(key) && now() >= expires.get(key);

  // Hết hạn lười: ai chạm tới key thì kiểm lúc đó
  function expireIfDue(key) {
    if (!isExpired(key)) return false;
    remove(key);
    expired++;
    return true;
  }

  // LRU gần đúng: lấy vài key ngẫu nhiên, đuổi key lâu không dùng nhất trong số đó
  function evictOne() {
    const from = policy === "volatile-lru" ? expires : policy === "allkeys-lru" ? data : null;
    if (!from || from.size === 0) return false;
    let victim, oldest = Infinity;
    for (let i = 0; i < samples; i++) {
      const key = from.randomKey();
      const seen = data.get(key).seen;
      if (seen < oldest) { oldest = seen; victim = key; }
    }
    remove(victim);
    evicted++;
    return true;
  }

  return {
    set(key, value, ttlMs) {
      while (used > maxmemory)            // dọn chỗ TRƯỚC khi ghi
        if (!evictOne()) throw new Error("OOM command not allowed when used memory > 'maxmemory'.");
      remove(key);
      data.set(key, { value, seen: ++clock });
      used += value.length;
      if (ttlMs !== undefined) expires.set(key, now() + ttlMs);
    },
    get(key) {
      if (expireIfDue(key)) return undefined;
      const e = data.get(key);
      if (!e) return undefined;
      e.seen = ++clock;
      return e.value;
    },
    del(key) {
      if (expireIfDue(key)) return false;
      return remove(key);
    },
    activeExpire() {
      let total = 0;
      for (let round = 0; round < 16; round++) {
        let sampled = 0, hit = 0;
        while (sampled < 20 && expires.size > 0) {
          const key = expires.randomKey();
          sampled++;
          if (expireIfDue(key)) hit++;
        }
        total += hit;
        if (hit * 10 <= sampled) break;   // còn không quá 10% trong mẫu: dừng
      }
      return total;
    },
    info() { return { keys: data.size, used, evicted, expired }; },
  };
}
