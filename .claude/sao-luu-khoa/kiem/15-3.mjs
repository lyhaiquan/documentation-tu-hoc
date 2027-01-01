import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import http from "node:http";
import { spawn } from "node:child_process";
import { generateKeyPairSync, createHash, sign, randomBytes } from "node:crypto";

const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/15-3-oauth-oidc-pkce.html", "utf8").replace(/\r\n/g, "\n");
const lit = name => vm.runInNewContext(page.match(new RegExp("const " + name + " = (`[\\s\\S]*?(?<!\\\\)`);"))[1]);
const START = lit("LAB_START"), SOL = lit("LAB_SOL");
const worker = page.slice(page.indexOf("worker: function () {") + "worker: function () {".length, page.indexOf("\n  },\n});\n</script>"));
const lab = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r\n/g, "\n");
const harness = lab.slice(lab.indexOf("{", lab.indexOf("function HARNESS()")) + 1, lab.indexOf("\n  const bodyOf")).replace(/\}\s*$/, "");
let fail = 0;
const must = (c, m) => { if (!c) { fail++; console.log("LỖI:", m); } };

function runLab(code) {
  return new Promise(res => {
    const ctx = { MessageChannel, URL, URLSearchParams, postMessage: d => res(d) };
    vm.createContext(ctx);
    vm.runInContext(harness + "\n" + worker, ctx);
    ctx.onmessage({ data: code });
  });
}
const summary = d => d.fatal ? { fatal: d.fatal, failed: [] } : { n: d.results.length, failed: d.results.map((r, i) => r.ok ? null : i + 1).filter(Boolean), res: d.results };

const sol = summary(await runLab(SOL));
must(!sol.fatal && sol.failed.length === 0, "lời giải trượt " + JSON.stringify(sol.fatal || sol.res.filter(r => !r.ok)));
console.log("lời giải:", sol.n - sol.failed.length, "/", sol.n);
const st = summary(await runLab(START));
must(!st.fatal && st.failed.length > 0, "code ban đầu không trượt đúng kiểu");
console.log("ban đầu trượt:", st.failed.join(","));

const M = [
  ["bỏ PKCE ở URL", "    code_challenge: bam(phien.verifier),\n    code_challenge_method: \"S256\",\n", ""],
  ["thiếu method", "    code_challenge_method: \"S256\",\n", ""],
  ["gửi verifier làm challenge", "code_challenge: bam(phien.verifier)", "code_challenge: phien.verifier"],
  ["một giá trị ngẫu nhiên cho cả ba", "const phien = { state: ngauNhien(), nonce: ngauNhien(), verifier: ngauNhien(),", "const r = ngauNhien(); const phien = { state: r, nonce: r, verifier: r,"],
  ["URL không mã hóa", "return { url: cauHinh.authorizeUrl + \"?\" + thamSo, phien };", "return { url: cauHinh.authorizeUrl + \"?\" + decodeURIComponent(thamSo), phien };"],
  ["bỏ kiểm state", "if (!phien.state || q.get(\"state\") !== phien.state) return { loi: \"state\" };", ""],
  ["state: undefined === undefined", "!phien.state || q.get(\"state\") !== phien.state", "(q.get(\"state\") ?? undefined) !== phien.state"],
  ["state so startsWith", "q.get(\"state\") !== phien.state)", "!(q.get(\"state\")||'').startsWith(phien.state))"],
  ["đốt phiên trước khi kiểm state", "  const q = new URLSearchParams(query);\n", "  const q = new URLSearchParams(query); phien.daDung = true;\n"],
  ["không đánh dấu daDung", "phien.daDung = true;                       // trước mọi await", ""],
  ["đánh dấu sau await", "  phien.daDung = true;                       // trước mọi await\n", "  await 0;\n  phien.daDung = true;\n"],
  ["quên error", "if (q.get(\"error\")) return { loi: q.get(\"error\") };", ""],
  ["quên thiếu code", "if (!q.get(\"code\")) return { loi: \"thieu_code\" };", ""],
  ["redirect_uri lấy từ cấu hình", "redirect_uri: phien.redirectUri,", "redirect_uri: cauHinh.redirectUri,"],
  ["quên verifier khi đổi", "code_verifier: phien.verifier,", ""],
  ["bỏ qua lỗi id_token", "if (kq.loi) return { loi: kq.loi };", ""],
  ["tin alg của token", "if (header.alg !== \"RS256\") return { loi: \"alg\" };", "if (header.alg === \"none\") return { loi: \"alg\" };"],
  ["kid lạ lấy khóa đầu", "cauHinh.jwks.keys.find(k => k.kid === header.kid);", "cauHinh.jwks.keys.find(k => k.kid === header.kid) || cauHinh.jwks.keys[0];"],
  ["bỏ chữ ký", "if (!kyDung(idToken, khoaKy)) return { loi: \"chu_ky\" };", ""],
  ["iss startsWith", "p.iss !== cauHinh.issuer", "!String(p.iss).startsWith(cauHinh.issuer)"],
  ["aud includes trên chuỗi", "const aud = [].concat(p.aud);\n  if (!aud.includes(cauHinh.clientId) || (aud.length > 1", "const aud = p.aud || [];\n  if (!aud.includes(cauHinh.clientId) || (Array.isArray(p.aud) && aud.length > 1"],
  ["aud không hỗ trợ mảng", "!aud.includes(cauHinh.clientId) || (aud.length > 1 && !p.azp)", "p.aud !== cauHinh.clientId"],
  ["không đòi azp", "(aud.length > 1 && !p.azp) || ", ""],
  ["không kiểm azp", " || (p.azp && p.azp !== cauHinh.clientId)", ""],
  ["exp bằng ms", "gioHienTai() >= p.exp + 60", "gioHienTai() * 1000 >= p.exp + 60"],
  ["ms ngược", "gioHienTai() >= p.exp + 60", "gioHienTai() >= (p.exp + 60) * 1000"],
  ["exp dùng >", "gioHienTai() >= p.exp + 60", "gioHienTai() > p.exp + 60"],
  ["exp không lệch", "gioHienTai() >= p.exp + 60", "gioHienTai() >= p.exp"],
  ["thiếu exp được qua", "!p.exp || gioHienTai()", "gioHienTai()"],
  ["bỏ nonce", "if (!p.nonce || p.nonce !== phien.nonce) return { loi: \"nonce\" };", ""],
  ["nonce undefined khớp", "!p.nonce || p.nonce !== phien.nonce", "p.nonce !== phien.nonce"],
  ["khóa theo email", "return { khoa: p.iss + \"#\" + p.sub };", "return { khoa: p.email };"],
  ["khóa chỉ sub", "return { khoa: p.iss + \"#\" + p.sub };", "return { khoa: p.sub };"],
  ["quên sub", "if (!p.sub) return { loi: \"sub\" };", ""],
  ["dùng lại không thu hồi", "banGhi.tokens.forEach(t => kho.thuHoi.add(t));", ""],
  ["không chặn dùng lại", "  if (banGhi.daDung) {\n    banGhi.tokens.forEach(t => kho.thuHoi.add(t));\n    return tuChoi;\n  }\n", ""],
  ["đốt mã khi sai", "  if (gioHienTai() >= banGhi.hetHan) return tuChoi;\n", "  if (gioHienTai() >= banGhi.hetHan) return tuChoi;\n  banGhi.daDung = true;\n"],
  ["kiểm daDung sau PKCE", "  if (banGhi.daDung) {", "  if (banGhi.daDung && bam(yeuCau.code_verifier) === banGhi.challenge) {"],
  ["thiếu verifier được qua", "!yeuCau.code_verifier || bam(yeuCau.code_verifier) !== banGhi.challenge", "yeuCau.code_verifier && bam(yeuCau.code_verifier) !== banGhi.challenge"],
  ["challenge tùy chọn", "!yeuCau.code_verifier || bam(yeuCau.code_verifier) !== banGhi.challenge", "banGhi.challenge && bam(yeuCau.code_verifier || '') !== banGhi.challenge"],
  ["redirect startsWith", "yeuCau.redirect_uri !== banGhi.redirectUri", "!String(yeuCau.redirect_uri).startsWith(banGhi.redirectUri)"],
  ["redirect không phân biệt hoa thường", "yeuCau.redirect_uri !== banGhi.redirectUri", "String(yeuCau.redirect_uri).toLowerCase() !== banGhi.redirectUri.toLowerCase()"],
  ["bỏ client_id", "if (yeuCau.client_id !== banGhi.clientId) return tuChoi;", ""],
  ["hạn dùng >", "gioHienTai() >= banGhi.hetHan", "gioHienTai() > banGhi.hetHan"],
  ["quên ghi token đã cấp", "  banGhi.tokens.push(token.access_token);\n", ""],
];
for (const [name, a, b] of M) {
  must(SOL.includes(a), "bản sai không áp được: " + name);
  const r = summary(await runLab(SOL.replace(a, () => b)));
  must(r.fatal || r.failed.length, "BẢN SAI LỌT: " + name);
  console.log(" -", name, "→", r.fatal || "trượt " + r.failed.join(","));
}

/* ---------- animation: chạy draw mọi chế độ, mọi bước ---------- */
const anim = page.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let opt;
vm.runInNewContext(anim, { TC: { stepper: o => (opt = o) } });
const wd = (s, bold) => [...s].length * (bold ? 11.3 : 10.7);
for (const m of opt.modes) m.steps.forEach((S, i) => {
  const texts = [], where = `${m.name}/${m.sub} bước ${i + 1}`;
  const add = (s, x, y, anchor, bold) => { const w = wd(s, bold), x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; texts.push({ s, x0, x1: x0 + w, y }); };
  const g = {
    line() {},
    box(x, y, w, h, o) { must(x >= 3 && x + w <= 897, where + ": ô sát mép"); must(wd(o.title, 1) <= w - 4, where + ": tên ô dài " + o.title); add(o.title, x + w / 2, y + h / 2 + 6, "middle", 1); },
    arrow(a, b, label) { add(label, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, "middle", 1); must(b[1] <= opt.vb[1] - 42, where + ": mũi tên quá thấp"); },
    text(x, y, s, o = {}) { add(s, x, y, o.anchor, o.weight >= 600); },
  };
  opt.draw(g, S, m, i);
  texts.forEach((t, a) => { must(t.x0 >= 3 && t.x1 <= 897, where + ": chữ tràn " + t.s); texts.slice(a + 1).forEach(u => must(Math.abs(t.y - u.y) >= 30 || t.x1 < u.x0 || u.x1 < t.x0, where + ": chữ đè " + t.s + " / " + u.s)); });
  must(S.n && S.term && S.term.length, where + ": thiếu lời dẫn hoặc term");
});
console.log("animation:", opt.modes.map(m => m.steps.length).join("+"), "bước đã vẽ");

/* ---------- client.mjs với máy chủ giả cục bộ (RS256 thật, khóa sinh tại chỗ) ---------- */
const un = s => s.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const block = page.split('client.mjs · authorization code + PKCE với Keycloak ở trên')[1].match(/<pre>([\s\S]*?)<\/pre>/)[1];
const client = un(block.replace(/<\/?(span|b)\b[^>]*>/g, ""));
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
async function e2e(tweak) {
  const codes = new Map(); let ISS;
  const b = o => Buffer.from(JSON.stringify(o)).toString("base64url");
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, ISS); const json = o => res.end(JSON.stringify(o));
    if (u.pathname.endsWith("openid-configuration")) return json({ authorization_endpoint: ISS + "/auth", token_endpoint: ISS + "/token", jwks_uri: ISS + "/jwks" });
    if (u.pathname.endsWith("/jwks")) return json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "a" }] });
    let body = ""; for await (const c of req) body += c;
    const p = new URLSearchParams(body), rec = codes.get(p.get("code"));
    if (!rec || rec.used || createHash("sha256").update(p.get("code_verifier")).digest("base64url") !== rec.challenge) return json({ error: "invalid_grant" });
    rec.used = true;
    const claims = { iss: ISS, sub: "u-1", aud: "kho-app", exp: Math.floor(Date.now() / 1000) + 300, nonce: rec.nonce, ...tweak };
    const head = b({ alg: "RS256", kid: "a" }) + "." + b(claims);
    json({ access_token: "shopat_gia_x", id_token: head + "." + sign("RSA-SHA256", Buffer.from(head), privateKey).toString("base64url") });
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  ISS = "http://127.0.0.1:" + srv.address().port + "/realms/kho";
  const file = path.join(path.dirname(new URL(import.meta.url).pathname.slice(1)), "15-3-client-tam.mjs");
  fs.writeFileSync(file, client.replace("http://localhost:8080/realms/kho", ISS));
  const child = spawn(process.execPath, [file]);
  let out = ""; let went = false;
  const done = new Promise(r => child.on("exit", r));
  const onData = async d => {
    out += d;
    const m = !went && out.match(/(http\S+\/auth\?\S+)\n/);
    if (!m) return;
    went = true;
    const q = new URL(m[1]).searchParams;
    codes.set("c1", { challenge: q.get("code_challenge"), nonce: q.get("nonce") });
    await new Promise(r => setTimeout(r, 200));
    out += "[link giả: " + (await fetch("http://127.0.0.1:9999/callback?code=c1&state=sai")).status + "]\n";
    await fetch("http://127.0.0.1:9999/callback?code=c1&state=" + q.get("state"));
  };
  child.stdout.on("data", onData); child.stderr.on("data", d => (out += d));
  const t = setTimeout(() => child.kill(), 8000);
  await done; clearTimeout(t); srv.close(); srv.closeAllConnections(); fs.unlinkSync(file);
  return out;
}
const good = await e2e({});
must(good.includes("link giả: 400") && good.includes("Đăng nhập:") && good.includes("Đổi lại cùng mã: invalid_grant"), "client.mjs: " + good);
for (const [name, tw, msg] of [["aud lạ", { aud: "khac" }, "sai aud"], ["nonce lạ", { nonce: "x" }, "sai nonce"], ["hết hạn", { exp: 1000 }, "hết hạn"], ["iss lạ", { iss: "x" }, "sai iss"]]) {
  const o = await e2e(tw); must(o.includes("Từ chối: " + msg), "client.mjs " + name + ": " + o);
}
console.log("client.mjs: đã chạy với máy chủ giả");

/* ---------- số liệu mẫu ---------- */
must(!page.includes("&lt;/pre>") && !page.includes("&lt;pre>"), "thẻ pre bị thoát chữ");
must(page.split("<pre>").length === page.split("</pre>").length, "số thẻ pre không khớp");
must(createHash("sha256").update("MACZmGr7irIn6lNcimOTm_9MXyFP2TEijKkIP6LOSzE").digest("base64url") === "vmQIiMalzLjzy4wkqhU8rIpsnRxB0swcbegIMEXyYW0", "cặp verifier/challenge");
const words = un(page.slice(page.indexOf('<ul class="toc">'), page.indexOf('<h2><span class="no">📚')).replace(/<pre>[\s\S]*?<\/pre>/g, "")).split(/\s+/).length;
console.log("số chữ phần html (bỏ code):", words);
console.log(fail ? "CÓ " + fail + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);
