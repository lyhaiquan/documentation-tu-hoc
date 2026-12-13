package ouro

import "errors"

var (
	ErrUnauthorized = errors.New("ouro: chưa đăng nhập hoặc token hết hạn")
	ErrExists       = errors.New("ouro: database cùng tên đã có")
	ErrNotReady     = errors.New("ouro: database chưa sẵn sàng")
)
