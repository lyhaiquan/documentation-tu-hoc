def edit(p, pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
edit('bai/9-2.txt', [
 ("await tryRun(() => app.place({ id, total: 10 })); await tryRun(() => app.relay()); }",
  'const res = await tryRun(() => app.place({ id, total: 10 })); if (id === 2) ok(res === "error", "COMMIT của đơn 2 thất bại thì placeOrder phải ném lỗi, không được báo đặt hàng thành công"); await tryRun(() => app.relay()); }'),
 ("markSent: id => op(() => { live(); t.sent.push(id); }),",
  """markSent: id => op(async () => {
              live();
              for (let o; (o = W.locks.get(id)) && o !== t;) {         // UPDATE cũng phải chờ khóa dòng
                await new Promise(r => o.waiters.push(r));
                if (P.dead) return never();
              }
              W.locks.set(id, t); t.sent.push(id);
            }),"""),
 ("- Tin của cùng một đơn đến broker lần đầu phải đúng thứ tự `id`.",
  "- `COMMIT` thất bại thì `placeOrder` phải ném lỗi.\n- Khi chỉ một relay chạy, tin của cùng một đơn đến broker lần đầu phải đúng thứ tự `id`. Hai relay cùng chạy thì lab chỉ đòi không gửi trùng; muốn giữ thứ tự phải chia như mục ④c."),
])
edit('kiem/9-2.mjs', [
 (bad_old if False else 'delete bad["placeOrder nuốt lỗi commit rồi gửi thẳng"];\n',
  'bad["placeOrder nuốt lỗi commit"] = sub(INS, INS + " catch (e) {}", sub("  await db.transaction(async tx => {\\n    await tx.insertOrder", "  try { await db.transaction(async tx => {\\n    await tx.insertOrder"));\n'
  'bad["đánh dấu bằng transaction lồng"] = sub("await tx.markSent(r.id);          // chỉ sau khi broker xác nhận", "await db.transaction(async t2 => t2.markSent(r.id));");\n'),
])
s=open('kiem/9-2.mjs',encoding='utf8').read()
a=s.index('  "placeOrder nuốt lỗi commit rồi gửi thẳng": sub'); b=s.index('};', a)
s=s[:a]+s[b:]
s=s.replace('bad["placeOrder nuốt lỗi commit"] = sub(INS, INS + " catch (e) {}",','bad["placeOrder nuốt lỗi commit"] = sub(INS, INS + " } catch (e) {}",')
s=s.replace('console.log("     ", r.name, "→", r.msg));','console.log("     ", r.name, "→", r.msg));\n  if (name.includes("lồng")) console.log("      thông báo:", d.results.find(r => !r.ok)?.msg);')
open('kiem/9-2.mjs','w',encoding='utf8',newline='\n').write(s)
