package api

import (
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// Định dạng lô DBCB v1 (đặc tả đầy đủ ở api/HOP-DONG.md, mục DBCB). Mọi số nguyên là
// little-endian. Lô theo CỘT, giống ý của Apache Arrow nhưng tối giản: mọi giá trị là
// text (như Postgres trả ở định dạng text).
//
//	magic   4 byte  "DBCB"
//	version u8      1
//	flags   u8      0 (dành riêng)
//	pad     u16     0
//	ncols   u32
//	nrows   u32
//	cho mỗi cột:
//	  nullmap  ceil(nrows/8) byte, bit i = 1 nghĩa là dòng i NULL (bit thấp trước)
//	  offsets  (nrows+1) × u32, offsets[0] = 0, giá trị dòng i = data[offsets[i]:offsets[i+1]]
//	  datalen  u32 (= offsets[nrows])
//	  data     datalen byte
const (
	BatchMagic   = "DBCB"
	BatchVersion = 1
)

// EncodeBatch mã hóa một trang (theo hàng) thành lô DBCB (theo cột), nối vào dst.
//
// TODO(Quân): EncodeBatch
//
// Làm gì: ghi header; với mỗi cột c: duyệt mọi dòng lấy row[c], dựng nullmap, offsets
// và data; ghi theo thứ tự trên. Dùng binary.LittleEndian.AppendUint32. Cấp phát dst
// một lần: tính trước tổng kích thước.
//
// Nhận: dst (có thể nil), ncols, page. Trả: dst đã nối.
//
// Lỗi phải bắt: dòng có số ô khác ncols → lỗi; một cột > 4 GiB dữ liệu → lỗi (u32
// tràn); NULL vẫn có offsets[i+1] = offsets[i] (độ dài 0).
//
// Hiệu năng: trang 500 dòng × 20 cột < 100 µs, đúng 1 lần cấp phát khi dst đủ chỗ.
// BenchmarkEncodeBatch. Phía Rust giải mã không copy (slice vào data).
//
// Đọc:
//   - Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”,
//     mục Column-Oriented Storage → vì sao theo cột: lưới đọc từng cột để đo độ rộng,
//     sắp xếp theo cột.
//   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch2
//     “Representing and Manipulating Information”, §2.1.3 Addressing and Byte
//     Ordering → little/big-endian.
//   - Database Internals (Petrov), Ch1, mục Column- Versus Row-Oriented DBMS.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao offsets có nrows+1 phần tử chứ không phải nrows?
//     Đáp:
//  2. [phương pháp] Giao thức Postgres dùng big-endian, DBCB dùng little-endian. Vì
//     sao chọn khác nhau, và ai chịu chi phí đổi?
//     Đáp:
//  3. [hiệu năng] So kích thước lô DBCB với JSON [[\"1\",\"An\"],…] cho 500 dòng × 20
//     cột số nguyên nhỏ. Đo bằng test, ghi số vào HOP-DONG.md.
//     Đáp:
func EncodeBatch(dst []byte, ncols int, page *driver.Page) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}
