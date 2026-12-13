package compute

import (
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func TestTransitionTable(t *testing.T) {
	todotest.Requires(t, "cloud/compute:Transition")
	cases := []struct {
		from, to State
		ok       bool
	}{
		{Pending, Running, true},
		{Pending, Failed, true},
		{Stopped, Running, false},
		{Failed, Running, false},
	}
	for _, c := range cases {
		err := Transition(c.from, c.to)
		if (err == nil) != c.ok {
			t.Errorf("%s→%s: hợp lệ=%v, kỳ vọng %v", c.from, c.to, err == nil, c.ok)
		}
	}
}

// TODO(Quân): viết Repo trong bộ nhớ (map + mutex, InTx sao chép map để rollback
// được) rồi thêm TestSagaCompensates dùng fakes.Runtime{FailCreate: true}.
