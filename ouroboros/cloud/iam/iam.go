// Package iam quản tài khoản, project (tenant), khóa API và vai trò.
//
// API (SPEC): POST /v1/signup, /v1/login, /v1/projects, /v1/keys.
// Sự kiện: ProjectCreated, KeyRevoked. DB riêng: tài khoản, project, khóa.
package iam

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

type User struct {
	ID, Email    string
	PasswordHash []byte // KHÔNG BAO GIỜ lưu mật khẩu gốc
	Created      time.Time
}

type Project struct {
	ID, Name, OwnerID string
	Created           time.Time
}

type Membership struct {
	ProjectID, UserID, Role string // "admin" | "member"
}

// APIKey: chỉ lưu HASH của khóa; khóa gốc hiện cho người dùng đúng một lần lúc tạo.
type APIKey struct {
	ID, ProjectID string
	Hash          []byte
	Prefix        string // vài ký tự đầu để người dùng nhận ra khóa nào
	Revoked       bool
	Created       time.Time
}

// Repo là DB riêng của IAM. Bản BTL: PostgreSQL (adapters/postgres); test: bản
// trong bộ nhớ (Quân tự viết — nhỏ, dùng map + mutex).
type Repo interface {
	CreateUser(ctx context.Context, u User) error // email trùng → ErrConflict
	UserByEmail(ctx context.Context, email string) (User, error)
	CreateProject(ctx context.Context, p Project, owner Membership) error
	Membership(ctx context.Context, projectID, userID string) (Membership, error)
	CreateKey(ctx context.Context, k APIKey) error
	KeyByID(ctx context.Context, id string) (APIKey, error)
	RevokeKey(ctx context.Context, id string) error
}

// Service là logic IAM.
type Service struct {
	repo   Repo
	bus    contracts.EventBus
	secret []byte // khóa HMAC ký token; đọc từ biến môi trường, không commit
	ttl    time.Duration
	now    func() time.Time
}

// NewService viết sẵn.
func NewService(repo Repo, bus contracts.EventBus, secret []byte, ttl time.Duration) *Service {
	return &Service{repo: repo, bus: bus, secret: secret, ttl: ttl, now: time.Now}
}

// Signup tạo tài khoản.
//
// TODO(Quân): Signup
//
// Làm gì: chuẩn hóa email (trim, lowercase), kiểm định dạng và độ dài mật khẩu tối
// thiểu, hashPassword, repo.CreateUser.
//
// Lỗi phải bắt: email trùng → ErrConflict (nhưng thông báo lỗi có làm lộ "email này
// đã đăng ký" không? — user enumeration); mật khẩu 10 MB (giới hạn độ dài TRƯỚC khi
// hash, vì hash cố ý chậm).
//
// Đọc: Network Security (phần mật khẩu: salt, hash chậm, tấn công từ điển);
// OWASP Password Storage Cheat Sheet.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao lưu hash mà không lưu mật khẩu mã hóa (có thể giải mã)?
//     Đáp:
//  2. [bug] Hai request Signup cùng email tới cùng lúc: kiểm "email đã có chưa" rồi
//     mới INSERT → cả hai qua. Chặn bằng gì ở tầng DB?
//     Đáp:
//  3. [phương pháp] SHA-256(salt+mật khẩu) có đủ không? Vì sao cần hàm cố ý chậm
//     (bcrypt, scrypt, argon2id)? Thư viện chuẩn Go có cái nào? (giữ Go 1.22 thì cả
//     pbkdf2 lẫn argon2 đều lấy từ golang.org/x/crypto)
//     Đáp:
func (s *Service) Signup(ctx context.Context, email, password string) (User, error) {
	return User{}, todo.ErrNotImplemented // TODO(Quân)
}

// Login kiểm mật khẩu, trả token có hạn.
//
// TODO(Quân): Login
//
// Lỗi phải bắt: so sánh hash bằng bytes.Equal → lộ thời gian (timing attack), dùng
// crypto/subtle.ConstantTimeCompare; email không tồn tại trả lỗi NHANH hơn email
// đúng mật khẩu sai → lộ email nào có tài khoản (hash giả để thời gian bằng nhau).
//
// Câu hỏi:
//  1. [bug] Không giới hạn số lần Login sai → dò mật khẩu. Giới hạn theo IP hay
//     theo tài khoản? Mỗi cách bị lợi dụng ra sao?
//     Đáp:
func (s *Service) Login(ctx context.Context, email, password string) (token string, err error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// IssueToken / VerifyToken: token dạng <payload base64url>.<HMAC-SHA256 base64url>,
// payload gồm user, project, role, exp. (Giống JWT HS256 nhưng tự viết để hiểu.)
//
// TODO(Quân): IssueToken / VerifyToken
//
// Lỗi phải bắt: so chữ ký không constant-time; không kiểm exp; chấp nhận thuật toán
// "none" (lỗi kinh điển của thư viện JWT); token hết hạn đúng giây biên.
//
// Đọc: crypto/hmac trong thư viện chuẩn; RFC 7519 (JWT), RFC 7515 (JWS);
// Network Security (phần MAC, toàn vẹn thông điệp).
//
// Câu hỏi:
//  1. [luồng] Token ký bằng HMAC: ai kiểm được chữ ký? Muốn Gateway tự kiểm mà không
//     giữ secret thì cần gì (chữ ký bất đối xứng — Ed25519)?
//     Đáp:
//  2. [phương pháp] Đổi secret (key rotation) mà token cũ vẫn dùng được tới hết hạn:
//     thêm trường "kid" vào token thế nào?
//     Đáp:
func (s *Service) IssueToken(p contracts.Principal) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

func (s *Service) VerifyToken(token string) (contracts.Principal, error) {
	return contracts.Principal{}, todo.ErrNotImplemented // TODO(Quân)
}

// CreateProject tạo project, người tạo thành admin, phát ProjectCreated.
//
// TODO(Quân): CreateProject
//
// Câu hỏi:
//  1. [bug] Ghi DB thành công, Publish ProjectCreated lỗi → Quota không biết project
//     này để cấp hạn mức mặc định. Ở IAM có cần Outbox như Compute không?
//     Đáp:
func (s *Service) CreateProject(ctx context.Context, owner contracts.Principal, name string) (Project, error) {
	return Project{}, todo.ErrNotImplemented // TODO(Quân)
}

// CreateAPIKey sinh khóa ngẫu nhiên 32 byte (crypto/rand), lưu hash, trả khóa gốc
// đúng một lần. Định dạng gợi ý: "ouro_<keyID>_<bí mật>" để tra theo keyID.
//
// TODO(Quân): CreateAPIKey / RevokeAPIKey
//
// Câu hỏi:
//  1. [phương pháp] Khóa API ngẫu nhiên 256 bit thì hash bằng SHA-256 là đủ, không
//     cần hàm chậm như mật khẩu. Vì sao?
//     Đáp:
func (s *Service) CreateAPIKey(ctx context.Context, p contracts.Principal) (plain string, key APIKey, err error) {
	return "", APIKey{}, todo.ErrNotImplemented // TODO(Quân)
}

// Authenticate cài contracts.AuthClient cho Gateway: bearer có tiền tố "ouro_" là
// khóa API (tra DB), còn lại là token (VerifyToken).
//
// TODO(Quân): Authenticate
func (s *Service) Authenticate(ctx context.Context, bearer string) (contracts.Principal, error) {
	return contracts.Principal{}, todo.ErrNotImplemented // TODO(Quân)
}

// Authorize: bảng quyết định role × hành động.
//
// TODO(Quân): Authorize
//
// Làm gì: hành động như "instance.create", "instance.delete", "key.create",
// "project.delete", "invoice.read". admin làm được tất cả trong project của mình;
// member không tạo/xóa khóa, không xóa project. Mọi hành động phải trùng project.
//
// Đọc: Microservices Patterns Ch11 (authorization); bảng quyết định trong giáo
// trình kiểm thử của INT1416.
//
// Câu hỏi:
//  1. [phương pháp] Kiểm thử bảng quyết định (INT1416): 2 role × 5 hành động × (cùng/
//     khác project) = 20 ca. Viết test dạng bảng (table-driven) phủ đủ 20 ca.
//     Đáp:
//  2. [bug] Kiểm role nhưng quên kiểm projectID trong request khớp projectID của
//     Principal → admin project A xóa container của project B (IDOR). Test nào bắt?
//     Đáp:
func Authorize(p contracts.Principal, action, projectID string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// hashPassword / verifyPassword.
//
// ĐÃ CHỐT (13/12/2026): argon2id, golang.org/x/crypto/argon2 (hàm IDKey), mức OWASP
// tối thiểu m=19 MiB (19456 KiB), t=2, p=1; salt ngẫu nhiên 16 byte; khóa 32 byte.
// Lưu dạng chuỗi PHC: $argon2id$v=19$m=19456,t=2,p=1$<salt b64>$<hash b64> để sau
// này đổi tham số mà hash cũ vẫn kiểm được. Chưa thêm x/crypto vào go.mod.
// Nhớ giới hạn số lần băm chạy đồng thời (semaphore): 100 lần × 19 MiB ≈ 1,9 GB.
//
// TODO(Quân): hashPassword / verifyPassword — chọn thuật toán, ghi ADR vào docs/.
func hashPassword(pw string) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

func verifyPassword(hash []byte, pw string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
