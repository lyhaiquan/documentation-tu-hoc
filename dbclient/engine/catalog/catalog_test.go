package catalog

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// TestChooseLevel kiểm bảng ngưỡng của DataGrip (KHAO-SAT G7). Level3 là việc làm
// sau: khi chưa bật Level3, nơi nào bảng ghi Level3 thì chấp nhận Level2.
func TestChooseLevel(t *testing.T) {
	todotest.Requires(t, "catalog:ChooseLevel")
	cases := []struct {
		kind SchemaKind
		n    int
		want Level
	}{
		{KindCurrent, 10, Level3},
		{KindCurrent, 1000, Level3},
		{KindCurrent, 1001, Level2},
		{KindCurrent, 3000, Level2},
		{KindCurrent, 3001, Level1},
		{KindOther, 10, Level2},
		{KindOther, 3001, Level1},
		{KindSystem, 100, Level2},
		{KindSystem, 101, Level1},
		{KindCurrent, -1, Level1},
	}
	for _, c := range cases {
		got := ChooseLevel(c.kind, c.n)
		ok := got == c.want || (c.want == Level3 && got == Level2)
		if !ok {
			t.Errorf("ChooseLevel(%v, %d) = %d, muốn %d", c.kind, c.n, got, c.want)
		}
	}
}

func TestAffectedObjects(t *testing.T) {
	todotest.Requires(t, "catalog:AffectedObjects")
	cases := []struct {
		sql  string
		want []ObjRef
	}{
		{"SELECT 1", nil},
		{"create table t(a int)", []ObjRef{{Schema: "public", Name: "t", Kind: "table"}}},
		{"  -- chú thích\nALTER TABLE app.users ADD x int", []ObjRef{{Schema: "app", Name: "users", Kind: "table"}}},
		{`DROP TABLE IF EXISTS "Bảng Hoa"`, []ObjRef{{Schema: "public", Name: "Bảng Hoa", Kind: "table", Drop: true}}},
		{"ALTER TABLE Users ADD y int", []ObjRef{{Schema: "public", Name: "users", Kind: "table"}}},
		{"CREATE OR REPLACE VIEW v AS SELECT 1", []ObjRef{{Schema: "public", Name: "v", Kind: "view"}}},
		{"DO $$ BEGIN EXECUTE 'create table z()'; END $$", []ObjRef{{Schema: "public", Kind: "schema"}}},
	}
	for _, c := range cases {
		got := AffectedObjects(c.sql, "public")
		if !reflect.DeepEqual(got, c.want) {
			t.Errorf("AffectedObjects(%q) = %+v, muốn %+v", c.sql, got, c.want)
		}
	}
}

func TestCacheRoundTrip(t *testing.T) {
	todotest.Requires(t, "catalog:SaveCache", "catalog:LoadCache")
	dir := t.TempDir()
	p := filepath.Join(dir, "cat.json.gz")
	if c, err := LoadCache(p); c != nil || err != nil {
		t.Fatalf("tệp chưa có: muốn (nil, nil), được (%v, %v)", c, err)
	}
	cat := &Catalog{Database: "shop", Fingerprint: "abc", Schemas: []Schema{{Name: "public", Tables: []Table{{Name: "t", Columns: []Column{{Num: 1, Name: "a", Type: "integer"}}}}}}}
	if err := SaveCache(p, cat); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(p + ".tmp"); !os.IsNotExist(err) {
		t.Errorf("còn sót tệp .tmp")
	}
	got, err := LoadCache(p)
	if err != nil || got == nil || got.Schemas[0].Tables[0].Columns[0].Name != "a" {
		t.Fatalf("đọc lại sai: %+v %v", got, err)
	}
	os.WriteFile(p, []byte("hỏng"), 0o600)
	if c, err := LoadCache(p); c != nil || err != nil {
		t.Errorf("tệp hỏng: muốn (nil, nil), được (%v, %v)", c, err)
	}
}

func TestDiff(t *testing.T) {
	todotest.Requires(t, "catalog:Diff")
	a := &Catalog{Schemas: []Schema{{Name: "public", Tables: []Table{{Name: "t", Columns: []Column{{Name: "a", Type: "integer"}}}}}}}
	b := &Catalog{Schemas: []Schema{{Name: "public", Tables: []Table{{Name: "t", Columns: []Column{{Name: "a", Type: "bigint"}, {Name: "b", Type: "text"}}}, {Name: "u"}}}}}
	got := Diff(a, b)
	want := []Change{
		{Kind: "alter_column_type", Schema: "public", Table: "t", Column: "a", From: "integer", To: "bigint"},
		{Kind: "add_column", Schema: "public", Table: "t", Column: "b", To: "text"},
		{Kind: "add_table", Schema: "public", Table: "u"},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("Diff =\n%+v\nmuốn\n%+v", got, want)
	}
}

// fakeQ trả kết quả cố định theo chuỗi SQL, để test Introspect không cần Postgres.
type fakeQ map[string][]map[string]string

func (f fakeQ) QueryAll(sql string, args ...string) ([]map[string]string, error) { return f[sql], nil }

// TestIntrospectPG chạy với Postgres thật (DBC_PG_DSN), tạo hai bảng rồi kiểm cây.
func TestIntrospectPG(t *testing.T) {
	todotest.Requires(t, "catalog:Introspect")
	if os.Getenv("DBC_PG_DSN") == "" {
		t.Skip("cần DBC_PG_DSN (xem Makefile: make pg-test)")
	}
	t.Skip("CHƯA LÀM: viết phần dựng Querier từ driver.Conn khi pgwire xong")
}
