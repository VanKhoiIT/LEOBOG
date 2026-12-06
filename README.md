# LEOBOG Hi75C Pro — LED RGB Studio

Web App điều khiển và tự thiết kế hiệu ứng LED RGB trực tiếp cho bàn phím cơ **LEOBOG Hi75C Pro** qua **WebHID** (không cần cài phần mềm, chạy trực tiếp trên Chrome / Edge / Brave).

## Tính năng chính
- **Kết nối trực tiếp qua WebHID:** Hỗ trợ mạch cắm dây (`0x258A:0x010C` — Feature Report `0x06` 520-byte Direct Mode) và đầu thu 2.4GHz (`0x3554:0xFA09` — Output Report `0x13`).
- **Hiệu ứng Hot & Tương tác gõ phím:**
  - 13 hiệu ứng tự chạy: *Nhịp Tim & Sét → Hiện Trái Tim ❤*, *Bão Sấm Sét*, *Cực Quang*, *Sóng Cầu Vồng*, *Cyberpunk Neon*, *Sóng Gợn Tâm*, *Sao Băng*, *Mưa Matrix*, *Lửa Cháy*, *Tuyết Rơi*, *Quét Radar*, *Rắn Neon*, *Nhịp Thở*.
  - 4 hiệu ứng tương tác khi gõ phím: *Sóng Lan Tự Reset*, *Chữ Thập Laser*, *Sét Đánh Phím*, *Vệt Sáng Gõ Phím*.
- **Custom Kịch Bản:** 11 kiểu nháy đa dạng, cho phép ghép nhiều bước thao tác (chạy nối tiếp từng bước hoặc chạy chồng lớp cùng lúc), chọn phím trực tiếp, xuất/nhập file `.json`.
- **Nháy Theo Nhạc:** 6 kiểu Music Visualizer qua âm thanh Tab/Máy tính hoặc Microphone.
- **10 Bộ Màu Đặc Biệt (Special Gradient)** + chế độ tự pha 3 màu Gradient.

## Chạy ở máy cá nhân (Local)
```bash
npm install
npm run dev
```
Sau đó mở trình duyệt Chrome/Edge tại `http://localhost:5173`.

