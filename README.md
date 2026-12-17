# KOMA Studio (`coti-story`) — Đọc Truyện Nguồn Ngoại & AI Dịch Trực Tiếp

Khung sườn giao diện (UI/UX Skeleton) cho nền tảng đọc truyện tranh đa quốc gia (Manga Nhật Raw, Webtoon Hàn, Manhua Trung, Comic Âu-Mỹ) tích hợp trích xuất ảnh từ URL gốc và dịch đa ngôn ngữ trực tiếp trên từng khung tranh bằng AI Vision OCR + Clean Inpainting.

## Điểm nổi bật của giao diện

- **Thiết kế Editorial Print & Optical Darkroom**: Hệ thống lưới kiến trúc hairline `1px`, chế độ **Darkroom Ink** (`#0B0C0D`) / **Archival Paper** (`#F3EFE5`), điểm nhấn triện đỏ **Hanko Vermilion** (`#E5482E`), phối chữ `Spectral` · `Shippori Mincho` · `Be Vietnam Pro` · `JetBrains Mono`.
- **Trình đối chiếu Raw vs AI Inpaint trực tiếp**: Thanh gạt `clip-path` hỗ trợ kéo chuột/cảm ứng và phím mũi tên để so sánh bản gốc CJK với bản đã xóa chữ nền tranh & dàn chữ sang **6 ngôn ngữ** (`VI`, `EN`, `JA`, `KO`, `FR`, `ES`), kèm lớp phủ **X-Ray OCR**.
- **Phòng đọc AI Studio**: Hỗ trợ cuộn dọc Webtoon & lật trang Manga, 4 chế độ lớp phủ (*AI Inpaint sạch*, *Chạm xem song ngữ*, *X-Ray khung OCR*, *Ảnh Raw gốc*), phím tắt phản hồi `0ms` (`Ctrl+K`, `R`, `B`, `←/→`) và ngăn biên tập sửa trực tiếp từng bong bóng thoại.
- **Quản lý Nguồn ngoại & Từ điển Xưng hô AI**: Theo dõi 6 cổng kết nối quốc tế, mô phỏng hàng đợi 5 bước xử lý ảnh và bảng khóa đại từ nhân xưng (*Ta / Ngươi*, *Sư huynh / Muội*, *Tôi / Tiền bối*) giữ nhất quán xuyên suốt chương truyện.

## Chạy cục bộ

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://127.0.0.1:5173/`.

## Tạo bản chạy độc lập không cần Server

```bash
npm run build
node scripts/build-standalone.mjs
```

Lệnh trên tạo tệp `koma-standalone.html` chứa toàn bộ ứng dụng và tài nguyên để mở trực tiếp bằng trình duyệt.

## Tài liệu thiết kế
- Kiến trúc sản phẩm: [`PRODUCT.md`](./PRODUCT.md)
- Hệ thống thiết kế & chuyển động: [`DESIGN.md`](./DESIGN.md)
