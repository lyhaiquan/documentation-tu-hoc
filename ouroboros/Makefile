# Ouroboros — khung Go. Chỉ dùng thư viện chuẩn, không cần mạng để build.
GO ?= go
PKG ?= ./...

.PHONY: all build vet test race bench todo cover clean

all: build vet test

build:            ## Biên dịch mọi package và 4 chương trình trong cmd/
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

todo:             ## Đếm và liệt kê các hàm còn để trống
	@grep -rn "TODO(Quân)" --include=*.go . | grep -v "_test.go" | wc -l
	@grep -rln "TODO(Quân)" --include=*.go . | grep -v "_test.go" | sort

cover:
	$(GO) test -coverprofile=cover.out $(PKG) && $(GO) tool cover -func=cover.out | tail -1

clean:
	rm -rf bin cover.out
