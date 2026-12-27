package edit

import (
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

func TestQuoteIdent(t *testing.T) {
	cases := map[string]string{"a": `"a"`, `Bảng "Hoa"`: `"Bảng ""Hoa"""`, "": `""`}
	for in, want := range cases {
		if got := QuoteIdent(in); got != want {
			t.Errorf("QuoteIdent(%q) = %s, muốn %s", in, got, want)
		}
	}
}

func v(s string) Val { return Val{Text: s} }

var null = Val{Null: true}

func TestPlan(t *testing.T) {
	todotest.Requires(t, "edit:Plan")
	got, err := Plan([]Change{
		{Op: OpUpdate, Schema: "public", Table: "users", Key: map[string]Val{"id": v("7")},
			Old: map[string]Val{"name": null}, New: map[string]Val{"name": v("An")}},
		{Op: OpInsert, Schema: "app", Table: "Bảng", New: map[string]Val{"b": v("2"), "a": v("1")}},
		{Op: OpDelete, Schema: "public", Table: "users", Key: map[string]Val{"id": v("9")}},
	})
	if err != nil {
		t.Fatal(err)
	}
	want := []string{
		`UPDATE "public"."users" SET "name"=$1 WHERE "id"=$2 AND "name" IS NOT DISTINCT FROM $3`,
		`INSERT INTO "app"."Bảng" ("a","b") VALUES ($1,$2)`,
		`DELETE FROM "public"."users" WHERE "id"=$1`,
	}
	if len(got) != len(want) {
		t.Fatalf("được %d câu, muốn %d", len(got), len(want))
	}
	for i := range want {
		if got[i].SQL != want[i] {
			t.Errorf("câu %d:\n được %s\n muốn %s", i, got[i].SQL, want[i])
		}
	}
	if a := got[0].Args; len(a) != 3 || a[0].Text != "An" || a[1].Text != "7" || !a[2].Null {
		t.Errorf("tham số UPDATE sai: %+v", a)
	}
}

func TestPlanRefusesNoKey(t *testing.T) {
	todotest.Requires(t, "edit:Plan")
	_, err := Plan([]Change{{Op: OpDelete, Schema: "public", Table: "log"}})
	if err == nil {
		t.Fatal("DELETE không có khóa phải bị từ chối")
	}
}

func BenchmarkPlan(b *testing.B) {
	todotest.Requires(b, "edit:Plan")
	cs := make([]Change, 1000)
	for i := range cs {
		cs[i] = Change{Op: OpUpdate, Schema: "public", Table: "t", Key: map[string]Val{"id": v("1")},
			Old: map[string]Val{"x": v("a")}, New: map[string]Val{"x": v("b")}}
	}
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		Plan(cs)
	}
}
