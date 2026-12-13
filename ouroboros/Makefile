# Ouroboros — khung Go. Chỉ dùng thư viện chuẩn, không cần mạng để build.
GO ?= go
PKG ?= ./...

.PHONY: all build vet test race bench todo docs cover clean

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

docs:             ## Sinh lại docs/doc-sach.html từ các dòng "Đọc:" và docs/*.md
	$(GO) run ./tools/docsach

cover:
	$(GO) test -coverprofile=cover.out $(PKG) && $(GO) tool cover -func=cover.out | tail -1

clean:
	rm -rf bin cover.out
