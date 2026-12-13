# dbc-pool (C, Quân viết). make → bin/dbc-pool; make test → test (hàm trống in CHƯA LÀM).
CC      ?= cc
CFLAGS  ?= -std=c11 -D_GNU_SOURCE -O2 -g -Wall -Wextra -Wshadow -Wconversion -Iinclude
SRC      = src/buf.c src/pgproto.c src/route.c src/net.c src/loop.c
OBJ      = $(SRC:src/%.c=build/%.o)

.PHONY: all test test-strict asan clean grade todo

all: bin/dbc-pool

build/%.o: src/%.c include/dbc_pool.h
	@mkdir -p build
	$(CC) $(CFLAGS) -c $< -o $@

bin/dbc-pool: $(OBJ) build/main.o
	@mkdir -p bin
	$(CC) $(CFLAGS) $^ -o $@

bin/test: $(OBJ) tests/test_main.c
	@mkdir -p bin
	$(CC) $(CFLAGS) $(OBJ) tests/test_main.c -o $@

test: bin/test
	./bin/test

test-strict: bin/test
	DBC_STRICT=1 ./bin/test

# Chạy test dưới AddressSanitizer và UBSan (nên chạy trước mỗi commit khi đã viết hàm).
asan:
	$(MAKE) clean
	$(MAKE) test CFLAGS="$(CFLAGS) -O1 -fsanitize=address,undefined -fno-omit-frame-pointer"

grade todo:
	@grep -c "TODO(Quân)" src/*.c | sed 's/^/hàm còn trống  /'

clean:
	rm -rf build bin
