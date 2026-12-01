# 💌 Thiệp Cưới “Phong Bì & Thư Tay” — Thanh Thuý & Minh Vít

Thiết kế theo **Hướng 3 — “Phong bì & Thư tay”** kết hợp **Bảng màu C (Xanh xô thơm & Hồng phấn)** và bộ 3 font **Dancing Script · Fraunces · Lora**:
- Mở đầu bằng **phong bì giấy vân mỹ thuật** lót họa tiết hoa màu nước, buộc ruy-băng hồng phấn và **con dấu sáp chữ Hỷ (`囍`)** tách vỡ khi chạm, lá thư tay trượt mở 3D.
- Các trang thư có vân giấy cotton, mép giấy xé, băng keo giấy washi, góc kẹp ảnh vàng đồng và cành lá xô thơm · hồng phấn màu nước.

---

## 1. Cách thêm ảnh cưới vào thư mục `images/`
Chép ảnh vào thư mục `images/` theo đúng tên dưới đây (khi chưa có ảnh, trang thư sẽ hiển thị khung giấy màu nước chờ thanh lịch):

| Tên file | Vị trí xuất hiện | Tỉ lệ gợi ý |
|---|---|---|
| `hero.jpg` | Ảnh chính khung vòm đầu thư (ảnh vườn thông) | Dọc `3:4` hoặc `9:16` |
| `co-dau.jpg` | Khung chân dung bầu dục Cô Dâu | Dọc `3:4` |
| `chu-re.jpg` | Khung chân dung bầu dục Chú Rể | Dọc `3:4` |
| `album-1.jpg` … `album-7.jpg` | Scrapbook ảnh dán băng keo washi (`1` & `6` khổ cao, `4` khổ ngang) + dải ảnh chạy ngang | Tuỳ ý |
| `thank-you.jpg` | Ảnh khung vòm phần Tái bút (Lời cảm ơn cuối thư) | Dọc `3:4` |
| `qr-co-dau.jpg` | Mã QR BIDV Cô Dâu (`8887541621`) | Vuông `1:1` |
| `qr-chu-re.jpg` | Mã QR ngân hàng Chú Rể | Vuông `1:1` |
| `og.jpg` | Ảnh xem trước khi gửi link qua Zalo / Messenger / Facebook | Ngang `1200×630` |

> **Mẹo tối ưu cho điện thoại:** Nên nén ảnh dạng `.jpg` hoặc `.webp` nhẹ dưới `500KB/ảnh` để khách mở từ Zalo tải tức thì.

## 2. Nhạc nền
Chép bản nhạc MP3 yêu thích vào `music/nhac-nen.mp3`. Có thể đổi tên bài hát hiển thị cạnh đĩa than tại `CONFIG.songTitle` trong `script.js`.

## 3. Cá nhân hóa tên khách mời trên phong bì & đầu thư
- Thêm `?khach=Ten-Khach` vào cuối đường dẫn khi gửi thiệp:
  - Ví dụ: `https://ten-mien-cua-ban/?khach=Anh-Nam-Chi-Lan`
  - Phong bì ngoài, lá thư trượt ra, lời chào *“Thân gửi ... thương mến”* và ô tên trong RSVP / Sổ lưu bút sẽ tự động điền **“Anh Nam Chi Lan”**.
- Xem nhanh nội dung thư không cần qua bước mở phong bì: thêm `?mo=1`.

## 4. Lưu RSVP & Lời chúc về Google Sheets (tuỳ chọn)
Mặc định dữ liệu lưu trên trình duyệt khách (`localStorage`). Nếu muốn thu thập toàn bộ xác nhận tham dự & lời chúc về Google Sheets, tạo Google Apps Script Web App nhận `POST` rồi dán URL vào `CONFIG.sheetEndpoint` ở đầu `script.js`.
