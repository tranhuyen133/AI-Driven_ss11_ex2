# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Đối chiếu test với đặc tả `docs/specs/weekly-booking.md`, lập bảng đối chiếu, chọn 3 chỗ chưa được canh để thử làm hỏng, viết test bổ sung cho 3 chỗ đó (không sửa code) và đẩy lên git. | Bảng đối chiếu trong `answers.md`, 3 test mới trong `tests/weekly-booking-gaps.test.js`, kết quả chạy test trong `evidence/test-results.txt`. | Chạy `npm test` trước và sau khi làm hỏng, kiểm tra `git status` sạch phần code `server/` và `src/`. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 8, pass 8, fail 0` | — | — |
| Đỏ (sau khi viết test mới + làm hỏng 3 chỗ) | `npm test` | `tests 11, pass 8, fail 3` | `actual: [6] !== [5, 6]`, `409 !== 201`, `201 !== 400` | — |
| Xanh (đã trả code về sạch) | `npm test` | `tests 11, pass 11, fail 0` | — | HEAD |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| `server/index.js`: đổi `date >= ?` thành `date > ?` ở nhánh `scope === 'following'` | Xanh (8/8) trước khi có test mới; Đỏ (fail 1) sau khi có test mới | Trả code về `date >= ?` |
| `server/index.js`: bỏ `&& !skipConflicts` ở nhánh trùng một phần | Xanh (8/8) trước khi có test mới; Đỏ (fail 1) sau khi có test mới | Trả code về `&& !skipConflicts` |
| `server/index.js`: đổi `weeks < 2 \|\| weeks > 12` thành `weeks < 1` | Xanh (8/8) trước khi có test mới; Đỏ (fail 1) sau khi có test mới | Trả code về `weeks < 2 \|\| weeks > 12` |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Không thấy chỗ lệch ở phần API; tuy nhiên bộ test hiện tại (`node --test`) chỉ kiểm tra tầng API, chưa kiểm tra giao diện web (mục 4.8, 5.4, 5.7).

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - Test hủy chuỗi từ giữa: tạo chuỗi 3 tuần, gửi `PATCH /api/bookings/:id/cancel` với `{scope: 'following'}` cho buổi thứ 2, mong đợi buổi 2 và 3 chuyển `cancelled`, buổi 1 vẫn `booked`.
  - Test `skipConflicts`: tạo 1 lịch chặn ở tuần 2, gửi `POST /api/bookings` với `repeatWeekly: true, weeks: 3, skipConflicts: true`, mong đợi `201` và chỉ tạo 2 buổi ở tuần 1 và 3.
  - Test phạm vi `weeks`: gửi `weeks: 1`, `weeks: 13`, `weeks: 2.5` với `repeatWeekly: true`, mong đợi `400`.
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh trùng lịch với buổi đã `Đã hủy` (4.3), hủy `following` ở buổi cuối (4.5), chuyển tháng/năm (4.6), trùng toàn bộ tuần (5.3), và các tiêu chí UI/mobile (4.8, 5.4, 5.7).
