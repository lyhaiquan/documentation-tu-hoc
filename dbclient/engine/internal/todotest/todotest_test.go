package todotest

import "testing"

// Kiểm công cụ đo trên chính khung: tên sai phải báo lỗi; hàm trống phải được nhận ra.
func TestHollowNames(t *testing.T) {
	if _, err := Hollow("không-có-dấu-hai-chấm"); err == nil {
		t.Error("tên không có dạng thư mục:Hàm phải lỗi")
	}
	got, err := Hollow("edit:Plan", "edit:QuoteIdent")
	if err != nil {
		t.Fatal(err)
	}
	for _, g := range got {
		if g == "edit:QuoteIdent" {
			t.Error("QuoteIdent đã viết sẵn, không được tính là trống")
		}
	}
}
