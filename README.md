# Thiệp đám hỏi & vu quy bên nhà gái

Thiệp mời tĩnh viết bằng HTML, CSS và JavaScript thuần.

## Chạy thử

Mở `index.html` bằng Live Server trong VS Code hoặc phục vụ thư mục này bằng một web server tĩnh.

## Cá nhân hóa khách mời

Link riêng có dạng `?khach=<tên đã mã hóa>`. Tên được giải mã tự động, hiển thị trên bìa, điền sẵn vào form xác nhận và gửi kèm phản hồi RSVP. Nếu không có tên, thiệp hiển thị “Quý khách”.

Trong Google Sheet gắn với Apps Script, chạy lại `onOpen` hoặc tải lại Sheet để hiện menu **Tạo link**. Chọn **Tạo link → Tạo link và tin nhắn mời**; lần đầu script tạo tab `KhachMoi` và tiêu đề. Nhập tên khách ở cột A từ dòng 2, rồi chạy mục menu đó để tạo link ở cột B và tin nhắn soạn sẵn ở cột C.

## Cấu hình

- `js/config.js`: URL Apps Script RSVP, URL Firebase lưu bút, giờ sự kiện, ảnh, địa điểm và lịch trình.
- `assets/`: ảnh đã tối ưu và nhạc MP3.

Lưu bút cần cấu hình `dbUrl` và Firebase Realtime Database Rules cho nhánh `wishes`. RSVP được ghi vào tab `RSVP` bởi Apps Script Web App; `rsvpUrl` phải trỏ đến URL `/exec` đã triển khai.

## Triển khai

Trang được xuất bản bằng GitHub Pages từ nhánh `main`, thư mục gốc `/`.
Link chính thức: https://nguyenphunghieumomo-prog.github.io/thiep-cuoi/
