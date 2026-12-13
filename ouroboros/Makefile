# Ouroboros — khung Go. Chỉ dùng thư viện chuẩn, không cần mạng để build.
GO ?= go
PKG ?= ./...

.PHONY: all build vet test race bench todo docs cover clean \
	test-strict grade todo-list test-store test-netgo test-dist test-run test-ctl \
	test-scope test-cloud test-raft chaos-raft linz crash-store perf

all: build vet test

build:            ## Biên dịch mọi package và 5 chương trình trong cmd/
	$(GO) build $(PKG)
	$(GO) build -o bin/ ./cmd/...

vet:              ## Kiểm tra lỗi thường gặp
	$(GO) vet $(PKG)

test:             ## Chạy test; test của hàm chưa viết sẽ SKIP, không FAIL
	$(GO) test $(PKG)

race:             ## Bật race detector — bắt buộc trước khi tick "xong" phần đa luồng
	$(GO) test -race $(PKG)

bench:            ## Chạy benchmark, ví dụ: make bench PKG=./store/...
	$(GO) test -run=^$$ -bench=. -benchmem $(PKG)

todo:             ## Đếm hàm còn trống (dòng thân hàm có "// TODO(Quân)"), theo từng tệp
	@grep -rnE '^	.*// TODO\(Quân\)$$' --include=*.go . | grep -v "_test.go" | wc -l
	@grep -rnE '^	.*// TODO\(Quân\)$$' --include=*.go . | grep -v "_test.go" | cut -d: -f1 | sort | uniq -c

# ---- Bộ chấm điểm (kiểu MIT 6.5840) ----
# SEEDS: số seed cho chaos-raft. ITERS: số lần kill -9 cho crash-store
# (SPEC đòi 1000: make crash-store ITERS=1000).
SEEDS ?= 20
ITERS ?= 100

test-strict:      ## Như test nhưng hàm còn trống là FAIL: xem còn bao nhiêu việc
	OURO_STRICT=1 $(GO) test $(PKG)

grade:            ## Chạy mọi test rồi in bảng tiến độ (Đạt / Chưa làm / Sai) theo từng phần
	$(GO) run ./tools/grade

todo-list:        ## Liệt kê hàm còn trống, đánh ✓ hàm đã có test đo
	$(GO) run ./tools/grade -list

test-store test-netgo test-dist test-run test-ctl test-scope test-cloud: ## Test riêng một phần, ví dụ make test-store
	$(GO) test -count=1 ./$(@:test-%=%)/...

test-raft:        ## Bộ test Raft: bầu chọn, đồng thuận, bền vững, Figure 8 (dist/raft)
	$(GO) test -count=1 -v -run 'Raft' ./dist/raft/

chaos-raft:       ## Test hỗn loạn: chia mạng, rớt và trễ gói, giết node; kiểm linearizable; SEEDS seed
	OURO_SEEDS=$(SEEDS) $(GO) test -count=1 -v -timeout 60m -run 'Chaos' ./dist/raft/

linz:             ## Tự kiểm bộ kiểm linearizable
	$(GO) test -count=1 ./internal/linz/

crash-store:      ## kill -9 tiến trình đang ghi ITERS lần, mở lại, kiểm không mất dữ liệu đã ack
	OURO_CRASH_ITERS=$(ITERS) $(GO) test -count=1 -v -timeout 60m -run 'Crash' ./store/

perf:             ## Ngưỡng hiệu năng p99 và thông lượng từng phần (chỉ chạy khi bật OURO_PERF=1)
	OURO_PERF=1 $(GO) test -count=1 -v -run 'Perf' $(PKG)

docs:             ## Sinh lại docs/doc-sach.html từ các dòng "Đọc:" và docs/*.md
	$(GO) run ./tools/docsach

cover:
	$(GO) test -coverprofile=cover.out $(PKG) && $(GO) tool cover -func=cover.out | tail -1

clean:
	rm -rf bin cover.out
