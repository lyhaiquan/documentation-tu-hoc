// Package contracts là hợp đồng giữa các service: interface xuống nền và kiểu sự
// kiện. Mọi service chỉ import package này, KHÔNG import package của service khác.
//
// ĐÃ CHỐT (13/12/2026): gọi giữa các service bằng JSON qua HTTP trước. Khi giao
// diện của Quota đã ổn định thì đổi phần gọi nội bộ (QuotaClient) sang gRPC: thêm
// quota.proto, protoc và google.golang.org/grpc. Compute không phải sửa vì chỉ
// thấy interface. API cho người dùng (qua Gateway) luôn là JSON.
package contracts

import (
	"context"
	"errors"
	"io"
	"time"
)

// Lỗi chung, các service map sang mã HTTP trong httpx.
var (
	ErrNotFound      = errors.New("không tìm thấy")
	ErrConflict      = errors.New("xung đột")
	ErrForbidden     = errors.New("không có quyền")
	ErrUnauthorized  = errors.New("chưa xác thực")
	ErrQuotaExceeded = errors.New("vượt hạn mức")
	ErrInvalid       = errors.New("dữ liệu không hợp lệ")
	ErrUnavailable   = errors.New("dịch vụ tạm không sẵn sàng")
)

// ───────────────────────── Interface xuống nền ─────────────────────────

// ContainerSpec là thứ Compute API xin Runtime tạo.
type ContainerSpec struct {
	InstanceID string // dùng làm khóa idempotent: Create hai lần cùng ID = một container
	ProjectID  string
	Image      string
	CPU        float64
	MemoryMB   int64
}

// ContainerInfo là trạng thái Runtime báo lại.
type ContainerInfo struct {
	InstanceID string
	Running    bool
	IP         string
}

// Runtime: hôm nay Docker Engine API (adapters/docker), sau Phase 6 là run/.
type Runtime interface {
	Create(ctx context.Context, spec ContainerSpec) (ContainerInfo, error)
	Delete(ctx context.Context, instanceID string) error
	Inspect(ctx context.Context, instanceID string) (ContainerInfo, error)
}

// BlobBackend giữ byte của object: hôm nay file local, sau Phase 2 là store/.
type BlobBackend interface {
	Put(ctx context.Context, key string, r io.Reader) (size int64, sha256 string, err error)
	Get(ctx context.Context, key string) (io.ReadCloser, error)
	Delete(ctx context.Context, key string) error
}

// EventBus: ĐÃ CHỐT Kafka một node (adapters/kafka, chưa viết); máy yếu thì NATS
// JetStream. Test dùng fakes.Bus. Sau Phase 5 có thể thay bằng log tự viết trên dist/.
// Giao hàng ÍT NHẤT MỘT LẦN — consumer phải idempotent.
type EventBus interface {
	Publish(ctx context.Context, e Event) error
	// Subscribe gọi h cho mỗi sự kiện của topic; h trả lỗi thì sự kiện được giao lại.
	Subscribe(topic string, group string, h func(context.Context, Event) error) (cancel func(), err error)
}

// ───────────────────────── Sự kiện ─────────────────────────

// Event là phong bì chung. Payload là JSON của một trong các struct bên dưới.
type Event struct {
	ID          string // duy nhất toàn cục — consumer dùng để khử trùng
	Topic       string // ví dụ "compute.instance"
	Type        string // ví dụ "InstanceStarted"
	AggregateID string // ví dụ instance_id — giữ thứ tự theo khóa này
	OccurredAt  time.Time
	Payload     []byte
}

const (
	TopicInstance = "compute.instance"
	TopicObject   = "object.object"
	TopicProject  = "iam.project"
	TopicInvoice  = "billing.invoice"
	TopicQuota    = "quota.quota"
)

// Các payload (SPEC, bảng "Sáu service" cột "Sự kiện phát ra").
type (
	ProjectCreated struct {
		ProjectID, OwnerID, Name string
	}
	KeyRevoked struct {
		ProjectID, KeyID string
	}
	InstanceRequested struct {
		InstanceID, ProjectID, Image string
		CPU                          float64
		MemoryMB                     int64
	}
	InstanceStarted struct {
		InstanceID, ProjectID, IP string
		CPU                       float64
		MemoryMB                  int64
		At                        time.Time
	}
	InstanceFailed struct {
		InstanceID, ProjectID, Reason string
	}
	InstanceStopped struct {
		InstanceID, ProjectID string
		At                    time.Time
	}
	ObjectStored struct {
		ProjectID, Bucket, Key string
		Size                   int64
	}
	ObjectDeleted struct {
		ProjectID, Bucket, Key string
		Size                   int64
	}
	QuotaExceeded struct {
		ProjectID, Resource string
	}
	InvoiceIssued struct {
		InvoiceID, ProjectID, Period string
		TotalVND                     int64
	}
)

// ───────────────────────── Gọi đồng bộ giữa service ─────────────────────────

// QuotaClient là cách Compute/Object gọi Quota. Hôm nay JSON qua HTTP, sau đổi
// sang gRPC Reserve/Release/Get (xem ghi chú đầu tệp).
type QuotaClient interface {
	Reserve(ctx context.Context, r Reservation) error
	Release(ctx context.Context, reservationID string) error
}

// Reservation giữ chỗ tài nguyên. ID do bên gọi đặt (thường = instance_id) để
// Reserve gọi lại nhiều lần vẫn chỉ giữ một lần.
type Reservation struct {
	ID        string
	ProjectID string
	CPU       float64
	MemoryMB  int64
	Instances int
	StorageMB int64
}

// Principal là "ai đang gọi" sau khi Gateway/IAM xác thực, đi kèm context.
type Principal struct {
	UserID    string
	ProjectID string
	Role      string // "admin" | "member"
	KeyID     string // nếu gọi bằng khóa API
}

// AuthClient là cách Gateway hỏi IAM "token này là ai".
type AuthClient interface {
	Authenticate(ctx context.Context, bearer string) (Principal, error)
}
