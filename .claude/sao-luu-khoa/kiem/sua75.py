p='bai/7-5.txt'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# 1
rep('Registry đang để chế độ `NONE` nên không chặn gì.','Không ai đem schema mới đi hỏi registry trước khi deploy. Deploy một consumer không đăng ký gì lên registry, nên chế độ kiểm của nó không tự chặn được.')
# 2
rep('says(e, "FULL_TRANSITIVE", [V1, V2], V2, true, "mọi bản đều ổn"); } },',
    'says(e, "FULL_TRANSITIVE", [V1, V2], V2, true, "mọi bản đều ổn"); says(e, "BACKWARD_TRANSITIVE", [V2, V1, V2], V3, false, "bản không đọc được nằm giữa"); says(e, "FORWARD_TRANSITIVE", [V2, V3, V2], V1, false, "bản không đọc được nằm giữa"); } },')
rep('"đổi long thành string"); } },','"đổi long thành string"); const x = t => S(F("x", t)); for (const [a, b] of [["int", "double"], ["long", "double"]]) { says(e, "BACKWARD", [x(a)], x(b), true, a + " → " + b); says(e, "FORWARD", [x(a)], x(b), false, a + " → " + b); } says(e, "BACKWARD", [x("string")], x(E(["A"], "A")), false, "string → enum"); says(e, "BACKWARD", [x(E(["A"]))], x("string"), false, "enum → string"); } },')
# 3
a=s.index('| `int32` ↔ `int64`'); b=s.index('| `int32` → `sint32`')
s=s[:a]+'| `int32` ↔ `int64`, `uint32`, `uint64` | đọc được, nhưng vượt tầm thì **cắt bit**: `int64` 3000000000 đọc bằng `int32` ra −1294967296, `int32` −1 đọc bằng `uint32` ra 4294967295 |\n| số nguyên → `bool` | mọi giá trị khác 0 thành `true` |\n'+s[b:]
rep('| `string` ↔ `bytes` | được, miễn là bytes là UTF-8 hợp lệ |','| `string` ↔ `bytes` | được; bytes không phải UTF-8 đọc bằng `string` thì lỗi giải mã |')
# 4
rep('head(g, S.wn, 36); head(g, S.rn, 236);','head(g, S.wn, 36); head(g, S.rn, 340);')
rep('g.arrow([450, 94], [450, 150], "", { key: "pa" });','g.arrow([450, 94], [240 + (S.q.length - 1) * 210, 150], "", { key: "pa" });')
rep('g.arrow([450, 218], [450, 286], "", { ok: S.c[1] === "ok", bad: S.c[1] === "bad", key: "ca" + S.c[1] });',
    'g.arrow([240 + S.at * 210, 218], [450, 286], "", { ok: S.c[1] === "ok", bad: S.c[1] === "bad", key: "ca" + S.c[1] + S.at });')
for head_,at in [('c: ["consumer v2", "ok"]',0),]: rep(head_, head_+', at: 0')
rep('q: [["v1", ""], ["v1", ""], ["v2", "ok"]], c: ["consumer v1", "ok"]','q: [["v1", ""], ["v1", ""], ["v2", "ok"]], c: ["consumer v1", "ok"], at: 2')
rep('c: ["consumer v1", "bad"]','c: ["consumer v1", "bad"], at: 2')
rep('c: ["consumer v3", "ok"]','c: ["consumer v3", "ok"], at: 2')
rep('c: ["consumer v3", "bad"]','c: ["consumer v3", "bad"], at: 0')
# 5
rep('v: "REFUNDED lạ: lấy default của enum"','v: "v2 đã bỏ REFUNDED: lấy default của enum"')
rep('n: "Giá trị trong tin là REFUNDED, enum của người đọc không có.','n: "Tin cũ mang REFUNDED, ký hiệu mà v2 đã bỏ khỏi enum.')
rep('| Thêm giá trị enum | ✓ | ✗ nếu enum cũ không có default |','| Thêm giá trị enum | ✓ | ✗ nếu enum cũ không có default |\n| Bớt giá trị enum | ✗ nếu enum mới không có default | ✓ |')
# 6
rep('def order(pkg, num, name):          # dựng message Order khi chạy, thay cho protoc','def order(pkg, num, name, typ=F.TYPE_STRING):   # dựng message Order khi chạy, thay cho protoc')
rep('m.field.add(name=name, number=num, type=F.TYPE_STRING, label=F.LABEL_OPTIONAL)','m.field.add(name=name, number=num, type=typ, label=F.LABEL_OPTIONAL)')
rep('4. Sửa `reuse.py`: đổi `currency` sang kiểu `int64` trên số 3 và xem nó đọc ra gì từ tin cũ.','4. Thêm vào cuối `reuse.py`: `N = order("num", 3, "currency", F.TYPE_INT64)` rồi `print(N.FromString(old).currency)`. Số 3 giờ khác kiểu dây: xem nó đọc ra gì.')
rep("-H \"$H\" -d @-\n```","-H \"$H\" -d @- |\n  tee /dev/stderr | jq -e '.is_compatible' >/dev/null     # false thì lệnh thoát khác 0\n```")
rep('!! CI phải dừng khi kết quả là `"is_compatible": false`: `curl` vẫn thoát với mã 0. Ngoài ra, hãy','!! `curl` thoát mã 0 cả khi kết quả là `"is_compatible": false`, nên bước CI dựa vào mã thoát của `jq -e`. Ngoài ra, hãy')
rep("""`UPDATE orders SET doc = doc || '{"status":"PAID"}' WHERE id = 88117;`""","""`UPDATE orders SET doc = doc || '{"status":"PACKED"}' WHERE id = 88117;` (cột `doc` kiểu `jsonb`)""")
rep('o.Status = "PAID"','o.Status = "PACKED"')
open(p,'w',encoding='utf8',newline='\n').write(s)

q='kiem/7-5.mjs'; m=open(q,encoding='utf8').read()
m=m.replace('  "sửa history":','''  "TRANSITIVE chỉ so history[0]": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? history.slice(0, 1) : history.slice(-1);'),
  "TRANSITIVE so đầu và cuối": sub(OLDS, 'const olds = mode.endsWith("_TRANSITIVE") ? [...history.slice(0, 1), ...history.slice(-1)] : history.slice(-1);'),
  "check chỉ cho int→long": sub("if (!sameKind(w, f.type)) return false;", 'if (!(isEnum(w) || isEnum(f.type) ? isEnum(w) && isEnum(f.type) : w === f.type || (w === "int" && f.type === "long"))) return false;'),
  "check bỏ qua lệch enum/string": sub("if (!sameKind(w, f.type)) return false;\\n    return !isEnum(w) ||", "if (!isEnum(w) && !isEnum(f.type) && !sameKind(w, f.type)) return false;\\n    return !isEnum(w) || !isEnum(f.type) ||"),
  "sửa history":''')
m=m.replace('arrow(a, b) { for','arrow(a, b) { arrows.push([a, b]); for').replace('const boxes = [], texts = [],','const boxes = [], texts = [], arrows = [],')
m=m.replace('  if (!S.n) bad("thiếu lời dẫn");','''  for (const [a, b] of arrows) for (let k = 0; k <= 100; k++) {
    const x = a[0] + (b[0] - a[0]) * k / 100, y = a[1] + (b[1] - a[1]) * k / 100, p = { x, y, w: 0.1, h: 0.1 };
    const t = texts.find(t => hit(p, { x: t.x0, y: t.y0, w: t.w, h: t.h })); if (t) { bad("mũi tên cắt chữ: " + t.t); break; }
    const bx = k > 4 && k < 96 && boxes.find(z => hit(p, z)); if (bx) { bad("mũi tên xuyên ô: " + bx.o.title); break; }
  }
  if (!S.n) bad("thiếu lời dẫn");''')
open(q,'w',encoding='utf8',newline='\n').write(m)
