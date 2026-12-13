// Package todotest giúp test biết hàm mình đo đã được viết chưa, để test của hàm
// còn trống báo "CHƯA LÀM" chứ không báo "SAI" và không làm đỏ cả bộ test.
//
//	func TestReElection(t *testing.T) {
//		todotest.Requires(t, "dist/raft:Node.Run", "dist/raft:Node.startElection")
//		… phần kiểm tra thật …
//	}
//
// Requires đọc mã nguồn: hàm nào trong thân còn dòng kết thúc bằng "// TODO(Quân)"
// thì coi là chưa viết. Có hàm chưa viết → test SKIP với thông báo bắt đầu bằng
// "CHƯA LÀM:". Viết xong mọi hàm trong danh sách → test chạy thật và chấm đúng sai.
//
// Chế độ nghiêm (biến môi trường OURO_STRICT=1, lệnh `make test-strict`): mọi
// "CHƯA LÀM" thành FAIL, để thấy rõ còn bao nhiêu việc.
//
// Tên hàm viết dạng "<thư mục so với gốc module>:<Kiểu.>Tên", ví dụ
// "store:Open", "dist/raft:Node.HandleRequestVote", "dist/raft/memnet:Network.deliver".
// Công cụ tools/grade đọc chính các chuỗi này để biết hàm nào đã có test.
//
// Gói này là thước đo, viết đầy đủ; không phải phần Quân tự viết.
package todotest

import (
	"errors"
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Prefix mở đầu mọi thông báo "chưa làm"; tools/grade tìm chuỗi này.
const Prefix = "CHƯA LÀM:"

// Strict cho biết đang chạy chế độ nghiêm (OURO_STRICT=1).
func Strict() bool { return os.Getenv("OURO_STRICT") == "1" }

// Pending đánh dấu test chưa chạy được vì phần cần đo còn trống.
func Pending(tb testing.TB, why string) {
	tb.Helper()
	msg := Prefix + " " + why
	if Strict() {
		tb.Fatal(msg)
	}
	tb.Skip(msg)
}

// SkipIfNotImpl như todo.SkipIfNotImpl nhưng theo chế độ nghiêm.
func SkipIfNotImpl(tb testing.TB, err error) {
	tb.Helper()
	if errors.Is(err, todo.ErrNotImplemented) {
		Pending(tb, "hàm còn trống — TODO(Quân)")
	}
}

// Requires cho test chạy tiếp chỉ khi mọi hàm trong names đã được viết.
func Requires(tb testing.TB, names ...string) {
	tb.Helper()
	missing, err := Hollow(names...)
	if err != nil {
		tb.Fatalf("todotest: %v", err)
	}
	if len(missing) > 0 {
		Pending(tb, "cần viết "+strings.Join(missing, ", "))
	}
}

// Hollow trả những tên trong names mà hàm vẫn còn trống. Tên không tìm thấy là lỗi
// (gõ sai tên trong test thì phải biết ngay).
func Hollow(names ...string) ([]string, error) {
	root, err := moduleRoot()
	if err != nil {
		return nil, err
	}
	var out []string
	for _, n := range names {
		dir, fn, ok := strings.Cut(n, ":")
		if !ok {
			return nil, fmt.Errorf("tên %q phải có dạng thư mục:Hàm", n)
		}
		funcs, err := scanDir(filepath.Join(root, filepath.FromSlash(dir)))
		if err != nil {
			return nil, err
		}
		hollow, found := funcs[fn]
		if !found {
			return nil, fmt.Errorf("không có hàm %q trong %s", fn, dir)
		}
		if hollow {
			out = append(out, n)
		}
	}
	return out, nil
}

var (
	cacheMu sync.Mutex
	cache   = map[string]map[string]bool{}
)

// scanDir trả map "Kiểu.Tên" hoặc "Tên" → còn trống không, cho mọi hàm trong thư
// mục (bỏ tệp _test.go). Kết quả được nhớ lại trong một lần chạy test.
func scanDir(dir string) (map[string]bool, error) {
	cacheMu.Lock()
	defer cacheMu.Unlock()
	if m, ok := cache[dir]; ok {
		return m, nil
	}
	m, err := ScanDir(dir)
	if err != nil {
		return nil, err
	}
	cache[dir] = m
	return m, nil
}

// ScanDir phân tích các tệp .go (không phải _test.go) trong dir. Dùng chung với
// tools/grade.
func ScanDir(dir string) (map[string]bool, error) {
	fset := token.NewFileSet()
	ents, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	m := map[string]bool{}
	for _, e := range ents {
		name := e.Name()
		if e.IsDir() || !strings.HasSuffix(name, ".go") || strings.HasSuffix(name, "_test.go") {
			continue
		}
		f, err := parser.ParseFile(fset, filepath.Join(dir, name), nil, parser.ParseComments)
		if err != nil {
			return nil, err
		}
		for _, d := range f.Decls {
			fd, ok := d.(*ast.FuncDecl)
			if !ok || fd.Body == nil {
				continue
			}
			m[FuncName(fd)] = IsHollow(f, fd)
		}
	}
	return m, nil
}

// FuncName trả "Kiểu.Tên" cho method (bỏ dấu *), "Tên" cho hàm thường.
func FuncName(fd *ast.FuncDecl) string {
	if fd.Recv == nil || len(fd.Recv.List) == 0 {
		return fd.Name.Name
	}
	t := fd.Recv.List[0].Type
	for {
		switch x := t.(type) {
		case *ast.StarExpr:
			t = x.X
			continue
		case *ast.IndexExpr: // kiểu generic T[K]
			t = x.X
			continue
		case *ast.IndexListExpr:
			t = x.X
			continue
		case *ast.Ident:
			return x.Name + "." + fd.Name.Name
		}
		return fd.Name.Name
	}
}

// IsHollow: trong thân hàm có chú thích kết thúc bằng "TODO(Quân)".
func IsHollow(f *ast.File, fd *ast.FuncDecl) bool {
	for _, cg := range f.Comments {
		if cg.Pos() < fd.Body.Lbrace || cg.End() > fd.Body.Rbrace {
			continue
		}
		for _, c := range cg.List {
			if strings.HasSuffix(strings.TrimSpace(c.Text), "TODO(Quân)") {
				return true
			}
		}
	}
	return false
}

func moduleRoot() (string, error) {
	dir, err := os.Getwd()
	if err != nil {
		return "", err
	}
	for {
		if _, err := os.Stat(filepath.Join(dir, "go.mod")); err == nil {
			return dir, nil
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			return "", errors.New("không tìm thấy go.mod phía trên thư mục test")
		}
		dir = parent
	}
}

// Names sắp xếp và bỏ trùng, tiện cho thông báo.
func Names(xs []string) []string {
	m := map[string]bool{}
	for _, x := range xs {
		m[x] = true
	}
	out := make([]string, 0, len(m))
	for x := range m {
		out = append(out, x)
	}
	sort.Strings(out)
	return out
}
