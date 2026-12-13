package todotest

import "testing"

func TestScanFindsHollowAndWritten(t *testing.T) {
	// ctl/registry: New viết sẵn, Register còn trống (tới khi Quân viết).
	m, err := Hollow("ctl/registry:New")
	if err != nil || len(m) != 0 {
		t.Fatalf("New viết sẵn phải không trống: %v %v", m, err)
	}
	if _, err := Hollow("ctl/registry:KhongCo"); err == nil {
		t.Fatal("tên sai phải báo lỗi")
	}
	if _, err := Hollow("ctl/registry:Registry.Register"); err != nil {
		t.Fatal(err)
	}
}
