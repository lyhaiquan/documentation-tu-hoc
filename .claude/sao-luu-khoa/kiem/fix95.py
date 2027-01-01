p='bai/9-5.txt'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# nút thắt là đội worker
r('["nhà mạng", "100 tin/s", "warn"]], [0, 0, 0, 0]','["nhà mạng", "100 ms/tin", ""]], [0, 0, 0, 0]')
r('["worker", "10 chỗ", ""]','["worker", "10 × 10/s", "warn"]')
r('["worker", "hết chỗ", "warn"], ["nhà mạng", "100 tin/s", "warn"]','["worker", "hết chỗ", "warn"], ["nhà mạng", "100 ms/tin", ""]',2)
r('["worker", "chạy đều", "ok"], ["nhà mạng", "100 tin/s", ""]','["worker", "chạy đều", "ok"], ["nhà mạng", "100 ms/tin", ""]')
r('"Nút thắt là nhà mạng, ở xa người dùng nhất. Nếu không chặng nào chịu dừng thì tin cứ chảy tới và dồn ở chỗ nào có chỗ chứa không trần.", [T("sms provider: 100 msg/s", "warn")]',
  '"Nút thắt là đội worker: 10 chỗ, mỗi tin chờ nhà mạng 100 ms, ở xa người dùng. Nếu không chặng nào chịu dừng thì tin cứ chảy tới và dồn ở chỗ nào có chỗ chứa không trần.", [T("10 worker × 10 tin/s = 100 tin/s", "warn")]')
# thử lại
r('← API trả 503, người dùng được bảo thử lại ngay lập tức','← API trả 503: người dùng biết ngay, được hẹn thử lại sau 5 giây')
# HPA
r('nên CPU rất thấp. Autoscale theo CPU sẽ không làm gì. Phải scale','nên CPU rất thấp. Autoscale theo CPU sẽ không thêm pod nào, thậm chí muốn bớt đi. Phải scale')
r('HPA cpu: 6% < 70% → giữ 10 pod','HPA cpu: 6% < đích 70% → không thêm pod')
# chặn
r('["≥ 10 s", "request treo ở API", "bad"]','["≈ 23.000", "request treo lúc 9:02", "bad"]')
# thang của thanh độ đầy
r('g.text(450, 160, "độ đầy của hàng",','g.text(450, 160, m === 1 ? "so với trần 1.000" : "so với đỉnh 24.000",')
r('draw(g, S) {','draw(g, S, M, i, m) {')
r('key: "f" + S.fill + S.fs','key: "f" + S.fill')
# TCP
r('cửa sổ nhận báo về giảm tới 0, và lệnh ghi của bên gửi đứng lại (hoặc','cửa sổ nhận báo về giảm tới 0. Bên gửi ngừng phát, và khi bộ đệm gửi của nó cũng đầy thì lệnh ghi đứng lại (hoặc')
# 30 và 40 worker
r('Nếu tới giây 60 có 30 worker (300 tin/giây) thì','30 worker (λ ÷ μ₁) chỉ đủ để hàng ngừng dài ra, 10 worker thêm là để trả phần đã dồn trong T giây. Nếu tới giây 60 có 30 worker (300 tin/giây) thì')
# publisher
r('!! Hàng trong tiến trình (channel Go) mất sạch', '''Policy trên chỉ làm broker từ chối. API còn phải **nghe** lời từ chối đó, nếu không nó vẫn báo “đã gửi mã”:
```go publish.go · publisher confirm: nack thành 503
// lúc mở channel, một lần:  err := ch.Confirm(false)
func publishOTP(w http.ResponseWriter, r *http.Request, ch *amqp.Channel, body []byte) {
    ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
    defer cancel()
    conf, err := ch.PublishWithDeferredConfirmWithContext(ctx, "", "otp", false, false,
        amqp.Publishing{DeliveryMode: amqp.Persistent, Body: body})
    acked := false
    if err == nil {
        acked, err = conf.WaitContext(ctx)
    }
    switch {
    case err != nil:                                   // lỗi hoặc hết giờ: KHÔNG biết broker đã nhận hay chưa
        http.Error(w, "chưa rõ kết quả", http.StatusGatewayTimeout)
    case !acked:                                       // nack: hàng đầy
        w.Header().Set("Retry-After", "5")
        http.Error(w, "đang quá tải, thử lại sau", http.StatusServiceUnavailable)
    default:
        w.WriteHeader(http.StatusAccepted)
    }
}
```
!! Trong `api.go`, trần 1.000 và 10 worker tính cho **một** tiến trình. Chạy 4 bản API thì mỗi bản chỉ được một phần tư, nếu không tổng trần và tổng lượng gọi nhà mạng gấp bốn.
!! Hàng trong tiến trình (channel Go) mất sạch''')
# lab
r('is(s.stats().done, 2, "done"); is(s.stats().failed, 0, "failed"); } },','is(s.stats().done, 2, "done"); is(s.stats().failed, 0, "failed"); const t = e.make({ limit: 1 }); t.push("a"); t.push("b", now() + 50); await sleep(60); is(t.push("c"), false, "hàng 1 chỗ đang giữ việc đã hết hạn nhưng chưa được xét, push"); } },')
r('s.push("cu", now() - 1); s.push("dung", now());','is(s.push("cu", now() - 1), true, "push việc đã quá hạn khi còn chỗ"); is(s.push("dung", now()), true, "push việc hết hạn đúng lúc này khi còn chỗ");')
open(p,'w',encoding='utf-8',newline='\n').write(s)
k='kiem/9-5.mjs'; s=open(k,encoding='utf-8').read()
i=s.index('  "dọn quá hạn ở đầu hàng khi push"'); j=s.index('\n',i); line=s[i:j+1]; s=s[:i]+s[j+1:]
s=s.replace('  "không có trần":',line+'  "không có trần":')
open(k,'w',encoding='utf-8',newline='\n').write(s)
