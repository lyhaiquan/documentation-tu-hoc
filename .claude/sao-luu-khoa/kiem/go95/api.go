package main
import ("context";"net/http";"sync/atomic";"time")
type Job struct{ Phone string; Deadline time.Time }
type Sender interface{ Send(context.Context, string) error }
var jobs = make(chan Job, 1000)                        // trần: 100 việc/s × 10 s
var expired, failed atomic.Int64                       // xuất ra metric

func sendOTP(w http.ResponseWriter, r *http.Request) {
    job := Job{Phone: r.FormValue("phone"), Deadline: time.Now().Add(60 * time.Second)}
    select {
    case jobs <- job:
        w.WriteHeader(http.StatusAccepted)
    default:                                           // đầy: không chờ, báo ngay
        w.Header().Set("Retry-After", "5")
        http.Error(w, "đang quá tải, thử lại sau", http.StatusServiceUnavailable)
    }
}

func worker(sms Sender) {                              // chạy 10 goroutine như thế này
    for job := range jobs {
        if !time.Now().Before(job.Deadline) {          // quá hạn: bỏ, không tốn tiền SMS
            expired.Add(1)
            continue
        }
        ctx, cancel := context.WithDeadline(context.Background(), job.Deadline)
        if err := sms.Send(ctx, job.Phone); err != nil {
            failed.Add(1)
        }
        cancel()
    }
}
func main() {}
