# PRODUCT.md — KOMA Studio

## Tầm nhìn sản phẩm
**KOMA Studio** là nền tảng đọc truyện tranh đa quốc gia (Manga Nhật, Webtoon Hàn, Manhua Trung, Comic Âu-Mỹ) kết hợp **Trích xuất ảnh Raw trực tiếp từ nguồn ngoại** và **Động cơ AI Vision OCR + Inpainting + Dịch đa ngôn ngữ theo ngữ cảnh nhân vật**.

Thay vì chờ nhóm dịch thủ công hàng tuần, người đọc có thể:
1. Dán trực tiếp đường dẫn chương truyện từ website nước ngoài hoặc chọn từ kho nguồn kết nối sẵn.
2. Hệ thống tự động tải luồng ảnh gốc (Raw), nhận diện bong bóng thoại & chữ tượng thanh (SFX), xóa chữ gốc trên nền tranh (Clean Inpaint) và dàn trang bản dịch sang **Tiếng Việt, English, 日本語, 한국어, Français, Español** ngay trong trình đọc.
3. Giữ nhất quán đại từ nhân xưng tiếng Việt (*Huynh/Đệ*, *Tiền bối*, *Tôi/Cậu*, *Bổn tọa*) xuyên suốt hàng trăm chương nhờ **Từ điển Ngữ cảnh AI (Context Glossary)**.

## Bề mặt cốt lõi (Khung sườn giao diện v0.1)
1. **Khám phá & Trích xuất nhanh (Hub & Live URL Extractor)**: Khung nhập URL nguồn ngoại ngay màn hình đầu tiên, thanh trượt kéo `clip-path` đối chiếu trực tiếp trang Raw và trang đã AI Inpaint, sơ đồ xung nhịp 5 bước xử lý ảnh, và danh mục truyện đa nguồn (JP / KR / CN).
2. **Trình đọc AI Trực tiếp (AI Live Reader Studio)**: Hỗ trợ cuộn dọc Webtoon & lật trang Manga, chuyển đổi tức thì 6 ngôn ngữ đích, 4 chế độ lớp phủ (*AI Inpaint Sạch*, *Chạm xem Song ngữ*, *X-Ray Khung OCR*, *Ảnh Raw gốc*), cùng ngăn chỉnh sửa từng bong bóng thoại theo thời gian thực.
3. **Nguồn Ngoại & Hàng đợi Tải trang (Source Connectors & Crawl Queue)**: Quản lý bộ kết nối các trang truyện quốc tế, theo dõi độ trễ proxy, tiến trình tải trước (prefetch) và hàng đợi dịch hàng loạt chương.
4. **Từ điển Ngữ cảnh & Xưng hô (AI Glossary & Typesetting)**: Bảng khóa tên riêng, xưng hô quan hệ nhân vật và chọn phông chữ dàn trang khung thoại.
