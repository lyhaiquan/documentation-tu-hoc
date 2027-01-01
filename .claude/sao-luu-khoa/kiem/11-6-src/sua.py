p='bai/11-6.txt';s=open(p,encoding='utf8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
R('if (cach === "dong") return dong();','if (cach === "dong") { dangTat = true; return dong(); }')
R('cach=dong  gui 6000  ok 5887  [[loi 113]]   (khong_noi_duoc 113 · dut_ket_noi 0 · khac 0)','cach=dong  gui 6000  ok 5699  [[loi 301]]   (khong_noi_duoc 301 · dut_ket_noi 0 · khac 0)')
a=s[s.index('Đỡ hơn hẳn, việc đang làm'):s.index('Lý do: **SIGTERM tới pod')]
R(a,'Được một nửa: `dut_ket_noi` về 0, việc đang làm không còn bị cắt. Nhưng `khong_noi_duoc` **y nguyên khoảng 300**, vì cổng đóng ngay còn LB thì vẫn mù đúng 2 giây như cũ. Tổng lỗi chỉ giảm từ 331 xuống 301. Chạy lại con số lệch một ít, có lần thêm một `dut_ket_noi`: LB gửi đúng lúc pod đóng một kết nối rảnh.\n')
R('["9 request", "hl"]','["11 request", "hl"]',3)
R('["9 cái bị cắt", "bad"]','["11 cái bị cắt", "bad"]')
R('9 request đang chạy → connection reset','11 request đang chạy → connection reset')
R('["xử nốt 9", "hl"]','["xử nốt 11", "hl"]')
# mode "Đóng cổng ngay": việc dài nhất 1,5 s nên pod thoát trước khi LB cập nhật
i=s.index('      F(2, ["đang chờ A thoát", ""], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["pod khác nhận", "", 0]], [["đã đóng", "ghost"], ["xử nốt 2"')
j=s.index('    { name: "Đúng thứ tự"')
s=s[:i]+'''      F(1.6, ["pod A đã thoát", ""], ["vẫn gửi cho A", "bad"], [["bị từ chối", "bad", 1], ["bị từ chối", "bad", 1], ["pod khác nhận", "", 0]], [["đã đóng", "ghost"], ["xong hết", "ok"], ["đã đóng", "ok"]],
        "Request dài nhất 1,5 giây, nên giây 1,6 đã xong việc, đóng database, thoát mã 0. Trông rất gọn. Nhưng LB chưa cập nhật và vẫn gửi việc tới một cổng không còn ai nghe.", [T("exit 0 · LB → A: connect refused → 502", "err")]),
      F(2, ["pod A đã thoát", ""], ["đã gỡ A", "ok"], [["sang B, C", "ok", 0], ["sang B, C", "ok", 0], ["pod khác nhận", "", 0]], [["đã đóng", "ghost"], ["trống", "ghost"], ["đã đóng", "ghost"]],
        "LB cập nhật xong thì hết lỗi. Số request bị từ chối bằng gần đúng kiểu tắt ngay: 301 so với 299. Phần thiếu là vài giây chờ trước khi đóng cổng.", [T("đo cả đợt deploy: 301 lỗi / 6000", "err")], { cut: 1 }),
    ] },
'''+s[j:]
R('"Pha 2: chờ lan truyền. Request đến muộn được phục vụ như thường, kèm Connection: close để LB bỏ kết nối đó. Đến muộn không còn nghĩa là lỗi."','"Pha 2: chờ lan truyền. Request đến muộn được phục vụ như thường, kèm Connection: close để LB bỏ kết nối đó. Trong số đó có một lệnh xuất file mất 6 giây, tới ở giây thứ 1."')
R('["request đến muộn", "hl"]','["có export 6 s", "hl"]')
R('["vẫn mở", "warn"], ["vài việc", "hl"]','["vẫn mở", "warn"], ["export 6 s", "hl"]')
R('["đã đóng", "warn"], ["xử nốt", "hl"]','["đã đóng", "warn"], ["export còn 2 s", "hl"]')
R('rồi chờ việc đang chạy, tối đa 20 giây. Database vẫn mở vì những việc này còn dùng nó.','rồi chờ việc đang chạy, tối đa 20 giây. Lệnh xuất file còn chạy tới giây 7, database vẫn mở vì nó đang dùng.')
R('"Hết việc ở giây thứ 7 thì đi tiếp luôn','"Xuất file xong ở giây thứ 7 thì đi tiếp luôn')
# vạch thời gian nằm dưới thanh
a=s[s.index('    g.line([Math.max(23'):s.index('    g.text(880, 432')]
R(a,'    const mx = Math.max(23, Math.min(877, tx(S.t)));\n    g.line([mx, 400], [mx, 414], { color: S.t >= 30 ? "bad" : "acc", width: 6 });\n')
R('3. Lưu `shutdown.go`, chạy `go run shutdown.go`.','3. Lưu `shutdown.go`, chạy `go build shutdown.go` rồi `./shutdown` (Windows: `.\\shutdown.exe`).')
R('Cần Node và Go, không cài thêm gì.','Cần Node (bài đo trên bản 24) và Go, không cài thêm thư viện.')
open(p,'w',encoding='utf8',newline='\n').write(s)
m='kiem/11-6.mjs';t=open(m,encoding='utf8').read()
t=t.replace('const at = M.name + " bước " + (i + 1) + ": ", boxes = [];','const at = M.name + " bước " + (i + 1) + ": ", boxes = [], lines = [];').replace('line() {}, arrow','line(a, b) { lines.push([a, b]); }, arrow')
t=t.replace('  if (!S.n || !S.term)','  for (const [a, b] of lines) for (const [x, y, w, h] of boxes) if (Math.min(a[0], b[0]) < x + w && Math.max(a[0], b[0]) > x && Math.min(a[1], b[1]) < y + h && Math.max(a[1], b[1]) > y) loi.push(at + "đường cắt ô");\n  if (!S.n || !S.term)')
open(m,'w',encoding='utf8',newline='\n').write(t)
