# DESIGN.md — KOMA Studio Design & Motion System

## 1. Bối cảnh vật lý & Thế giới thị giác (Impeccable Own-World)
- **Bối cảnh sử dụng thực tế**: Độc giả đọc truyện tranh độ tương phản cao (mực đen trắng Manga & dải màu dài Webtoon) vào buổi tối hoặc phiên đọc tập trung dài trên màn hình desktop và điện thoại; đồng thời thao tác như một công cụ biên tập ảnh/dịch thuật chính xác.
- **Thế giới thị giác**: *Phòng tối chế bản & Giấy lưu trữ Manga (Editorial Print Darkroom)* — Tối giản sắc sảo, không dùng màu tím/lavender AI rập khuôn, không chữ chuyển sắc (gradient text), không nhãn phụ (eyebrow/kicker) thừa phía trên tiêu đề.
- **Chế độ sáng/tối kép**:
  - **Darkroom Ink (Mặc định)**: Nền chính `#0C0D0E`, bề mặt nổi `#141619`, khung điều khiển `#1B1E23`, chữ chính màu giấy manga `#F3EFE6`, chữ phụ pha sắc ấm từ giấy `#9F9A8F` (tương phản ≥ 4.8:1).
  - **Archival Paper (Chế độ giấy sáng)**: Nền giấy `#F5F1E8`, bề mặt `#ECE7DC`, khung `#E2DDD0`, chữ mực `#141517`, chữ phụ `#5C584F`.
- **Điểm nhấn cam kết (Committed Accent)**:
  - **Hanko Vermilion** (`#E5482E` dark / `#D13B22` light) — sắc đỏ con dấu triện Nhật Bản, chỉ dành cho hành động chính, trạng thái đang chọn và con trỏ tách lớp ảnh.
  - **Semantic States**: Xanh ngọc lục bảo `#22A06B` (Đã Inpaint / OCR hoàn tất), Hổ phách `#D9822B` (Đang xử lý Raw / Chờ hàng đợi).

## 2. Hệ thống chữ (Typography)
- **Giao diện & Bản dịch tiếng Việt**: `Be Vietnam Pro` — thiết kế tối ưu dấu tiếng Việt, tỉ lệ bậc chữ cố định gọn gàng (`0.75rem`, `0.8125rem`, `0.875rem`, `1rem`, `1.25rem`, `1.625rem`, `2.25rem`), tracking tiêu đề `-0.025em`.
- **Dữ liệu kỹ thuật, URL, Tọa độ OCR, Độ trễ & Phím tắt**: `JetBrains Mono` với `font-variant-numeric: tabular-nums`.
- **Văn bản Raw CJK trong bong bóng gốc**: `Noto Sans JP`, `Noto Sans KR`, `Noto Sans SC`.

## 3. Ngôn ngữ chuyển động (Emil Kowalski Motion System)
- **Đường cong chuẩn**:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (phản hồi vào/ra tức thì)
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (chuyển dịch vị trí trên màn hình)
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (ngăn trượt kiểu iOS/Vaul)
- **Quy tắc bất biến**:
  - Tuyệt đối không dùng `transition: all` hay `ease-in` hay `scale(0)`.
  - Phản hồi nhấn nút `:active`: `transform: scale(0.97)` trong `160ms var(--ease-out)`.
  - Thanh chuyển chế độ hai lớp đồng bộ màu bằng `clip-path: inset(...)` (`240ms var(--ease-in-out)`).
  - Khung so sánh ảnh Raw / Bản dịch AI dùng `clip-path: inset(0 calc(100% - var(--split)) 0 0)` kèm `setPointerCapture`.
  - Đổi ngôn ngữ bong bóng thoại dùng hiệu ứng hòa trộn `filter: blur(2px)` + `opacity` trong `180ms ease`.
  - **Phím tắt tần suất cao (`Ctrl+K`, `R`, `B`, `←/→`, `1-4`)**: **0ms — Không hiệu ứng chuyển động** để phản hồi tức thời như Raycast.
  - Mọi hiệu ứng `:hover` đều đặt trong `@media (hover: hover) and (pointer: fine)` và hỗ trợ đầy đủ `@media (prefers-reduced-motion: reduce)`.
