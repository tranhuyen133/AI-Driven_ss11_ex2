# Bài làm Ex04: Đối chiếu test với đặc tả (`weekly-booking`)

## 1. Bảng đối chiếu đặc tả (Mục 4 & 5) với bộ test

| Mục | Tiêu chí / Trường hợp biên | Test tương ứng | Trạng thái ban đầu | Ghi chú |
|---|---|---|---|---|
| 4.1 | Số tuần lặp ngoài phạm vi (`< 2`, `> 12`, không nguyên) | `tests/weekly-booking-gaps.test.js`: `số tuần lặp ngoài phạm vi 2..12 hoặc không nguyên bị từ chối với 400` | Chưa có | Đã bổ sung |
| 4.2 | Dữ liệu cơ bản không hợp lệ (`Từ >= Đến`, thiếu nội dung, ngày sai) | `tests/booking-basics.test.js`: `giờ kết thúc không sau giờ bắt đầu thì bị từ chối` | Có một phần | Mới kiểm `Từ >= Đến` |
| 4.3 | Trùng lịch với chính buổi đã `Đã hủy` trước đó (coi là trống) | — | Chưa có | Chưa bổ sung |
| 4.4 | Hủy "các buổi còn lại" khi có buổi sau đã hủy lẻ trước đó | `tests/weekly-booking-gaps.test.js`: `hủy các buổi còn lại từ giữa chuỗi...` | Chưa có | Đã bổ sung luồng chính |
| 4.5 | Hủy "các buổi còn lại" ở buổi cuối cùng của chuỗi | — | Chưa có | Chưa bổ sung |
| 4.6 | Chuyển tháng / chuyển năm khi cộng 7 ngày | — | Chưa có | Chưa bổ sung |
| 4.7 | Chỉ còn 1 tuần trống khi bỏ qua các tuần trùng | `tests/weekly-booking-gaps.test.js`: `đặt các tuần còn trống (skipConflicts)...` | Chưa có | Kiểm trường hợp 2 tuần trống |
| 4.8 | Tải lại trang / giao diện mobile không tràn ngang | — | Chưa có | Cần kiểm UI/E2E |
| 5.1 | Tạo chuỗi lặp không trùng (3 tuần cách 7 ngày) | `tests/booking-basics.test.js`: `đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày` | Đã có | API level |
| 5.2 (a) | Trùng một phần tuần -> báo ngày trùng, chưa lưu gì | `tests/booking-basics.test.js`: `chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì` | Đã có | API level |
| 5.2 (b) | Trùng một phần tuần -> chọn `Đặt các tuần còn trống` (`skipConflicts`) | `tests/weekly-booking-gaps.test.js`: `đặt các tuần còn trống (skipConflicts)...` | Chưa có | Đã bổ sung |
| 5.3 | Trùng toàn bộ tuần -> báo lỗi, không tạo lịch | — | Chưa có | Chưa bổ sung |
| 5.4 | Hủy thao tác (`Quay lại`) trong hộp thoại xác nhận | — | Chưa có | Thuộc UI |
| 5.5 | Chỉ hủy 1 buổi trong chuỗi (`scope: 'single'`) | `tests/booking-basics.test.js`: `hủy lịch chỉ đổi trạng thái, không xóa dòng` | Có một phần | Mới kiểm lịch đơn |
| 5.6 | Hủy các buổi còn lại từ giữa chuỗi (`scope: 'following'`) | `tests/weekly-booking-gaps.test.js`: `hủy các buổi còn lại từ giữa chuỗi...` | Chưa có | Đã bổ sung |
| 5.7 | Tuân thủ giao diện & định dạng (`DD/MM/YYYY`, `#b3121b`, không `<table>`) | — | Chưa có | Thuộc UI |

## 2. Ba chỗ chưa được canh đáng lo nhất & kết quả thử làm hỏng

1. **Hủy các buổi còn lại từ giữa chuỗi (`scope: 'following'`)**:
   - *Làm hỏng:* Đổi `date >= ?` thành `date > ?` trong `server/index.js` (bỏ sót buổi đang chọn).
   - *Trước khi bổ sung test:* `npm test` vẫn xanh (8/8 pass).
   - *Sau khi bổ sung test:* `npm test` đỏ (fail test mới, `actual: [6], expected: [5, 6]`).
2. **Đặt các tuần còn trống khi trùng một phần (`skipConflicts: true`)**:
   - *Làm hỏng:* Bỏ điều kiện `&& !skipConflicts` trong `server/index.js`.
   - *Trước khi bổ sung test:* `npm test` vẫn xanh (8/8 pass).
   - *Sau khi bổ sung test:* `npm test` đỏ (fail test mới, `409 !== 201`).
3. **Kiểm tra số tuần lặp ngoài phạm vi `2..12` hoặc không nguyên**:
   - *Làm hỏng:* Đổi `!Number.isInteger(weeks) || weeks < 2 || weeks > 12` thành `!Number.isInteger(weeks) || weeks < 1`.
   - *Trước khi bổ sung test:* `npm test` vẫn xanh (8/8 pass).
   - *Sau khi bổ sung test:* `npm test` đỏ (fail test mới, `201 !== 400`).
