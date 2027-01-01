# Tiến độ khóa "Bên dưới lớp vỏ" (đọc file này khi bị ngắt hoặc sau compact)
Người dùng giao trước khi đi ngủ: so hai cách viết bài 6.1, chọn cách hiệu quả hơn, rồi viết TOÀN BỘ các bài còn lại theo DAN-KHOA.md (86 bài: Phần 6, 7, 8 trừ 8.3, 9–17). Hết token thì đợi reset rồi làm tiếp.
Giới hạn: COMMIT LIÊN TỤC: mỗi bài qua kiểm tra là commit ngay trên nhánh claude/status-check-6b82d6 (người dùng dặn trước khi ngủ), chỉ add truc-quan/, có trailer Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>; KHÔNG push (chưa được yêu cầu), không đụng .claude/ của repo, không công khai gì, không đổi quyền riêng tư repo, không chép bài báo. Đọc QA-RULES.md trước khi sửa giao diện.
Quy trình mỗi bài: Opus viết spec (scratchpad/spec/<id>.md) → Sonnet code theo HUONG-DAN → Opus chạy qaBai (tab trang http://localhost:8767/truc-quan/thuc-chien/bai/…), soát nội dung, nhìn hình. (Có thể đổi sau khi có kết quả so sánh.)
## Thí nghiệm 6.1
- Bản A: scratchpad/ban-a (spec Opus + advisor + Sonnet) → bai/6-1-index-b-tree-a.html. Bản B: scratchpad/ban-b (Sonnet một mình) → bai/6-1-index-b-tree-b.html. Hai subagent đang chạy.
- Còn: sao lưu bản gốc hai bên, xóa localStorage lab-6-1 trước mỗi trang, qaBai, bộ bản sai MỚI cho mỗi lab, chấm ẩn danh X/Y bằng Opus mới, tự kiểm từng lỗi, đếm token và xác nhận model id. Chỉ chạy lap-khoa.py sau khi đã bỏ bản thua và đổi tên file bản thắng về 6-1-index-b-tree.html.
## Bài đã xong từ đây
(chưa có)
## Cập nhật 2026-12-23 sáng (máy khởi động lại đêm qua, chưa thêm bài nào)
- Bản gốc A, B lưu ở scratchpad/goc; bản ẩn danh ở D:/Temp/claude/s/808512082245/cham (khóa: goc/khoa-xy.txt). Model xác nhận: claude-sonnet-5-6 cả hai.
- Lần chạy đầu: A qaBai 1 lỗi (giay618 mode 0 step 4 chữ đè chữ), lab 9/9. B 0 lỗi, lab 10/10. Token ra Sonnet: A 34k (+ spec Opus + advisor), B 47k.
- Lỗi spec A do Sonnet chỉ ra: index scan trên MỘT giá trị status đi theo ctid nên không "nhảy lung tung"; nên đổi ví dụ sang điều kiện khoảng.
- Đang chờ: Opus chấm ẩn danh X/Y.

## KẾT QUẢ THÍ NGHIỆM: chọn cách B (Sonnet tự thiết kế và viết theo scratchpad/HUONG-DAN.md, Opus soát sửa cuối). Chấm ẩn danh 50,5 so với 49/60.
Quy trình: spawn 4 agent sonnet mỗi đợt, mỗi agent một bài → bai/<id>.txt + trang html → Opus: lap-khoa.py, qaBai kèm bản sai tinh vi, đọc soát kiến thức, xem hình, sửa trong bai/<id>.txt rồi dựng lại → commit từng bài.
Đã commit: 6.1. Đợt đang chạy: 6.2 6.3 6.4 6.5.
- 6.2 đã soát, commit. Script commit: scratchpad/commit-bai.sh <id> "<tên>"
- 6.4 đã soát, commit. Đang chạy: 6.3 6.5 6.6
- 6.3 đã soát, commit. Đang chạy: 6.6 6.7 6.8 6.9; 6.5 chờ soát
- 6.5 đã soát, commit. Đang chạy: 6.6 6.7 6.8 6.9. Sau đó Phần 7 (7.1-7.7), Phần 8 (trừ 8.3)…
- 6.8 đã soát, commit. 6.6 6.7 chờ soát. Đang chạy: 6.9 7.1 7.2 7.3
- 6.6 6.7 đã soát, commit. 6.9 chờ soát. Đang chạy: 7.1 7.2 7.3
- 6.9 đã soát, commit. HẾT PHẦN 6 (51 bài). Đang chạy: 7.1 7.2 7.3 7.4. Tiếp: 7.5 7.6 7.7, Phần 8 (trừ 8.3)…
- 7.1 đã soát, commit. Đang chạy: 7.2 7.3 7.4 7.5
- 7.2 7.3 đã soát, commit (54 bài). Đang chạy: 7.4 7.5 7.6 7.7. Tiếp: Phần 8 (8.1 8.2 8.4-8.7)
- 7.4 đã soát, commit (55 bài). Đang chạy: 7.5 7.6 7.7 8.1
- 7.5 đã soát, commit (56 bài). Đang chạy: 7.6 7.7 8.1 8.2
- 7.6 đã soát, commit (57 bài). Đang chạy: 7.7 8.1 8.2 8.4
- 7.7 đã soát, commit. HẾT PHẦN 7 (58 bài). Đang chạy: 8.1 8.2 8.4 8.5. Tiếp: 8.6 8.7, Phần 9…
- 8.1 đã soát, commit (59 bài). Đang chạy: 8.2 8.4 8.5 8.6. Tiếp: 8.7, Phần 9
- 8.2 đã soát, commit (60 bài). Đang chạy: 8.4 8.5 8.6 8.7. Tiếp: Phần 9 (9.1…)
- 8.4 đã soát, commit (61 bài). Đang chạy: 8.5 8.6 8.7 9.1. Tiếp: 9.2…
- 8.5 đã soát, commit (62 bài). Sửa 8.3 phần XFetch. Đang chạy: 8.6 8.7 9.1 9.2. Tiếp: 9.3…
- 8.6 8.7 9.1 đã soát, commit. HẾT PHẦN 8 (65 bài gồm 9.1). Sửa tc-steps (terminal kín hàng). Đang chạy: 9.3 9.4 9.5; 9.2 chờ soát. Trong bài mới: ô SVG cách mép viewBox >= 3 đơn vị. Sau khi sửa assets phải fetch cache:'reload' rồi mới QA.
- 9.2 đã soát, sửa, commit (66 bài). Đang chạy: 9.3 9.4 9.5 9.6. Tiếp: 9.7, Phần 10
- 2026-12-23 chiều: người dùng nhắn 'làm nốt phần 9 nhé'. Đang chạy: 9.3 9.4 9.5 9.6 9.7. Làm xong HẾT PHẦN 9 thì DỪNG, báo người dùng và hỏi có làm Phần 10 không; nhắc tự động cũng không tự mở Phần 10 khi chưa có trả lời.
- 9.4 đã soát, commit (67 bài). Đang chạy: 9.3 9.5 9.6 9.7
- 9.3 đã soát, commit (68 bài). Đang chạy: 9.5 9.6 9.7
- 9.5 đã soát, commit (69 bài). Đang chạy: 9.6 9.7
- 9.6 đã soát, commit (70 bài). Đang chạy: 9.7
- 9.7 đã soát, commit (71 bài). PHẦN 9 XONG. DỪNG: không mở Phần 10 khi chưa có tin nhắn của người dùng; lời nhắc tự động thì không làm gì.
- 2026-12-23: người dùng nhắn 'Làm Phần 10' (8 bài). Làm xong HẾT PHẦN 10 thì DỪNG, báo và hỏi. Đang chạy: 10.1 10.2 10.3 10.4. Tiếp: 10.5-10.8
- 10.2 đã soát, commit (72 bài). Đang chạy: 10.1 10.3 10.4 10.5. Tiếp: 10.6 10.7 10.8
- 10.1 10.4 đã soát kiến thức (đúng), CHƯA commit. Đang sửa lỗi chung: tc.css đè màu chữ SVG → sửa tc.css, tc-steps.js, qa-buoc.js, QA-RULES; quét mọi bài 618 giay/toi rồi commit. Đang chạy: 10.3 10.5 10.6 10.7. Tiếp: 10.8
- Lỗi màu chữ chung đã sửa, quét sạch mọi bài, commit. qaTatCa giờ chạy song song 8 bài (~35s/lượt). 10.1 10.4 đã commit (74 bài). Đang chạy: 10.3 10.5 10.6 10.7. Tiếp: 10.8
- 10.3 10.6 10.7 đã soát, commit (77 bài). Đang chạy: 10.5 10.8. Xong hai bài này là HẾT PHẦN 10 → DỪNG, báo và hỏi.
- 10.5 đã soát, commit (78 bài). Đang chạy: 10.8 (bài cuối Phần 10)
- 10.8 đã soát, commit. HẾT PHẦN 10 (8/8), 79/128 bài. DỪNG: đã báo người dùng, chờ trả lời mới mở Phần 11.
- 23/12: người dùng cho toàn quyền dùng model miễn phí deepseek-v4.1-flash-1214-free qua FlyRouter (key ở ~/.deepseek.env, không in ra, hết hạn 24/12, chỉ 1 yêu cầu cùng lúc). Đang thử viết bài 11.1 bằng nó. Không gửi sách/thông tin cá nhân.
- 11.1 bản Sonnet đã soát (đúng, 12/12, qa 4×ok), commit (80 bài). DeepSeek đang viết bản so sánh: ds/ds.mjs 11-1 timeout-ds (ds/11-1/log.txt). Chấm xong: nếu DeepSeek ổn thì dùng nó cho 11.2–11.9 (miễn phí), nếu không thì Sonnet. Trang bai/11-1-timeout-ds.html chỉ để so, KHÔNG commit, xóa sau khi chấm.
- 23/12 19:3x: người dùng bảo 'viết tiếp Phần 11 bằng Sonnet luôn' → viết 11.2–11.9 rồi DỪNG, báo. Đang chạy đợt 1: 11.2 11.3 11.4 11.5 (Sonnet). Đợt 2: 11.6 11.7 11.8 11.9. DeepSeek 11.1 chỉ còn để so, không chờ.
- 11.4 đã soát, commit. 11.5 đã nộp, chờ soát. Đang chạy: 11.2 11.3. Song song: người dùng nhờ dịch thử sách bằng key free (dich/, cổng cục bộ 8799, tắt khi xong).
- 11.5 đã soát, commit. Đang chạy: 11.2 11.3 11.6 11.7. Tiếp: 11.8 11.9
- 11.2 11.3 đã nộp, chờ soát. Đang chạy: 11.6 11.7 11.8 11.9 (hết Phần 11)
- 11.2 11.3 đã soát, commit (84 bài). Đang chạy: 11.6 11.7 11.8 11.9
- Dịch thử sách bằng key free: xong 3 trang (dich/ra), ổn phần chữ, code hỏng ở cột dịch, ~100 giây/trang. Cổng 8799 đã tắt. Chờ người dùng quyết có dịch cả cuốn không.
- 11.9 đã soát, commit (85 bài). Đang chạy: 11.6 11.7 11.8
- 11.8 đã soát, commit (86 bài). Đang chạy: 11.6 11.7
- 11.6 đã soát, commit (87 bài). 11.7 đã nộp, đang soát
- 11.7 đã sửa nhãn đè, soát, commit. PHẦN 11 XONG 9/9 (88/128). DỪNG: chờ người dùng trả lời về Phần 12 và việc dịch sách.
- Người dùng đồng ý: VIẾT PHẦN 12 (8 bài) bằng Sonnet. Xong Phần 12 thì dừng, hỏi trước khi sang Phần 13.
- Đang chạy (Sonnet): 12.1 rolling-canary, 12.2 feature-flag, 12.3 cau-hinh-secret, 12.4 cpu-throttling. Đợt sau: 12.5 đến 12.8.
- 12.4 đã nộp, đang soát. Đang chạy: 12.1 12.2 12.3 12.5
- 12.4 đã soát, commit (89 bài). 12.3 đã nộp, đang soát. Đang chạy: 12.1 12.2 12.5 12.6. Soát nhanh: bash S/soat.sh 12-x
- 12.3 đã soát, commit (90 bài). 12.1 12.2 đã nộp, đang soát. Đang chạy: 12.5 12.6 12.7 12.8 (hết Phần 12)
- 12.1 đã soát, commit (91 bài)
- 12.2 đã soát, commit (92 bài). Đang chạy: 12.5 12.6 12.7 12.8
- 12.5 đã soát, commit (93 bài). 12.6 12.7 đã nộp, đang soát. Đang chạy: 12.8
- 12.6 đã soát, commit (94 bài)
- 12.7 đã soát, commit (95 bài). Đang chạy: 12.8
- 12.8 đã soát, commit (96 bài). PHẦN 12 XONG 8/8. DỪNG: hỏi người dùng trước khi làm Phần 13.
- Người dùng bảo 'Viết Phần 13'. Đã push tới af4e616. Đang chạy 6 agent Sonnet: 13.1 13.2 13.3 13.4 13.5 13.6. Xong thì DỪNG, hỏi trước Phần 14.
- 13.2, 13.5 đã soát, commit (98 bài). 13.6 đã nộp, đang soát. Đang chạy: 13.1 13.3 13.4
- 13.6 đã soát, commit (99 bài). 13.1 đã nộp, đang soát. Đang chạy: 13.3 13.4
- 13.1 đã soát, commit (100 bài). 13.4 đã nộp, đang soát. Đang chạy: 13.3
- 13.4 đã soát, commit (101 bài). Đang chạy: 13.3 (cuối Phần 13)
- 13.3 đã soát, commit (102 bài). PHẦN 13 XONG 6/6. DỪNG: hỏi người dùng trước khi làm Phần 14.
- Người dùng bảo 'Viết Phần 14'. Đang chạy 8 agent Sonnet: 14.1 đến 14.8. Xong thì DỪNG, hỏi trước Phần 15.
- 14.3 đã soát, commit (103 bài). 14.5 đã nộp, đang soát
- 14.5 đã soát, commit (104 bài). Đang chạy: 14.1, 14.2, 14.4, 14.6, 14.7, 14.8
- 14.7 đã soát, commit (105 bài). Còn: 14.1, 14.2, 14.4, 14.6, 14.8
- 14.4, 14.8 đã soát, commit (107 bài). Còn: 14.1, 14.2, 14.6
- 14.1, 14.6 đã soát, commit (109 bài). Đang chạy: 14.2 (cuối Phần 14)
- 14.2 đã soát, commit (110 bài). PHẦN 14 XONG 8/8. DỪNG: hỏi người dùng trước khi làm Phần 15.
- 2026-12-24 Người dùng cho viết PHẦN 15 (7 bài). Đã giao Sonnet viết song song 15.1–15.7. Xong phần thì DỪNG, hỏi trước Phần 16.
- 15.6 đã soát, commit (111 bài). Còn chạy: 15.1–15.5, 15.7
- 15.5 đã soát, commit (112 bài). Còn chạy: 15.1–15.4, 15.7
- 15.4 đã soát, commit (113 bài). Đã viết xong, chờ soát: 15.3. Còn chạy: 15.1, 15.2, 15.7. (commit-bai.sh nhận id có dấu chấm)
- 15.3 đã soát, commit (114 bài). Đã viết xong, chờ soát: 15.7. Còn chạy: 15.1, 15.2
- 15.7 đã soát, commit (115 bài). Đã viết xong, chờ soát: 15.2. Còn chạy: 15.1
- 15.2 đã soát, commit (116 bài). Còn chạy: 15.1 (cuối Phần 15)
- 15.1 đã soát, commit (117 bài). PHẦN 15 XONG 7/7. DỪNG: hỏi người dùng trước khi làm Phần 16.
- 2026-12-24 Người dùng cho viết PHẦN 16 (5 bài). Đã giao Sonnet viết song song 16.1–16.5. Xong phần thì DỪNG, hỏi trước Phần 17.
- 16.1 đã soát, commit (118 bài). Còn chạy: 16.2–16.5
- 16.3 đã soát, commit (119 bài). Còn chạy: 16.2, 16.4, 16.5
- 16.5 đã soát (đối chiếu đặc tả MCP 2026-07-28), commit (120 bài). Còn chạy: 16.2, 16.4
- 16.4 đã soát, commit (121 bài). Đã viết xong, chờ soát: 16.2
- 16.2 đã soát, commit (122 bài). PHẦN 16 XONG 5/5. DỪNG: hỏi người dùng trước khi làm Phần 17 (phần cuối, 6 bài).
- Người dùng đã duyệt Phần 17 (24/12/2026). Đang giao 6 agent Sonnet: 17.1–17.6. Xong hết thì rà soát cuối, xóa cron 7cfbd615, báo cáo.
- 17.3 đã soát, đối chiếu nguồn, commit (123 bài). Còn chạy: 17.1 17.2 17.4 17.5 17.6
- 17.1 đã soát, đối chiếu nguồn, commit (124 bài). Còn chạy: 17.2 17.4 17.5 17.6
- 17.4 đã soát, đối chiếu nguồn, commit (125 bài). Đã viết, chờ soát: 17.5. Còn chạy: 17.2 17.6
- 17.5 đã soát, đối chiếu nguồn, commit (126 bài). Đã viết, chờ soát: 17.6. Còn chạy: 17.2
- 17.6 đã soát, commit (127 bài). Còn chạy: 17.2 (bài cuối cùng)
- 17.2 đã soát, đối chiếu nguồn, commit (128/128 bài). PHẦN 17 XONG, CẢ KHÓA XONG. Còn: rà cuối, xóa cron 7cfbd615, báo cáo.
- RÀ CUỐI XONG: 128/128 lab qua, animation sạch ở 618 và 1024, cron đã xóa. CẢ KHÓA HOÀN THÀNH. 18 commit chưa push.
Khóa he-thong: khung + bài 2.1 xong, chờ người dùng duyệt; nguồn bai/ht-<id>.txt, dòng đầu 'khoa: he-thong'
Người dùng chọn mẫu A khối 3D + màu sô cô la/bơ/coban. Hướng dẫn mới HUONG-DAN-HT.md. Đang giao 1.1-1.6 cho Sonnet.
1-4 đã commit
1-3 đã commit
1-5 đã commit
1-2 đã commit
1-1 đã commit
1-6 đã commit
Phần 1 xong 6/6, đã commit.
25/12 Người dùng: 'tiếp tục các phần tiếp theo đi' -> làm Phần 2 rồi lần lượt tới Phần 8, không cần hỏi giữa phần. Đang giao Sonnet 2.2-2.7.
2-4 đã commit
2-3 đã commit
2-2 đã commit
2-7 đã commit
2-6 đã commit
2-5 đã commit
PHẦN 2 XONG 7/7. Đang chạy 3.1-3.6
26/12 hết hạn mức giữa chừng, đã cho 3.1-3.5 chạy tiếp; 3.6 đang soát
3-6 đã commit
3-3 đã commit
3-5 đã commit
3-2 đã commit
3-4 đã commit
3-1 đã commit
PHẦN 3 XONG 6/6 (26/12). Tiếp: Phần 4, 8 bài, giao tối đa 3-4 agent một lượt vì hạn mức 5 giờ.
26/12 Người dùng: 'Viết Phần 4'. Lượt 1: 4.1-4.4 (Sonnet). Lượt 2: 4.5-4.8
4-3 đã commit
4-2 đã commit
4-4 đã commit
Đã commit 4.2 4.3 4.4. Đang viết: 4.1, 4.5, 4.6, 4.7. Còn: 4.8
4-1 đã commit
Đã commit 4.1. Đang viết: 4.5, 4.6, 4.7, 4.8
4-5 đã commit
Đã commit 4.5. Đang viết: 4.6, 4.7, 4.8
4-6 đã commit
Đã commit 4.6. Đang soát 4.7, đang viết 4.8
4-7 đã commit
Đã commit 4.7. Còn 4.8 đang viết, rồi mục lục Phần 4
4-8 đã commit
PHẦN 4 XONG 8/8 (26/12). Tiếp: Phần 5 Đồng bộ, 7 bài.
26/12 Người dùng: 'Viết Phần 5'. 7 bài, tối đa 4 agent một lượt
5-1 đã commit
Đã commit 5.1. Đang viết: 5.2 5.3 5.4 5.5. Còn: 5.6 5.7
5-2 đã commit
Đã commit 5.2. Đang viết: 5.3 5.4 5.5 5.6. Còn: 5.7
5-4 đã commit
Đã commit 5.4. 5.3 đang soát hình. Đang viết: 5.5 5.6 5.7
5-3 đã commit
Đã commit 5.3. Đang viết: 5.5 5.6 5.7 (hết bài chưa giao của Phần 5)
5-5 đã commit
Đã commit 5.5. Đang viết: 5.6 5.7
5.6 5.7 bị ngắt do hết hạn mức 5 giờ, đang cho viết tiếp
5-6 đã commit
Đã commit 5.6. Đang viết: 5.7
5-7 đã commit
PHẦN 5 XONG, đã commit cả mục lục. Tiếp theo: Phần 6 khi người dùng bảo
Bắt đầu PHẦN 6 (người dùng: Viết Phần 6)
6-1 đã commit
Đã commit 6.1. Đang viết: 6.3 6.4 6.5 6.6; 6.2 đang soát. Còn: 6.7
6-2 đã commit
Đã commit 6.2. Đang viết: 6.3 6.4 6.5 6.6. Còn: 6.7
6-3 đã commit
Đã commit 6.3. 6.4 đang soát hình. Đang viết: 6.5 6.6 6.7 (hết bài chưa giao)
6-4 đã commit
Đã commit 6.4. Đang viết: 6.5 6.6 6.7
6-5 đã commit
Đã commit 6.5. Đang viết: 6.6 6.7
6-6 đã commit
Đã commit 6.6. 6.7 đang soát hình
6-7 đã commit
Đã commit 6.7 và mục lục: XONG PHẦN 6 (41/54). Tiếp: Phần 7, chờ người dùng
PHẦN 7: đã thêm lưu ý vào HUONG-DAN-HT.md; giao 7.1 7.2 7.3 7.4 cho Sonnet, còn 7.5 7.6 chưa giao
7.1 xong chờ soát; đã giao 7.5
đã giao 7.6 (hết bài P7); 7.3 xong chờ soát
7-1 đã commit
Đã commit 7.1. Đang viết: 7.2 7.4 7.5 7.6
7-3 đã commit
Đã commit 7.3. Đang viết: 7.2 7.4 7.5 7.6
7-4 đã commit
Đã commit 7.4. Đang viết: 7.2 7.5 7.6
7-2 đã commit
Đã commit 7.2. Đang viết: 7.5 7.6. Lưu ý: mỗi bước animation phải có v (chú thích)
7.5 (agent ac9c4b25ac6a0335a) và 7.6 (a77a7de22a1af7589) bị ngắt vì giới hạn 5 giờ, đang cho chạy tiếp bằng SendMessage
7-5 đã commit
Đã commit 7.5 và sửa 3.5/3.6 khóa cũ (epoll với file thường). Còn 7.6
7-6 đã commit
Đã commit 7.6 và mục lục: XONG PHẦN 7 (47/54). Tiếp: Phần 8 (7 bài), chờ người dùng
PHẦN 8 bắt đầu: giao 8.4 trước; đang xét máy ảo QEMU cho 8.1 8.2 8.3 8.5 8.6 8.7 (cần người dùng cho tải)
Người dùng ĐÃ CHO TẢI QEMU+kernel 6.6.87 (~160MB) dựng máy ảo thí nghiệm, xóa khi xong. 8.4 xong chờ soát.
8-4 đã commit
8.4 đã commit. Máy ảo: WSL ~/ht-p8 (goc=gói giải nén, nguon=mã kernel, dung-thuong/dung-kasan=bản dựng); script ở may-ao/. XÓA ~/ht-p8 khi xong Phần 8.
Máy ảo chạy tốt (kernel thuong). Đã giao 8.1 8.2 8.3 8.5 (đề ở de/8-*.md). Còn giao: 8.6, 8.7
8.2 viết xong chờ soát; đã giao 8.6; còn giao 8.7
8.3 viết xong chờ soát; đã giao 8.7 (hết việc giao)
8-2 đã commit
8.2 đã commit
8-3 đã commit
8.3 đã commit. Đang chờ 8.1 8.5 8.6 8.7
8-1 đã commit
8.1 đã commit (và sửa câu ở 1.3). Đang chờ 8.5 8.6 8.7
8-5 đã commit
8.5 đã commit. Đang chờ 8.6 8.7
8-7 đã commit
8.7 đã commit. Chỉ còn 8.6, rồi mục lục + kiểm cả khóa + xóa ~/ht-p8
8-6 đã commit
XONG CẢ KHÓA 54/54, đã commit mục lục. Còn: kiểm link, xóa ~/ht-p8
Đã xóa ~/ht-p8. HẾT VIỆC PHẦN 8.
