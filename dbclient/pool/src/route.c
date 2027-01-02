// route.c: bảng tuyến "tên database → backend". ĐỀ XUẤT MỚI cho ouro-db (xem
// dbclient/docs/ouro-db-de-xuat.md): Database API của Ouroboros ghi tệp tuyến sau khi
// container Postgres sẵn sàng; dbc-pool nạp lại khi nhận SIGHUP.
//
// Định dạng tệp (một dòng một tuyến, '#' là chú thích):
//   p1__shop   10.0.3.7   5432
//
// Đọc:
//   - The Linux Programming Interface (Kerrisk), Ch20 “Signals: Fundamental Concepts” và
//     Ch21 “Signals: Signal Handlers”, §21.1 Designing Signal Handlers → SIGHUP để nạp lại
//     cấu hình, chỉ đặt cờ trong handler.
#include <stdlib.h>

#include "dbc_pool.h"

// route_load đọc tệp tuyến vào t (thay toàn bộ bảng cũ).
//
// Làm gì: fopen, đọc từng dòng bằng fgets (dòng dài hơn bộ đệm → lỗi, không cắt âm
// thầm); bỏ dòng trống và '#'; tách 3 trường bằng sscanf với giới hạn độ rộng
// ("%127s %63s %hu"); cổng 0 → lỗi. Sắp theo database (qsort) để route_lookup tìm
// nhị phân. Tên trùng → lỗi kèm số dòng (in stderr).
//
// Nhận: t, path. Trả: DBC_OK hoặc lỗi; lỗi thì t GIỮ NGUYÊN bảng cũ (nạp lại hỏng
// không được làm mất tuyến đang chạy).
//
// Đọc:
//   - The Linux Programming Interface (Kerrisk), Ch13 “File I/O Buffering” → stdio.
//   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch3 “Machine-
//     Level Representation of Programs”, §3.10 Combining Control and Data in Machine-Level
//     Programs, mục Out-of-Bounds Memory References and Buffer Overflow → vì sao "%s"
//     không giới hạn là lỗ hổng.
//
// Câu hỏi (dễ → khó):
//  1. [bug] sscanf với "%s" vào char[128] khi dòng có tên 300 ký tự. Chuyện gì xảy ra?
//     Đáp:
//  2. [luồng] Vì sao nạp vào bảng MỚI rồi mới đổi con trỏ, thay vì sửa bảng đang dùng?
//     Đáp:
int route_load(struct route_table *t, const char *path)
{
	(void)t;
	(void)path;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}

// route_lookup tìm tuyến theo tên database (bsearch). Không có trả NULL.
//
// Hiệu năng: O(log n); 10 nghìn tuyến < 1 µs.
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Bảng băm hay mảng sắp + tìm nhị phân cho 10 nghìn tuyến, đọc nhiều
//     ghi hiếm? Đo cả hai nếu muốn.
//     Đáp:
const struct route *route_lookup(const struct route_table *t, const char *database)
{
	(void)t;
	(void)database;
	return NULL; /* TODO(Quân) */
}

// route_free giải phóng bảng. (Viết sẵn.)
void route_free(struct route_table *t)
{
	free(t->items);
	t->items = NULL;
	t->n = 0;
}
