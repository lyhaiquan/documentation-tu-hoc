// grade chạy toàn bộ test rồi in bảng tiến độ: mỗi phần còn bao nhiêu hàm trống,
// bao nhiêu hàm đã có test, test nào Đạt, Chưa làm, Sai.
//
//	go run ./tools/grade                 # chạy mọi test, in bảng markdown
//	go run ./tools/grade -run Raft       # chỉ test có tên khớp
//	go run ./tools/grade -list           # chỉ in danh sách hàm trống, không chạy test
//	DBC_STRICT=1 go run ./tools/grade   # "Chưa làm" tính là Sai
//
// Mã thoát khác 0 chỉ khi có test Sai hoặc không biên dịch được. Test "Chưa làm"
// (hàm còn trống) không làm đỏ CI. Nếu có biến GITHUB_STEP_SUMMARY (GitHub
// Actions), bảng được ghi thêm vào đó để hiện ở trang tóm tắt của lần chạy.
//
// Công cụ này là thước đo, viết đầy đủ; không phải phần Quân tự viết.
package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strconv"
	"strings"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

const modPath = "github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine"

// Thứ tự các phần trong bảng.
var parts = []string{"pgwire", "driver", "catalog", "session", "edit", "store", "export", "api", "ouro", "cmd", "internal"}

type result struct {
	pkg, test string
	action    string // pass, fail, skip
	output    strings.Builder
}

type hollowFn struct {
	name string // "dist/raft:Node.Run"
	file string
	line int
}

func main() {
	run := flag.String("run", "", "chỉ chạy test có tên khớp biểu thức này (như go test -run)")
	list := flag.Bool("list", false, "chỉ in danh sách hàm còn trống rồi thoát")
	pkgs := flag.String("pkgs", "./...", "gói cần chạy")
	timeout := flag.String("timeout", "20m", "timeout cho go test")
	flag.Parse()

	hollow, err := scanHollow(".")
	if err != nil {
		fatal(err)
	}
	required, err := scanRequires(".")
	if err != nil {
		fatal(err)
	}
	if *list {
		for _, h := range hollow {
			mark := " "
			if required[h.name] {
				mark = "✓"
			}
			fmt.Printf("%s %-50s %s:%d\n", mark, h.name, h.file, h.line)
		}
		fmt.Printf("\n%d hàm còn trống, %d hàm đã có test (✓)\n", len(hollow), countCovered(hollow, required))
		return
	}

	args := []string{"test", "-json", "-count=1", "-timeout", *timeout}
	if *run != "" {
		args = append(args, "-run", *run)
	}
	args = append(args, *pkgs)
	cmd := exec.Command("go", args...)
	cmd.Stderr = os.Stderr
	out, _ := cmd.StdoutPipe()
	if err := cmd.Start(); err != nil {
		fatal(err)
	}
	results, buildFail := parseJSON(out)
	_ = cmd.Wait() // mã thoát của go test: tự tính lại từ kết quả

	var md bytes.Buffer
	report(&md, hollow, required, results, buildFail)
	os.Stdout.Write(md.Bytes())
	if p := os.Getenv("GITHUB_STEP_SUMMARY"); p != "" {
		if f, err := os.OpenFile(p, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644); err == nil {
			f.Write(md.Bytes())
			f.Close()
		}
	}
	for _, r := range results {
		if r.action == "fail" {
			os.Exit(1)
		}
	}
	if len(buildFail) > 0 {
		os.Exit(1)
	}
}

func fatal(err error) {
	fmt.Fprintln(os.Stderr, "grade:", err)
	os.Exit(2)
}

// parseJSON đọc luồng `go test -json`. Chỉ giữ kết quả của test lá (test không có
// subtest), để một test cha có 5 subtest không bị đếm 6 lần.
func parseJSON(r io.Reader) ([]*result, []string) {
	type ev struct {
		Action, Package, Test, Output string
	}
	byKey := map[string]*result{}
	var order []string
	parents := map[string]bool{}
	pkgOut := map[string]*strings.Builder{}
	pkgFailed := map[string]bool{}
	pkgHasTest := map[string]bool{}
	sc := bufio.NewScanner(r)
	sc.Buffer(make([]byte, 1<<20), 1<<24)
	for sc.Scan() {
		var e ev
		if json.Unmarshal(sc.Bytes(), &e) != nil {
			continue
		}
		if e.Test == "" {
			switch e.Action {
			case "output":
				b := pkgOut[e.Package]
				if b == nil {
					b = &strings.Builder{}
					pkgOut[e.Package] = b
				}
				b.WriteString(e.Output)
			case "fail":
				pkgFailed[e.Package] = true
			}
			continue
		}
		pkgHasTest[e.Package] = true
		if i := strings.LastIndex(e.Test, "/"); i >= 0 {
			parents[e.Package+" "+e.Test[:i]] = true
		}
		k := e.Package + " " + e.Test
		res := byKey[k]
		if res == nil {
			res = &result{pkg: e.Package, test: e.Test}
			byKey[k] = res
			order = append(order, k)
		}
		switch e.Action {
		case "output":
			res.output.WriteString(e.Output)
		case "pass", "fail", "skip":
			res.action = e.Action
		}
	}
	var out []*result
	for _, k := range order {
		if parents[k] {
			continue
		}
		out = append(out, byKey[k])
	}
	// Gói FAIL mà không có test nào báo kết quả: hỏng lúc build hoặc lúc khởi động
	// (panic trong init, TestMain…).
	var bf []string
	for p := range pkgFailed {
		if pkgHasTest[p] {
			continue
		}
		txt := ""
		if b := pkgOut[p]; b != nil {
			txt = b.String()
		}
		bf = append(bf, p+"\n"+lastLines(txt, 15))
	}
	sort.Strings(bf)
	return out, bf
}

func partOf(pkg string) string {
	rel := strings.TrimPrefix(strings.TrimPrefix(pkg, modPath), "/")
	p, _, _ := strings.Cut(rel, "/")
	return p
}

func partOfName(name string) string {
	dir, _, _ := strings.Cut(name, ":")
	p, _, _ := strings.Cut(dir, "/")
	return p
}

func pendingOut(s string) bool {
	return strings.Contains(s, todotest.Prefix) || strings.Contains(s, "TODO(Quân)")
}

type row struct {
	hollow, covered, pass, pending, fail, skip int
}

func report(w io.Writer, hollow []hollowFn, required map[string]bool, rs []*result, buildFail []string) {
	rows := map[string]*row{}
	get := func(p string) *row {
		if rows[p] == nil {
			rows[p] = &row{}
		}
		return rows[p]
	}
	for _, h := range hollow {
		r := get(partOfName(h.name))
		r.hollow++
		if required[h.name] {
			r.covered++
		}
	}
	var fails []*result
	for _, res := range rs {
		r := get(partOf(res.pkg))
		switch {
		case res.action == "pass":
			r.pass++
		case res.action == "fail" && pendingOut(res.output.String()) && os.Getenv("DBC_STRICT") == "1":
			r.pending++
			fails = append(fails, res)
		case res.action == "fail":
			r.fail++
			fails = append(fails, res)
		case res.action == "skip" && pendingOut(res.output.String()):
			r.pending++
		case res.action == "skip":
			r.skip++
		}
	}
	tot := row{}
	fmt.Fprintf(w, "## Tiến độ dbc-engine (Go)\n\n")
	fmt.Fprintf(w, "| Phần | Hàm còn trống | Hàm trống đã có test | Test Đạt | Chưa làm | Sai | Bỏ qua |\n")
	fmt.Fprintf(w, "|---|---:|---:|---:|---:|---:|---:|\n")
	names := append([]string{}, parts...)
	for p := range rows {
		if !contains(names, p) {
			names = append(names, p)
		}
	}
	for _, p := range names {
		r := rows[p]
		if r == nil {
			continue
		}
		fmt.Fprintf(w, "| `%s/` | %d | %d | %d | %d | %s | %d |\n", p, r.hollow, r.covered, r.pass, r.pending, redIf(r.fail), r.skip)
		tot.hollow += r.hollow
		tot.covered += r.covered
		tot.pass += r.pass
		tot.pending += r.pending
		tot.fail += r.fail
		tot.skip += r.skip
	}
	fmt.Fprintf(w, "| **Tổng** | **%d** | **%d** | **%d** | **%d** | **%s** | **%d** |\n\n", tot.hollow, tot.covered, tot.pass, tot.pending, redIf(tot.fail), tot.skip)
	fmt.Fprintf(w, "Chưa làm = test đo hàm còn trống (không làm đỏ CI). Sai = hàm đã viết mà test không qua. Bỏ qua = test cần bật riêng (ví dụ DBC_PG_DSN).\n\n")

	if len(buildFail) > 0 {
		fmt.Fprintf(w, "### Không biên dịch được\n\n")
		for _, b := range buildFail {
			fmt.Fprintf(w, "```\n%s\n```\n", b)
		}
	}
	if len(fails) > 0 {
		fmt.Fprintf(w, "### Test sai\n\n")
		for _, f := range fails {
			fmt.Fprintf(w, "- `%s` %s\n\n```\n%s\n```\n", strings.TrimPrefix(f.pkg, modPath+"/"), f.test, lastLines(f.output.String(), 12))
		}
	}
	var unc []hollowFn
	for _, h := range hollow {
		if !required[h.name] {
			unc = append(unc, h)
		}
	}
	if len(unc) > 0 {
		fmt.Fprintf(w, "<details><summary>%d hàm còn trống chưa có test nào đo (bấm để xem)</summary>\n\n", len(unc))
		for _, h := range unc {
			fmt.Fprintf(w, "- `%s` (%s:%d)\n", h.name, h.file, h.line)
		}
		fmt.Fprintf(w, "\n</details>\n")
	}
}

func redIf(n int) string {
	if n > 0 {
		return "🔴 " + strconv.Itoa(n)
	}
	return "0"
}

func contains(xs []string, x string) bool {
	for _, y := range xs {
		if y == x {
			return true
		}
	}
	return false
}

func lastLines(s string, n int) string {
	lines := strings.Split(strings.TrimRight(s, "\n"), "\n")
	if len(lines) > n {
		lines = lines[len(lines)-n:]
	}
	return strings.Join(lines, "\n")
}

func countCovered(h []hollowFn, req map[string]bool) int {
	n := 0
	for _, x := range h {
		if req[x.name] {
			n++
		}
	}
	return n
}

func skipDir(name string) bool {
	return name == ".git" || name == "bin" || name == "tools" || name == "docs" || name == "testdata"
}

// scanHollow liệt kê mọi hàm còn trống trong module (bỏ tools/).
func scanHollow(root string) ([]hollowFn, error) {
	var out []hollowFn
	err := filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			if path != root && skipDir(d.Name()) {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return nil
		}
		fset := token.NewFileSet()
		f, err := parser.ParseFile(fset, path, nil, parser.ParseComments)
		if err != nil {
			return err
		}
		dir := filepath.ToSlash(filepath.Dir(path))
		for _, decl := range f.Decls {
			fd, ok := decl.(*ast.FuncDecl)
			if !ok || fd.Body == nil || !todotest.IsHollow(f, fd) {
				continue
			}
			out = append(out, hollowFn{
				name: dir + ":" + todotest.FuncName(fd),
				file: filepath.ToSlash(path),
				line: fset.Position(fd.Pos()).Line,
			})
		}
		return nil
	})
	sort.Slice(out, func(i, j int) bool {
		pi, pj := indexOf(partOfName(out[i].name)), indexOf(partOfName(out[j].name))
		if pi != pj {
			return pi < pj
		}
		return out[i].name < out[j].name
	})
	return out, err
}

func indexOf(p string) int {
	for i, x := range parts {
		if x == p {
			return i
		}
	}
	return len(parts)
}

// scanRequires gom mọi chuỗi trong các lời gọi todotest.Requires(…) và
// cluster.Require(…) ở tệp _test.go: đó là các hàm đã có test đo.
func scanRequires(root string) (map[string]bool, error) {
	req := map[string]bool{}
	err := filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			if path != root && skipDir(d.Name()) && d.Name() != "testdata" {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(path, ".go") {
			return nil
		}
		fset := token.NewFileSet()
		f, err := parser.ParseFile(fset, path, nil, 0)
		if err != nil {
			return err
		}
		ast.Inspect(f, func(n ast.Node) bool {
			call, ok := n.(*ast.CallExpr)
			if !ok {
				return true
			}
			var name string
			switch fn := call.Fun.(type) {
			case *ast.SelectorExpr:
				name = fn.Sel.Name
			case *ast.Ident:
				name = fn.Name
			}
			if name != "Requires" {
				return true
			}
			for _, a := range call.Args {
				collectStrings(a, req)
			}
			return true
		})
		return nil
	})
	return req, err
}

// collectStrings lấy chuỗi hằng trực tiếp hoặc trong biến danh sách khai báo cùng
// tệp dạng []string{"a", "b"} được truyền kèm "...".
func collectStrings(e ast.Expr, req map[string]bool) {
	switch x := e.(type) {
	case *ast.BasicLit:
		if x.Kind == token.STRING {
			if s, err := strconv.Unquote(x.Value); err == nil && strings.Contains(s, ":") {
				req[s] = true
			}
		}
	case *ast.Ident:
		if x.Obj != nil {
			if vs, ok := x.Obj.Decl.(*ast.ValueSpec); ok {
				for _, v := range vs.Values {
					collectStrings(v, req)
				}
			}
		}
	case *ast.CompositeLit:
		for _, el := range x.Elts {
			collectStrings(el, req)
		}
	case *ast.CallExpr: // append(a, "x", …)
		for _, a := range x.Args {
			collectStrings(a, req)
		}
	}
}
