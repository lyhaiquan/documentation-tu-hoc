//! todokit: quy ước "hàm còn trống" cho phần Rust, cùng ý với internal/todotest bên Go.
//!
//! - Hàm còn trống gọi `hollow!()` và có comment `// TODO(Rust)` ở cùng dòng, để
//!   trang tra sách (tools/docsach) và `make grade` nhận ra.
//! - Test bọc thân bằng `todokit::guard("tên", || { … })`. Nếu thân chạm vào hàm còn
//!   trống, test in "CHƯA LÀM: tên" và VẪN ĐẠT (không làm đỏ cả nhánh). Đặt biến môi
//!   trường `DBC_STRICT=1` thì "CHƯA LÀM" thành lỗi.
//!
//! Crate này viết đủ; không phải phần cần tự viết.

use std::panic;
use std::sync::Once;

/// Tiền tố của thông báo panic khi chạm hàm còn trống.
pub const PREFIX: &str = "CHƯA LÀM";

/// Gọi trong thân hàm còn trống. Panic với thông báo bắt đầu bằng `CHƯA LÀM`.
#[macro_export]
macro_rules! hollow {
    () => {
        panic!("{}: {}", $crate::PREFIX, module_path!())
    };
}

static HOOK: Once = Once::new();

fn is_pending(p: &(dyn std::any::Any + Send)) -> bool {
    if let Some(s) = p.downcast_ref::<String>() {
        return s.starts_with(PREFIX);
    }
    if let Some(s) = p.downcast_ref::<&str>() {
        return s.starts_with(PREFIX);
    }
    false
}

/// Chạy thân test; chạm hàm còn trống thì in "CHƯA LÀM: name" và trả về bình thường
/// (trừ khi DBC_STRICT=1). Panic khác (assert sai) vẫn làm test hỏng như thường.
pub fn guard<F: FnOnce() + panic::UnwindSafe>(name: &str, f: F) {
    HOOK.call_once(|| {
        let prev = panic::take_hook();
        panic::set_hook(Box::new(move |info| {
            if !is_pending(info.payload()) {
                prev(info)
            }
        }));
    });
    match panic::catch_unwind(f) {
        Ok(()) => {}
        Err(p) if is_pending(p.as_ref()) => {
            let msg = format!("{PREFIX}: {name} (cần viết hàm còn trống)");
            if std::env::var("DBC_STRICT").as_deref() == Ok("1") {
                panic!("{msg}");
            }
            println!("{msg}");
        }
        Err(p) => panic::resume_unwind(p),
    }
}

#[cfg(test)]
mod tests {
    fn empty() -> u32 {
        hollow!() // TODO(Rust)
    }

    #[test]
    fn pending_is_not_failure() {
        super::guard("todokit::empty", || {
            assert_eq!(empty(), 1);
        });
    }

    #[test]
    #[should_panic(expected = "1 + 1")]
    fn real_failure_still_fails() {
        super::guard("thật", || assert_eq!(1 + 1, 3, "1 + 1"));
    }
}
