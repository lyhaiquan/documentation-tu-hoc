# Workspace Rust của dbc-app. Không cần mạng (các crate không phụ thuộc thư viện ngoài).
CARGO ?= cargo

.PHONY: all check test test-strict grade fmt clippy
all: check test

check:
	$(CARGO) check --offline --all-targets

test:
	$(CARGO) test --offline

# CHƯA LÀM thành lỗi.
test-strict:
	DBC_STRICT=1 $(CARGO) test --offline

# Bảng tiến độ: số test còn "CHƯA LÀM" theo crate.
grade:
	@$(CARGO) test --offline -- --nocapture 2>/dev/null | grep -o "CHƯA LÀM: [a-z_]*::" | grep -v todokit | sed 's/CHƯA LÀM: //; s/:://' | sort | uniq -c | awk 'BEGIN{print "| crate | test còn CHƯA LÀM |\n|---|---:|"}{print "| " $$2 " | " $$1 " |"}'
	@echo; echo "Hàm còn trống (TODO(Rust)):"; grep -rn "hollow!() // TODO(Rust)" crates ui --include=*.rs | grep -v "crates/todokit" | wc -l

fmt:
	$(CARGO) fmt --all

clippy:
	$(CARGO) clippy --offline --all-targets
