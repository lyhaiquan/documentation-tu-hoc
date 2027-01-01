import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-7-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const { makeEnv, TESTS } = new Function("ok", sec.worker + "\nreturn { makeEnv, TESTS };")(ok);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const recheck = "if (nic.done(nic.next) && nic.napiSchedule()) nic.irqDisable();";
const bad = {
  "onIrq quên tắt ngắt": ["  nic.irqDisable();                 // còn gói tới nữa cũng không ngắt\n", ""],
  "không xem lại sau khi bật ngắt": [recheck, ""],
  "bật ngắt, xem lại, rồi mới complete": ["    nic.napiComplete();\n    nic.irqEnable();\n    // gói tới giữa lần xem cuối và lúc bật ngắt sẽ không báo gì: xem lại\n    " + recheck, "    nic.irqEnable();\n    if (nic.done(nic.next)) nic.napiSchedule();\n    nic.napiComplete();"],
  "xem lại TRƯỚC khi bật ngắt": ["    nic.irqEnable();\n    // gói tới giữa lần xem cuối và lúc bật ngắt sẽ không báo gì: xem lại\n    " + recheck, "    if (nic.done(nic.next) && nic.napiSchedule()) {} else nic.irqEnable();"],
  "hẹn lại mà không tắt ngắt": [recheck, "if (nic.done(nic.next)) nic.napiSchedule();"],
  "xem lại rồi tắt ngắt dù không hẹn": [recheck, "if (nic.done(nic.next)) nic.irqDisable();"],
  "budget lệch một (<=)": ["work < budget && nic.done", "work <= budget && nic.done"],
  "bỏ budget": ["work < budget && nic.done", "nic.done"],
  "đủ budget vẫn complete": ["if (work < budget) {", "if (work <= budget) {"],
  "không complete khi hết việc": ["    nic.napiComplete();\n", ""],
  "trả ô trước khi xóa DONE": ["    nic.clearDone(nic.next);        // xóa cờ TRƯỚC khi trả ô\n    nic.giveBack(nic.next);         // từ đây card được ghi vào ô này\n", "    nic.giveBack(nic.next);\n    nic.clearDone(nic.next);\n"],
  "trả ô trước khi lấy buffer": [/const goi = nic\.take\(nic\.next\);[^\n]*\n\s*nic\.clearDone\(nic\.next\);[^\n]*\n\s*nic\.giveBack\(nic\.next\);/, "nic.clearDone(nic.next); nic.giveBack(nic.next); const goi = nic.take(nic.next);"],
  "quên trả ô": ["    nic.giveBack(nic.next);         // từ đây card được ghi vào ô này\n", ""],
  "quên xóa DONE": ["    nic.clearDone(nic.next);        // xóa cờ TRƯỚC khi trả ô\n", ""],
  "chỉ số không quay vòng": ["(nic.next + 1) % nic.size", "nic.next + 1"],
  "poll trả budget": ["  return work;\n}\n\nfunction skbPull", "  return budget;\n}\n\nfunction skbPull"],
  "skbPull không kiểm độ dài": ["  if (n > skb.len) return false;\n", ""],
  "skbPull không trừ len": ["  skb.len -= n;\n", ""],
  "bỏ qua IHL (cố định 20)": ["skbPull(skb, ihl);", "skbPull(skb, 20);"],
  "không kiểm version": ["b[ip] >> 4 !== 4 || ", ""],
  "không kiểm IHL < 5": ["ihl < 20 || ", ""],
  "không kiểm checksum IP": ['if (tong16(b, ip, ihl, 0) !== 0xffff) return "IpExtInCsumErrors";', ""],
  "checksum IP chỉ 20 byte": ["tong16(b, ip, ihl, 0)", "tong16(b, ip, 20, 0)"],
  "không kiểm khung cụt (tot_len)": ['if (tong > skb.len) return "IpExtInTruncatedPkts";', ""],
  "không kiểm tot_len < header": ['if (tong < ihl) return "IpInHdrErrors";', ""],
  "không cắt byte đệm ở IP": ["skb.len = tong;                   // cắt phần đệm của Ethernet", ""],
  "chỉ xem offset mảnh": ["& 0x3fff", "& 0x1fff"],
  "coi DF là mảnh": ["& 0x3fff", "& 0x7fff"],
  "không kiểm độ dài UDP < 8": ["dai < 8 || ", ""],
  "không cắt theo độ dài UDP": ["skb.len = dai;\n", ""],
  "checksum 0 vẫn kiểm": ["if (doc16(b, udp + 6) !== 0) {", "if (true) {"],
  "bỏ kiểm checksum UDP": ["if (doc16(b, udp + 6) !== 0) {", "if (false) {"],
  "pseudo-header dùng tot_len IP": ["+ 17 + dai;", "+ 17 + tong;"],
  "không ưu tiên socket đã connect": ["(s.peerPort !== 0 ? 2 : 0) + ", ""],
  "địa chỉ cụ thể thắng connect": ["(s.peerPort !== 0 ? 2 : 0) + (s.ip !== 0 ? 1 : 0)", "(s.peerPort !== 0 ? 1 : 0) + (s.ip !== 0 ? 2 : 0)"],
  "không xét địa chỉ đích": ["    if (s.ip !== 0 && s.ip !== daddr) continue;\n", ""],
  "không xét địa chỉ peer": ["s.peerIp !== saddr || ", ""],
  "đệm tính theo byte dữ liệu": ["sk.rmem += skb.truesize;", "sk.rmem += skb.len;"],
  "so rmem + truesize > rcvbuf": ["sk.rmem > sk.rcvbuf", "sk.rmem + skb.truesize > sk.rcvbuf"],
  "so >= rcvbuf": ["sk.rmem > sk.rcvbuf", "sk.rmem >= sk.rcvbuf"],
  "đánh thức cả khi vứt": ["if (sk.rmem > sk.rcvbuf) return false;", "if (sk.rmem > sk.rcvbuf) { sk.wake(); return false; }"],
  "quên đánh thức": ["  sk.wake();                               // sk_data_ready\n", ""],
  "recv không trả chỗ": ["  sk.rmem -= skb.truesize;\n", ""],
  "recv trừ byte dữ liệu": ["sk.rmem -= skb.truesize;", "sk.rmem -= skb.len;"],
  "recv lấy gói mới nhất": ["sk.queue.shift()", "sk.queue.pop()"],
  "recv chép cả khung": ["skb.buf.slice(skb.data, skb.data + skb.len)", "skb.buf.slice()"],
};
let fail = 0;
const t0 = Date.now(), s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
let bat = 0;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!(a instanceof RegExp ? a.test(sol) : sol.includes(a))) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); if (r.length) bat++; console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log("bắt", bat, "/", Object.keys(bad).length);
process.exit(fail ? 1 : 0);
