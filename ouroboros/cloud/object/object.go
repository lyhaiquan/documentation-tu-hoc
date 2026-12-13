// Package object là Object API: lưu tệp theo bucket/khóa, giống S3 thu nhỏ.
//
// API (SPEC): PUT/GET/DELETE /v1/buckets/{b}/objects/{k}. Nội dung tệp đi qua
// BlobBackend (localblob hôm nay, ouro-store sau này); DB riêng chỉ giữ metadata.
// Sự kiện: ObjectStored, ObjectDeleted (Billing tính GB-giờ, Quota trừ dung lượng).
package object

import (
	"context"
	"io"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Meta là metadata một object.
type Meta struct {
	ProjectID, Bucket, Key string
	BlobKey                string // khóa thật trong BlobBackend (khác Key người dùng)
	Size                   int64
	SHA256                 string
	ContentType            string
	Created                time.Time
}

// Repo là DB metadata (+ outbox, như compute.Repo).
type Repo interface {
	Put(ctx context.Context, m Meta, events ...contracts.Event) error // ghi meta + outbox, một tx
	Get(ctx context.Context, projectID, bucket, key string) (Meta, error)
	Delete(ctx context.Context, projectID, bucket, key string, events ...contracts.Event) (Meta, error)
}

type Service struct {
	Repo    Repo
	Blobs   contracts.BlobBackend
	Quota   contracts.QuotaClient
	MaxSize int64 // giới hạn một object, ví dụ 100 MiB
	Secret  []byte
	Now     func() time.Time
	NewID   func() string
}

// PutObject nhận luồng dữ liệu và lưu.
//
// TODO(Quân): PutObject
//
// Làm gì: kiểm tên bucket/khóa (độ dài, ký tự, không "..") → ErrInvalid; bọc r
// bằng io.LimitReader(MaxSize+1) để biết quá cỡ; Quota.Reserve dung lượng; ghi blob
// dưới BlobKey MỚI (không ghi đè blob cũ); Repo.Put meta + ObjectStored; nếu ghi
// đè khóa cũ thì xóa blob cũ SAU khi meta mới đã commit.
//
// Luồng: client ─▶ Gateway (stream, không đọc hết vào RAM) ─▶ đây ─▶ BlobBackend
// (đĩa) ─▶ DB meta ─▶ outbox ─▶ Billing/Quota.
//
// Lỗi phải bắt: client ngắt giữa chừng → blob dở dang (ghi vào tệp tạm, chỉ đổi
// tên khi xong: rename là nguyên tử); blob ghi xong mà DB lỗi → blob mồ côi (cần
// tác vụ dọn rác); hai PUT cùng khóa đồng thời (ai thắng? last-writer-wins theo
// thời điểm commit meta); khóa "../../etc/passwd".
//
// Hiệu năng: throughput MB/s với tệp 1 MB và 100 MB; RAM của tiến trình không được
// tăng theo cỡ tệp (đo bằng pprof heap). Mục tiêu: gần tốc độ ghi đĩa.
//
// Đọc: TLPI Ch5 (File I/O: rename, O_TMPFILE), Ch13 (File I/O buffering, fsync);
// Database Internals Ch1–2 (vì sao tách metadata và dữ liệu lớn); DDIA Ch3; tài
// liệu Amazon S3 "consistency model".
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không đọc toàn bộ thân request vào []byte rồi mới ghi?
//     Đáp:
//  2. [bug] Ghi blob ở đường dẫn = bucket/key trực tiếp: liệt kê ít nhất ba kiểu
//     hỏng (ghi đè đang đọc, path traversal, tên quá dài).
//     Đáp:
//  3. [phương pháp] Viết test tiêm lỗi: BlobBackend.Put thành công, Repo.Put lỗi →
//     kiểm quota đã nhả và có cách tìm blob mồ côi.
//     Đáp:
func (s *Service) PutObject(ctx context.Context, p contracts.Principal, bucket, key, contentType string, r io.Reader) (Meta, error) {
	return Meta{}, todo.ErrNotImplemented // TODO(Quân)
}

// GetObject trả meta và luồng đọc. Người gọi phải Close.
//
// TODO(Quân): GetObject — hỗ trợ header Range (HTTP: The Definitive Guide Ch15
// Range requests) là phần làm thêm.
func (s *Service) GetObject(ctx context.Context, p contracts.Principal, bucket, key string) (Meta, io.ReadCloser, error) {
	return Meta{}, nil, todo.ErrNotImplemented // TODO(Quân)
}

// Presign tạo URL tải có hạn, ký HMAC (bucket, key, exp) để chia sẻ không cần token.
//
// TODO(Quân): Presign / VerifyPresigned
//
// Câu hỏi:
//  1. [bug] Ký chỉ (key, exp) mà quên projectID và bucket → URL của project A mở
//     được tệp cùng tên của project B. Test nào bắt?
//     Đáp:
func (s *Service) Presign(p contracts.Principal, bucket, key string, ttl time.Duration) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}
