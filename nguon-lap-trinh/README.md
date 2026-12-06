# Sổ Hành Trình — mã giao diện

Giao diện lập lịch được xây dựng bằng React, Vite và Leaflet. Dữ liệu lịch trình lưu trong trường `planner` của sổ trực tuyến; cẩm nang, checklist, album và Góc của Viu tiếp tục dùng giao diện trong `public/so-cu/`. Khóa truy cập riêng không được lưu trong kho mã.

Để chạy và kiểm tra:

```sh
npm ci
npm test
npm run dev
npm run build
```

Để xuất bản lên GitHub Pages, chép nội dung thư mục `dist/` vào thư mục gốc của kho và kiểm tra trước khi đẩy lên nhánh xuất bản. Cấu hình đường dẫn gốc hiện là `/so-hanh-trinh/`.

Sổ trực tuyến dùng đường dẫn riêng. Nếu đổi trình duyệt hoặc thiết bị, cần mở bằng đường dẫn riêng tương ứng; không đưa khóa vào mã nguồn hoặc kho công khai. Phần lưu lịch trình dùng kiểm tra phiên bản để tránh ghi đè thay đổi từ cửa sổ khác. Nút sao lưu ở giao diện lập lịch xuất lịch trình; nút sao lưu trong phần sổ cũ xuất nội dung và ảnh của sổ cũ.
