# Thiệp đám hỏi & vu quy bên nhà gái

Thiệp mời tĩnh viết bằng HTML, CSS và JavaScript thuần.

## Chạy thử

Mở `index.html` bằng Live Server trong VS Code hoặc phục vụ thư mục này bằng một web server tĩnh.

## Cá nhân hóa khách mời

Thêm tên vào tham số `khach`; ví dụ `?khach=Anh%20Quân`. Tên được giải mã tự động và hiển thị trên bìa thiệp. Nếu không có tên, thiệp hiển thị “Quý khách”.

## Cấu hình

- `js/config.js`: URL Firebase Realtime Database, giờ sự kiện, ảnh, địa điểm và lịch trình.
- `assets/`: ảnh đã tối ưu và nhạc MP3.

Lưu bút cần cấu hình `dbUrl` và Firebase Realtime Database Rules cho nhánh `wishes`. Phản hồi tham dự sử dụng nhánh `rsvp`.

## Triển khai

Trang được xuất bản bằng GitHub Pages từ nhánh `main`, thư mục gốc `/`.
Link chính thức: https://nguyenphunghieumomo-prog.github.io/thiep-cuoi/
