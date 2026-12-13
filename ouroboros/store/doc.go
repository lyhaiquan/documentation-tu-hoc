// Package store là ouro-store: storage engine key-value tự viết.
//
// Lưu ý: SPEC.md gốc đặt ouro-store ở Phase 1–2 viết bằng C. Bản này là khung Go
// theo yêu cầu dựng khung bằng Go (13/12/2026). Hai hướng dùng nó:
//   - Viết thẳng bằng Go, bỏ bản C.
//   - Viết bản C trước theo kế hoạch, rồi dùng file này làm bản "viết lại bằng Go"
//     ở Phase 4 và so số đo hai bản (docs/c-vs-go.md).
//
// Đây là điểm Quân cần tự chốt (xem README của nhánh).
//
// Sơ đồ các lớp, đọc từ trên xuống:
//
//	Store (Put/Get/Delete/Scan)          store.go
//	  │
//	  ├── WAL      ghi log trước, fsync  wal.go       DB Internals Ch5
//	  ├── BTree    chỉ mục có thứ tự     btree.go     DB Internals Ch2, 4
//	  │     └── BufferPool  cache trang  bufpool.go   OSTEP Ch22, Rogov Part II
//	  │           └── Page  slotted page page.go      DB Internals Ch3
//	  ├── LSM      engine thứ hai để so  lsm.go       DB Internals Ch7, DDIA Ch3
//	  └── Recover  redo từ WAL khi mở    recovery.go  DB Internals Ch5, OSTEP Ch42
//
// Một lệnh Put đi như sau:
//
//	Put(k,v) → WAL.AppendRecord → WAL.Sync (gom nhóm) → BTree.Insert
//	        → BufferPool.Fetch(trang lá) → Page.InsertCell → đánh dấu dirty
//	        → (sau này) checkpoint ghi trang dirty xuống đĩa
//
// CÂU HỎI CẤP MODULE (dễ → khó). Viết câu trả lời ngay dưới dòng "Đáp:".
//
//  1. [luồng] Vì sao Put phải ghi WAL TRƯỚC rồi mới sửa trang B-Tree? Đảo thứ tự thì sao?
//     Đáp:
//  2. [luồng] Khi Put trả về nil cho client, dữ liệu đang nằm ở những đâu (RAM, page
//     cache của kernel, đĩa)? Cái nào sống sót qua kill -9, cái nào qua mất điện?
//     Đáp:
//  3. [bug] kill -9 đúng lúc đang ghi một trang 4 KB xuống đĩa thì trang có thể ở
//     trạng thái nào? Engine phát hiện bằng cách nào? (torn page)
//     Đáp:
//  4. [phương pháp] B-Tree và LSM: mỗi cái thắng ở workload nào? Dự đoán trước,
//     rồi đo bằng BenchmarkPutSequential/Random và so với dự đoán.
//     Đáp:
//  5. [phương pháp] mmap hay pread/pwrite cho buffer pool? Đọc lập luận của cả hai
//     phe (bài "Are You Sure You Want to Use MMAP in Your DBMS?", CIDR 2022) rồi chọn.
//     Đáp:
package store
