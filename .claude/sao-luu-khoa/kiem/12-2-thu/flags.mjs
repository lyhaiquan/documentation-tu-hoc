// Lời giải mẫu
const isBool = v => typeof v === "boolean";
const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);

const validRule = r => isObj(r) && typeof r.attr === "string" && Array.isArray(r.in) && isBool(r.value);
const validFlag = f => isObj(f) && isBool(f.enabled)
  && typeof f.percent === "number" && f.percent >= 0 && f.percent <= 100   // NaN trượt cả hai phép so
  && (f.rules === undefined || (Array.isArray(f.rules) && f.rules.every(validRule)));

function createFlags(defaults) {
  let current = { version: 0, flags: {} };

  function evaluate(snap, name, user) {
    if (!Object.hasOwn(snap.flags, name))
      return Object.hasOwn(defaults, name) ? defaults[name] : false;
    const f = snap.flags[name];
    if (!f.enabled) return false;                                  // công tắc khẩn
    const rule = (f.rules || []).find(r => user[r.attr] !== undefined && r.in.includes(user[r.attr]));
    if (rule) return rule.value;
    if (f.percent === 100) return true;
    if (user.id === undefined || user.id === null || user.id === "") return false;
    const bucket = hash32(name + ":" + user.id) % 10000;
    return bucket < Math.round(f.percent * 100);
  }

  return {
    update(next) {                       // kiểm hết rồi mới thay, thay cả object
      if (!isObj(next) || !Number.isInteger(next.version) || next.version <= current.version) return false;
      if (!isObj(next.flags) || !Object.values(next.flags).every(validFlag)) return false;
      current = next;
      return true;
    },
    version() { return current.version; },
    forRequest(user, inherited) {
      user = user ?? {};
      const snap = current;                                        // bản chụp
      const seen = {};
      for (const [k, v] of Object.entries(inherited ?? {})) if (isBool(v)) seen[k] = v;
      return {
        isOn(name) {
          if (!Object.hasOwn(seen, name)) seen[name] = evaluate(snap, name, user);
          return seen[name];
        },
        decisions() { return { ...seen }; },
      };
    },
  };
}
function hash32(s) {                       // FNV-1a rồi trộn thêm (fmix32)
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
export { createFlags };
