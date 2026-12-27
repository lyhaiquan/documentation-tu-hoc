// Package httpx gom vài tiện ích JSON/HTTP dùng chung. Viết sẵn vì không phải lõi.
package httpx

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// MaxBody giới hạn thân request JSON (chống gửi 1 GB JSON).
const MaxBody = 1 << 20

// ReadJSON giải mã thân request vào v, từ chối trường lạ.
func ReadJSON(r *http.Request, v any) error {
	dec := json.NewDecoder(http.MaxBytesReader(nil, r.Body, MaxBody))
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil {
		return errors.Join(contracts.ErrInvalid, err)
	}
	return nil
}

// WriteJSON ghi v với mã status.
func WriteJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// WriteError map lỗi sang mã HTTP. Lỗi không nhận ra → 500, không lộ chi tiết.
func WriteError(w http.ResponseWriter, err error) {
	status := http.StatusInternalServerError
	switch {
	case errors.Is(err, contracts.ErrInvalid):
		status = http.StatusBadRequest
	case errors.Is(err, contracts.ErrUnauthorized):
		status = http.StatusUnauthorized
	case errors.Is(err, contracts.ErrForbidden):
		status = http.StatusForbidden
	case errors.Is(err, contracts.ErrNotFound):
		status = http.StatusNotFound
	case errors.Is(err, contracts.ErrConflict):
		status = http.StatusConflict
	case errors.Is(err, contracts.ErrQuotaExceeded):
		status = http.StatusTooManyRequests
	case errors.Is(err, contracts.ErrUnavailable):
		status = http.StatusServiceUnavailable
	case errors.Is(err, todo.ErrNotImplemented):
		status = http.StatusNotImplemented
	}
	msg := http.StatusText(status)
	if status < 500 || status == http.StatusNotImplemented {
		msg = err.Error()
	}
	WriteJSON(w, status, map[string]string{"error": msg})
}
