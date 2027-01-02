package session

import "errors"

var (
	// ErrBusy khi phiên đang chạy một yêu cầu khác.
	ErrBusy = errors.New("session: đang chạy truy vấn khác")
	// ErrInTx khi đổi sang Auto lúc còn giao dịch mở.
	ErrInTx = errors.New("session: còn giao dịch mở, hãy Commit hoặc Rollback trước")
	// ErrClosed khi phiên đã đóng hoặc kết nối hỏng.
	ErrClosed = errors.New("session: phiên đã đóng")
)
