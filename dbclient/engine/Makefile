# dbc-engine — khung Go. Chỉ dùng thư viện chuẩn, build không cần mạng.
GO ?= go
PKG ?= ./...

.PHONY: all build vet test race bench todo test-strict grade todo-list docs pg-test cover clean

all: build vet test

build:            ## Biên dịch mọi package và bin/dbc-engine
	$(GO) build $(PKG)
	$(GO) build -o bin/ ./cmd/...

vet:
	$(GO) vet $(PKG)

test:             ## Test của hàm chưa viết sẽ SKIP (CHƯA LÀM), không FAIL
	$(GO) test $(PKG)

race:             ## Bật race detector — bắt buộc với session, api, pgwire
	$(GO) test -race $(PKG)

bench:            ## Ví dụ: make bench PKG=./api/...
	$(GO) test -run=^$$ -bench=. -benchmem $(PKG)

todo:             ## Đếm hàm còn trống (dòng "// TODO(Quân)"), theo từng tệp
	@grep -rnE '^	.*// TODO\(Quân\)$$' --include=*.go . | grep -v "_test.go" | wc -l
	@grep -rnE '^	.*// TODO\(Quân\)$$' --include=*.go . | grep -v "_test.go" | cut -d: -f1 | sort | uniq -c

test-strict:      ## Hàm còn trống là FAIL: xem còn bao nhiêu việc
	DBC_STRICT=1 $(GO) test $(PKG)

grade:            ## Bảng tiến độ Đạt / Chưa làm / Sai theo từng phần
	$(GO) run ./tools/grade

todo-list:        ## Liệt kê hàm còn trống, đánh ✓ hàm đã có test đo
	$(GO) run ./tools/grade -list

# Test tích hợp với Postgres thật. Ví dụ:
#   docker run -d --name pg -e POSTGRES_PASSWORD=pw -p 5432:5432 postgres:16
#   make pg-test DBC_PG_DSN='postgres://postgres:pw@127.0.0.1:5432/postgres'
pg-test:          ## Test cần Postgres thật (bỏ qua nếu thiếu DBC_PG_DSN)
	DBC_PG_DSN=$(DBC_PG_DSN) $(GO) test -count=1 -v -run 'PG' ./...

docs:             ## Sinh lại ../docs/doc-sach.html từ dòng "Đọc:" ở Go, Rust, C và ../docs/*.md
	$(GO) run ./tools/docsach -root .. -o ../docs/doc-sach.html

cover:
	$(GO) test -coverprofile=cover.out $(PKG) && $(GO) tool cover -func=cover.out | tail -1

clean:
	rm -rf bin cover.out
