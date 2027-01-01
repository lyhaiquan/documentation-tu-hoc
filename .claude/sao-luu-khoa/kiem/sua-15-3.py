import pathlib
p=pathlib.Path('bai/15-3.txt'); s=p.read_text(encoding='utf8')
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
a=s.index('Cần Docker và Node 18'); b=s.index('3. Trong realm đó tạo client')
rep(s[a:b],'''Cần Docker và Node 20 trở lên. Máy chủ cấp quyền là Keycloak, chế độ thử (`start-dev`, không dùng cho production). Trên Windows chạy các lệnh trong Git Bash hoặc WSL. Chạy Keycloak rồi chờ nó sẵn sàng:
```sh
docker run -d --name kc -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:26.8.4 start-dev
until curl -sf http://localhost:8080/realms/master/.well-known/openid-configuration >/dev/null; do sleep 2; done
```
1. Mở `http://localhost:8080`, đăng nhập `admin`.
2. Tạo realm `kho`.
''')
rep('4. Tạo user `lan`, đặt mật khẩu thử','4. Tạo user `lan`, điền email, họ và tên (thiếu thì lần đăng nhập đầu có thể hiện form bổ sung hồ sơ), đặt mật khẩu thử')
rep('7. Xóa `code_challenge` khỏi URL. Nếu','7. Bỏ PKCE ở cả ba chỗ trong chương trình: `code_challenge` và `code_challenge_method` trên URL, `code_verifier` trong request đổi mã (bỏ lẻ một chỗ thì máy chủ có thể từ chối vì lệch nhau, không phải vì bắt buộc PKCE). Nếu')
rep('M2("đăng nhập, đồng ý", 2, 0)','M2("đăng nhập, đồng ý", 0, 2)',2)
rep('L: ["Trình duyệt Lan", "App kho", "Máy chủ cấp quyền", "Script lạ"]','L: ["Trình duyệt Lan", "App kho", "sanban: cấp + API", "Script lạ"]')
rep('`client_id`, `redirect_uri`, `code_verifier`. Nhận `error`','`client_id`, `redirect_uri` (lấy từ `phien.redirectUri`, đúng giá trị đã gửi lúc xin mã), `code_verifier`. Nhận `error`')
rep('hoặc `{ error: "invalid_grant" }` khi:','hoặc `{ error: "invalid_grant" }` khi dính một trong các điều dưới đây. Kiểm “mã đã dùng” **trước** mọi trường khác, để một lần dùng lại vẫn thu hồi token dù verifier hay `client_id` sai:')
rep('@@ Ba giá trị ngẫu nhiên','Ứng dụng kho chạy trên server thì request `/token` còn phải kèm `client_secret` (hoặc cách xác thực client khác), ở đây lược đi. Lab và `client.mjs` dùng public client.\n@@ Ba giá trị ngẫu nhiên')
p.write_text(s,encoding='utf8')
c=pathlib.Path('kiem/15-3.mjs'); t=c.read_text(encoding='utf8')
old='["aud includes trên chuỗi", "const aud = [].concat(p.aud);", "const aud = p.aud || [];"],'
assert old in t
t=t.replace(old,'''["aud includes trên chuỗi", "const aud = [].concat(p.aud);\\n  if (!aud.includes(cauHinh.clientId) || (aud.length > 1", "const aud = p.aud || [];\\n  if (!aud.includes(cauHinh.clientId) || (Array.isArray(p.aud) && aud.length > 1"],''')
m='/* ---------- số liệu mẫu ---------- */'
t=t.replace(m,m+'''\nmust(!page.includes("&lt;/pre>") && !page.includes("&lt;pre>"), "thẻ pre bị thoát chữ");
must(page.split("<pre>").length === page.split("</pre>").length, "số thẻ pre không khớp");''')
c.write_text(t,encoding='utf8')
