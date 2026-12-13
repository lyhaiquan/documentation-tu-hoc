// Lệnh docsach sinh trang dbclient/docs/doc-sach.html từ chính các dòng "Đọc:"
// trong comment của những hàm còn để trống, để trang tra cứu và code luôn khớp nhau.
// Quét cả ba phần: engine/ (Go, đọc AST), app/ (Rust) và pool/ (C) (đọc theo dòng).
//
// Chạy từ dbclient/engine:  go run ./tools/docsach -root .. -o ../docs/doc-sach.html
// (hoặc make docs). Chép và chỉnh từ ouroboros/tools/docsach của nhánh
// khung-go-ouroboros.
//
// Trang sinh ra mở thẳng bằng trình duyệt, không cần server. Sơ đồ Mermaid lấy
// từ các tệp docs/*.md; có mạng thì vẽ thành hình, không có mạng thì hiện mã nguồn.
//
// Tệp này là công cụ phụ trợ, không thuộc phần Quân tự viết.
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"html"
	"log"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
)

const repoBlob = "https://github.com/lyhaiquan/documentation-tu-hoc/blob/khung-datagrip/dbclient/"

// Thứ tự các phần trên trang, theo SPEC.
var partOrder = []string{"engine", "app", "pool"}

var partName = map[string]string{
	"engine": "dbc-engine · Go (Quân viết)",
	"app":    "dbc-app · Rust (bạn viết)",
	"pool":   "dbc-pool · C (Quân viết, làm sau)",
}

// Ref là một dòng trích sách đã tách phần.
type Ref struct {
	Book   string `json:"book"`
	Where  string `json:"where"`
	Idea   string `json:"idea"`
	Unsure bool   `json:"unsure,omitempty"`
}

// Fn là một hàm (hoặc một gói) còn để trống.
type Fn struct {
	Part string `json:"part"`
	Pkg  string `json:"pkg"`
	Name string `json:"name"`
	File string `json:"file"`
	Line int    `json:"line"`
	Desc string `json:"desc"`
	Refs []Ref  `json:"refs"`
	Who  string `json:"who"` // "Quân" hoặc "Rust"
}

func main() {
	root := flag.String("root", "..", "thư mục dbclient")
	out := flag.String("o", "../docs/doc-sach.html", "tệp HTML đầu ra")
	flag.Parse()

	fns, err := collect(*root)
	if err != nil {
		log.Fatal(err)
	}
	diagrams, err := loadDiagrams(filepath.Join(*root, "docs"))
	if err != nil {
		log.Fatal(err)
	}
	page, err := render(fns, diagrams)
	if err != nil {
		log.Fatal(err)
	}
	if err := os.WriteFile(*out, page, 0o644); err != nil {
		log.Fatal(err)
	}
	refs := 0
	for _, f := range fns {
		refs += len(f.Refs)
	}
	fmt.Printf("docsach: %d mục, %d dòng trích sách, %d tệp sơ đồ → %s\n", len(fns), refs, len(diagrams), *out)
}

func collect(root string) ([]Fn, error) {
	var fns []Fn
	fset := token.NewFileSet()
	err := filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			switch d.Name() {
			case "tools", "bin", "docs", ".git", "target", "testdata", "fixtures", "tests", "build":
				return filepath.SkipDir
			}
			return nil
		}
		relp, _ := filepath.Rel(root, path)
		rel := filepath.ToSlash(relp)
		part := strings.SplitN(rel, "/", 2)[0]
		pkg := filepath.ToSlash(filepath.Dir(rel))
		switch {
		case strings.HasSuffix(path, ".rs"):
			got, err := collectLines(path, rel, part, pkg, "TODO(Rust)", "Rust")
			fns = append(fns, got...)
			return err
		case strings.HasSuffix(path, ".c") || strings.HasSuffix(path, ".h"):
			if strings.Contains(rel, "/test") {
				return nil
			}
			got, err := collectLines(path, rel, part, pkg, "TODO(Quân)", "Quân")
			fns = append(fns, got...)
			return err
		}
		if !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return nil
		}
		src, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		f, err := parser.ParseFile(fset, path, src, parser.ParseComments)
		if err != nil {
			return err
		}

		// Khối Đọc ở comment gói (ví dụ adapters/kafka/doc.go).
		if f.Doc != nil {
			if refs := parseRefs(f.Doc); len(refs) > 0 {
				fns = append(fns, Fn{Part: part, Pkg: pkg, Name: "(gói " + f.Name.Name + ")",
					File: rel, Line: fset.Position(f.Package).Line, Desc: firstPara(f.Doc), Refs: refs, Who: "Quân"})
			}
		}
		for _, decl := range f.Decls {
			fd, ok := decl.(*ast.FuncDecl)
			if !ok || fd.Body == nil || fd.Doc == nil {
				continue
			}
			body := src[fset.Position(fd.Body.Lbrace).Offset:fset.Position(fd.Body.Rbrace).Offset]
			if !bytes.Contains(body, []byte("// TODO(Quân)")) {
				continue
			}
			name := fd.Name.Name
			if fd.Recv != nil && len(fd.Recv.List) > 0 {
				name = recvName(fd.Recv.List[0].Type) + "." + name
			}
			fns = append(fns, Fn{Part: part, Pkg: pkg, Name: name, File: rel,
				Line: fset.Position(fd.Pos()).Line, Desc: firstPara(fd.Doc), Refs: parseRefs(fd.Doc), Who: "Quân"})
		}
		return nil
	})
	sort.SliceStable(fns, func(i, j int) bool {
		pi, pj := partIndex(fns[i].Part), partIndex(fns[j].Part)
		if pi != pj {
			return pi < pj
		}
		if fns[i].File != fns[j].File {
			return fns[i].File < fns[j].File
		}
		return fns[i].Line < fns[j].Line
	})
	return fns, err
}

func partIndex(p string) int {
	for i, x := range partOrder {
		if x == p {
			return i
		}
	}
	return len(partOrder)
}

func recvName(e ast.Expr) string {
	switch t := e.(type) {
	case *ast.StarExpr:
		return recvName(t.X)
	case *ast.IndexExpr:
		return recvName(t.X)
	case *ast.Ident:
		return t.Name
	}
	return "?"
}

// firstPara lấy đoạn đầu của comment, gộp thành một dòng.
func firstPara(cg *ast.CommentGroup) string {
	var parts []string
	for _, c := range cg.List {
		t := strings.TrimPrefix(c.Text, "//")
		if strings.TrimSpace(t) == "" {
			break
		}
		parts = append(parts, strings.TrimSpace(t))
	}
	return strings.Join(parts, " ")
}

// parseRefs đọc khối:
//
//	// Đọc:
//	//   - <sách>, <chương, mục> → <ý chính>.
//	//     <dòng nối>
func parseRefs(cg *ast.CommentGroup) []Ref {
	var items []string
	in := false
	for _, c := range cg.List {
		t := c.Text
		if !in {
			if strings.TrimSpace(t) == "// Đọc:" {
				in = true
			}
			continue
		}
		switch {
		case strings.HasPrefix(t, "//   - "):
			items = append(items, strings.TrimPrefix(t, "//   - "))
		case strings.HasPrefix(t, "//     ") && len(items) > 0:
			items[len(items)-1] += " " + strings.TrimSpace(strings.TrimPrefix(t, "//"))
		default:
			in = false
		}
	}
	refs := make([]Ref, 0, len(items))
	for _, it := range items {
		loc, idea, _ := strings.Cut(it, " → ")
		book, where := splitBook(loc)
		refs = append(refs, Ref{
			Book: book, Where: where, Idea: strings.TrimSuffix(strings.TrimSpace(idea), "."),
			Unsure: strings.Contains(it, "kiểm lại"),
		})
	}
	return refs
}

// splitBook tách ở dấu ", " đầu tiên nằm ngoài ngoặc đơn.
func splitBook(s string) (string, string) {
	depth := 0
	for i, r := range s {
		switch r {
		case '(':
			depth++
		case ')':
			depth--
		case ',':
			if depth == 0 && strings.HasPrefix(s[i:], ", ") {
				return s[:i], s[i+2:]
			}
		}
	}
	return s, ""
}

// Diagram là một tệp docs/*.md đã đổi sang HTML.
type Diagram struct {
	File  string
	Title string
	HTML  string
}

func loadDiagrams(dir string) ([]Diagram, error) {
	paths, err := filepath.Glob(filepath.Join(dir, "*.md"))
	if err != nil {
		return nil, err
	}
	// Trạng thái trước, rồi luồng, rồi CSDL; tệp khác xếp theo tên.
	rank := map[string]int{"so-do-trang-thai.md": 0, "so-do-luong.md": 1, "csdl.md": 2}
	sort.Slice(paths, func(i, j int) bool {
		ri, ok := rank[filepath.Base(paths[i])]
		if !ok {
			ri = len(rank)
		}
		rj, ok := rank[filepath.Base(paths[j])]
		if !ok {
			rj = len(rank)
		}
		if ri != rj {
			return ri < rj
		}
		return paths[i] < paths[j]
	})
	var ds []Diagram
	for _, p := range paths {
		b, err := os.ReadFile(p)
		if err != nil {
			return nil, err
		}
		title, body := mdToHTML(string(b))
		ds = append(ds, Diagram{File: filepath.ToSlash(p), Title: title, HTML: body})
	}
	return ds, nil
}

var (
	reCode = regexp.MustCompile("`([^`]+)`")
	reBold = regexp.MustCompile(`\*\*([^*]+)\*\*`)
)

func inline(s string) string {
	s = html.EscapeString(s)
	s = reCode.ReplaceAllString(s, "<code>$1</code>")
	s = reBold.ReplaceAllString(s, "<b>$1</b>")
	return s
}

// mdToHTML đổi một tập con Markdown (tiêu đề, đoạn, danh sách, bảng, khối mã,
// khối mermaid) sang HTML. Đủ cho các tệp trong docs/, không nhằm đầy đủ.
func mdToHTML(md string) (title, out string) {
	var b strings.Builder
	lines := strings.Split(md, "\n")
	var para []string
	list := ""
	flush := func() {
		if len(para) > 0 {
			b.WriteString("<p>" + inline(strings.Join(para, " ")) + "</p>\n")
			para = nil
		}
		if list != "" {
			b.WriteString("</" + list + ">\n")
			list = ""
		}
	}
	for i := 0; i < len(lines); i++ {
		l := strings.TrimRight(lines[i], " \r")
		switch {
		case strings.HasPrefix(l, "```"):
			flush()
			lang := strings.TrimPrefix(l, "```")
			var code []string
			for i++; i < len(lines) && !strings.HasPrefix(lines[i], "```"); i++ {
				code = append(code, lines[i])
			}
			src := html.EscapeString(strings.Join(code, "\n"))
			if lang == "mermaid" {
				b.WriteString(`<div class="dia"><pre class="mermaid">` + src + "</pre></div>\n")
			} else {
				b.WriteString("<pre><code>" + src + "</code></pre>\n")
			}
		case strings.HasPrefix(l, "#"):
			flush()
			n := len(l) - len(strings.TrimLeft(l, "#"))
			text := strings.TrimSpace(l[n:])
			if n == 1 && title == "" {
				title = text
				continue
			}
			if n > 4 {
				n = 4
			}
			fmt.Fprintf(&b, "<h%d>%s</h%d>\n", n+1, inline(text), n+1)
		case strings.HasPrefix(l, "|"):
			flush()
			b.WriteString("<table>\n")
			row := 0
			for ; i < len(lines) && strings.HasPrefix(lines[i], "|"); i++ {
				cells := strings.Split(strings.Trim(strings.TrimSpace(lines[i]), "|"), "|")
				if strings.Trim(lines[i], "|-: ") == "" {
					continue
				}
				tag := "td"
				if row == 0 {
					tag = "th"
				}
				b.WriteString("<tr>")
				for _, c := range cells {
					fmt.Fprintf(&b, "<%s>%s</%s>", tag, inline(strings.TrimSpace(c)), tag)
				}
				b.WriteString("</tr>\n")
				row++
			}
			i--
			b.WriteString("</table>\n")
		case strings.HasPrefix(l, "- ") || isOrdered(l):
			if len(para) > 0 {
				b.WriteString("<p>" + inline(strings.Join(para, " ")) + "</p>\n")
				para = nil
			}
			want := "ul"
			text := strings.TrimPrefix(l, "- ")
			if isOrdered(l) {
				want = "ol"
				_, text, _ = strings.Cut(l, ". ")
			}
			if list != want {
				if list != "" {
					b.WriteString("</" + list + ">\n")
				}
				b.WriteString("<" + want + ">\n")
				list = want
			}
			b.WriteString("<li>" + inline(text) + "</li>\n")
		case strings.HasPrefix(l, "  ") && list != "" && strings.TrimSpace(l) != "":
			// dòng nối của mục danh sách: gắn vào <li> trước.
			s := b.String()
			sep := " "
			if strings.HasPrefix(strings.TrimSpace(l), "Đáp:") {
				sep = "<br>"
			}
			s = strings.TrimSuffix(s, "</li>\n") + sep + inline(strings.TrimSpace(l)) + "</li>\n"
			b.Reset()
			b.WriteString(s)
		case strings.HasPrefix(l, "> "):
			flush()
			b.WriteString("<blockquote>" + inline(strings.TrimPrefix(l, "> ")) + "</blockquote>\n")
		case strings.TrimSpace(l) == "":
			flush()
		default:
			if list != "" {
				flush()
			}
			para = append(para, strings.TrimSpace(l))
		}
	}
	flush()
	return title, b.String()
}

func isOrdered(l string) bool {
	i := 0
	for i < len(l) && l[i] >= '0' && l[i] <= '9' {
		i++
	}
	return i > 0 && strings.HasPrefix(l[i:], ". ")
}

func render(fns []Fn, ds []Diagram) ([]byte, error) {
	data, err := json.Marshal(fns) // json.Marshal thoát sẵn <, >, & nên an toàn trong <script>
	if err != nil {
		return nil, err
	}
	parts, _ := json.Marshal(partOrder)
	names, _ := json.Marshal(partName)

	var dia strings.Builder
	for i, d := range ds {
		fmt.Fprintf(&dia, `<details class="diafile"%s><summary>%s <span class="muted">· %s</span></summary>%s</details>`+"\n",
			map[bool]string{true: " open", false: ""}[i == 0], html.EscapeString(d.Title), html.EscapeString(d.File), d.HTML)
	}
	if len(ds) == 0 {
		dia.WriteString(`<p class="muted">Chưa có tệp sơ đồ nào trong docs/.</p>`)
	}

	page := strings.NewReplacer(
		"{{DATA}}", string(data),
		"{{PARTS}}", string(parts),
		"{{NAMES}}", string(names),
		"{{BLOB}}", repoBlob,
		"{{DIAGRAMS}}", dia.String(),
	).Replace(pageTmpl)
	return []byte(page), nil
}

var (
	reRustFn = regexp.MustCompile(`\bfn\s+([A-Za-z_][A-Za-z0-9_]*)`)
	reRustIn = regexp.MustCompile(`^\s*impl(?:<[^>]*>)?\s+(?:[A-Za-z_][A-Za-z0-9_:<>]*\s+for\s+)?([A-Za-z_][A-Za-z0-9_]*)`)
	reCFn    = regexp.MustCompile(`([A-Za-z_][A-Za-z0-9_]*)\s*\([^;]*$`)
)

// collectLines đọc tệp Rust hoặc C theo dòng. Khối comment liền nhau ("///", "//!",
// "//") ngay trước một hàm là comment của hàm; hàm có marker trong thân là hàm còn
// trống. Khối "//!" (Rust) hoặc khối "//" đầu tệp có "Đọc:" là comment của tệp. Không
// hiểu macro hay comment /* */; đủ cho quy ước của khung, không nhằm đầy đủ.
func collectLines(path, rel, part, pkg, marker, who string) ([]Fn, error) {
	src, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	lines := strings.Split(string(src), "\n")
	var out []Fn
	var block []*ast.Comment
	blockStart := 0
	impl := ""
	fileDone := false
	isC := !strings.HasSuffix(path, ".rs")
	for i := 0; i < len(lines); i++ {
		t := strings.TrimSpace(lines[i])
		if m := reRustIn.FindStringSubmatch(lines[i]); !isC && m != nil {
			impl = m[1]
		}
		if strings.HasPrefix(t, "//") {
			if len(block) == 0 {
				blockStart = i
			}
			// Giữ nguyên thụt lề sau tiền tố để parseRefs nhận "//   - " và "//     ".
			raw := strings.TrimLeft(lines[i], " \t")
			var body string
			switch {
			case strings.HasPrefix(raw, "///"), strings.HasPrefix(raw, "//!"):
				body = raw[3:]
			default:
				body = raw[2:]
			}
			block = append(block, &ast.Comment{Text: "//" + body})
			continue
		}
		if len(block) == 0 {
			continue
		}
		cg := &ast.CommentGroup{List: block}
		block = nil
		if !fileDone && blockStart < 3 && (t == "" || isC) {
			fileDone = true
			if refs := parseRefs(cg); len(refs) > 0 {
				out = append(out, Fn{Part: part, Pkg: pkg, Name: "(tệp " + filepath.Base(rel) + ")", File: rel,
					Line: blockStart + 1, Desc: firstPara(cg), Refs: refs, Who: who})
			}
			continue
		}
		fileDone = true
		var name string
		if isC {
			if m := reCFn.FindStringSubmatch(t); m != nil && !strings.HasPrefix(t, "#") {
				name = m[1]
			}
		} else if m := reRustFn.FindStringSubmatch(t); m != nil {
			name = m[1]
			if impl != "" && strings.HasPrefix(lines[i], " ") {
				name = impl + "::" + name
			}
		}
		if name == "" {
			continue
		}
		// Tìm thân hàm bằng đếm ngoặc nhọn từ dòng chữ ký.
		depth, started, hollow := 0, false, false
		for j := i; j < len(lines); j++ {
			if strings.Contains(lines[j], marker) {
				hollow = true
			}
			for _, r := range lines[j] {
				switch r {
				case '{':
					depth++
					started = true
				case '}':
					depth--
				}
			}
			if started && depth <= 0 {
				break
			}
			if !started && strings.HasSuffix(strings.TrimSpace(lines[j]), ";") {
				break // khai báo, không có thân
			}
		}
		if !hollow {
			continue
		}
		out = append(out, Fn{Part: part, Pkg: pkg, Name: name, File: rel, Line: i + 1,
			Desc: firstPara(cg), Refs: parseRefs(cg), Who: who})
	}
	return out, nil
}
