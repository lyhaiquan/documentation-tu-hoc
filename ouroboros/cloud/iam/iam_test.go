package iam

import (
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// Bảng quyết định — bắt đầu bằng vài ca, Quân bổ sung cho đủ 20.
func TestAuthorizeTable(t *testing.T) {
	todotest.Requires(t, "cloud/iam:Authorize")
	cases := []struct {
		role, action, reqProject string
		allow                    bool
	}{
		{"admin", "key.create", "p1", true},
		{"member", "key.create", "p1", false},
		{"admin", "instance.delete", "p2", false}, // khác project
	}
	for _, c := range cases {
		err := Authorize(contracts.Principal{ProjectID: "p1", Role: c.role}, c.action, c.reqProject)
		if (err == nil) != c.allow {
			t.Errorf("%s %s %s: được phép=%v, kỳ vọng %v", c.role, c.action, c.reqProject, err == nil, c.allow)
		}
	}
}

func TestTokenRoundTrip(t *testing.T) {
	todotest.Requires(t, "cloud/iam:Service.IssueToken", "cloud/iam:Service.VerifyToken")
	s := NewService(nil, nil, []byte("test-secret"), 0)
	tok, err := s.IssueToken(contracts.Principal{UserID: "u1", ProjectID: "p1", Role: "admin"})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.VerifyToken(tok + "x"); err == nil {
		t.Fatal("token bị sửa vẫn được chấp nhận")
	}
}
