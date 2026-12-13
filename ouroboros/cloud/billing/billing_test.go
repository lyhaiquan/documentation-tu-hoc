package billing

import (
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func TestPriceOneCPUHour(t *testing.T) {
	todotest.Requires(t, "cloud/billing:Service.Price")
	s := &Service{Rates: Rates{PerCPUHour: 3600}}
	t0 := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	end := t0.Add(time.Hour)
	vnd, err := s.Price(UsageRecord{Kind: "instance", CPU: 1, Start: t0, End: &end}, t0, t0.AddDate(0, 1, 0))
	if err != nil || vnd != 3600 {
		t.Fatalf("1 CPU-giờ phải = 3600 VND, được %d (%v)", vnd, err)
	}
}
