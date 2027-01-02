// buf.c: bộ đệm byte tăng dần dùng cho mỗi kết nối. VIẾT SẴN (không phải phần cần tự
// viết), nhỏ và dễ sai nên viết một lần dùng chung.
#include <stdlib.h>
#include <string.h>

#include "dbc_pool.h"

int buf_reserve(struct buf *b, size_t more)
{
	if (b->len + more <= b->cap)
		return DBC_OK;
	size_t cap = b->cap ? b->cap : 4096;
	while (cap < b->len + more) {
		if (cap > SIZE_MAX / 2)
			return DBC_ENOMEM;
		cap *= 2;
	}
	uint8_t *p = realloc(b->data, cap);
	if (!p)
		return DBC_ENOMEM;
	b->data = p;
	b->cap = cap;
	return DBC_OK;
}

int buf_append(struct buf *b, const void *p, size_t n)
{
	int rc = buf_reserve(b, n);
	if (rc)
		return rc;
	memcpy(b->data + b->len, p, n);
	b->len += n;
	return DBC_OK;
}

void buf_consume(struct buf *b, size_t n)
{
	if (n >= b->len) {
		b->len = 0;
		return;
	}
	memmove(b->data, b->data + n, b->len - n);
	b->len -= n;
}

void buf_free(struct buf *b)
{
	free(b->data);
	b->data = NULL;
	b->len = b->cap = 0;
}
