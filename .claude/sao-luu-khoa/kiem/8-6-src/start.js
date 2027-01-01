// Chạy được nhưng trượt: không hết hạn, đuổi một key bất kỳ, chỉ một lần.
function makeCache({ maxmemory, policy, samples, now, makeDict }) {
  const data = makeDict();
  let used = 0;
  return {
    set(key, value, ttlMs) {
      data.set(key, value);
      used += value.length;
      if (used > maxmemory) {
        const k = data.randomKey();
        used -= data.get(k).length;
        data.delete(k);
      }
    },
    get(key) { return data.get(key); },
    del(key) { return data.delete(key); },
    activeExpire() { return 0; },
    info() { return { keys: data.size, used, evicted: 0, expired: 0 }; },
  };
}
