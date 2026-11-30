CHƯƠNG 4. CÁC BƯỚC CHI TIẾT TRIỂN KHAI LÊN CLOUD (RENDER)

4.1. Chuẩn bị mã nguồn
Trước khi đưa hệ thống lên nền tảng Public Cloud, mã nguồn dự án UNIQLO Clothes-Shop được tổ chức hoàn chỉnh và kiểm thử chạy ổn định ở môi trường cục bộ (localhost:3000) với cấu trúc thư mục như sau:
- server/: Chứa mã nguồn Backend Node.js + Express (server/index.js), lớp kết nối cơ sở dữ liệu kép PostgreSQL/SQLite (server/db.js) và middleware phân quyền JWT 3 cấp (server/middleware/auth.js).
- public/: Chứa toàn bộ giao diện đa trang thuần Việt (index.html, products.html, product-detail.html, cart.html, checkout.html, order-confirm.html, track-order.html, login.html, register.html, account.html, support.html, admin.html) cùng các tệp CSS và JavaScript.
- package.json và package-lock.json: Khai báo các thư viện phụ thuộc (express, pg, bcryptjs, jsonwebtoken, cors, dotenv) cùng kịch bản khởi chạy "start": "node server/index.js".
- render.yaml: Tệp cấu hình Render Blueprint (Infrastructure as Code) cho phép khởi tạo đồng thời Cơ sở dữ liệu PostgreSQL (clothes-shop-db) và Web Service (uniqlo-clothes-shop-cloud).
- .gitignore: Loại trừ các tệp không cần thiết hoặc nhạy cảm (node_modules/, data/, .env, *.log, *.rar, ~$*) trước khi đẩy lên GitHub.

4.2. Đẩy mã nguồn lên GitHub
1. Truy cập https://github.com/new, tạo kho lưu trữ (Repository) mới với tên clothes-shop-cloud ở chế độ Public.
2. Mở Terminal tại thư mục dự án D:\tlzl\baocapdientoan và thực hiện các lệnh Git để khởi tạo, đóng gói và đẩy toàn bộ mã nguồn lên nhánh main:
   git init
   git add .
   git config --global user.name "Anhquanpi05"
   git config --global user.email "anhquan@example.com"
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/Anhquanpi05/clothes-shop-cloud.git
   git push -u origin main
3. Kiểm tra lại trên trình duyệt tại địa chỉ https://github.com/Anhquanpi05/clothes-shop-cloud để xác nhận đầy đủ các thư mục server/, public/, package.json và render.yaml đã được tải lên.

[Chèn Hình 4.1: Kho mã nguồn dự án đã được đẩy thành công lên GitHub — dùng ảnh: images/hinh-5-1.png]

4.3. Tạo cơ sở dữ liệu PostgreSQL trên Render
1. Truy cập https://render.com và đăng nhập bằng tài khoản GitHub (Anhquanpi05).
2. Nhóm lựa chọn sử dụng Managed PostgreSQL của Render (tích hợp đồng bộ trong cùng Region với Web Service, không cần add thẻ tín dụng cho gói Free).
3. Thông số khởi tạo Cơ sở dữ liệu:
   - Tên dịch vụ (Name): clothes-shop-db
   - Tên Database: clothes_shop
   - Tài khoản quản trị (User): shop_admin
   - Gói dịch vụ (Plan): Free ($0/tháng, 256 MB RAM, 1 GB SSD)
4. Sau khi tạo thành công (trạng thái Available), hệ thống Render cung cấp chuỗi kết nối nội bộ (Internal Database URL) để Web Service kết nối trực tiếp tới PostgreSQL qua đường truyền bảo mật TLS/SSL. Khi ứng dụng khởi chạy lần đầu, tệp server/db.js tự động thực thi các câu lệnh CREATE TABLE IF NOT EXISTS để khởi tạo đủ 7 bảng (users, products, orders, order_items, subscribers, reviews, contacts) và nạp sẵn dữ liệu mẫu 16 sản phẩm thuần Việt.

[Chèn Hình 4.2: Giao diện Database clothes-shop-db trên Render trạng thái Available — chụp thêm ảnh trang clothes-shop-db]

4.4. Tạo Web Service trên Render
Trên Render Dashboard, nhóm triển khai bằng tính năng Blueprint (đọc tự động từ tệp render.yaml):
1. Tại giao diện chính Render Dashboard, nhấn nút + New -> chọn Blueprint.
2. Cấp quyền cho Render truy cập kho GitHub Anhquanpi05/clothes-shop-cloud.

[Chèn Hình 4.3: Màn hình kết nối kho GitHub trên Render — dùng ảnh: images/hinh-5-2.jpg]

3. Nhập tên Blueprint là clothes-shop-blueprint, chọn nhánh main. Render tự động nhận diện 2 tài nguyên từ render.yaml: Create database clothes-shop-db và Create web service uniqlo-clothes-shop-cloud.
4. Các thông số vận hành của Web Service uniqlo-clothes-shop-cloud:
   - Runtime: Node
   - Build Command: npm install
   - Start Command: npm start
   - Health Check Path: /api/health
   - Instance Type: Free ($0/tháng)
5. Nhấn Deploy Blueprint để Render tiến hành đồng bộ và khởi tạo cả hai dịch vụ.

[Chèn Hình 4.4: Màn hình Blueprint với 2 dịch vụ hoạt động — dùng ảnh: images/hinh-2-2-blueprint.png]

4.5. Khai báo biến môi trường (Environment Variables)
Để đảm bảo tính bảo mật (không lưu khóa bí mật hay chuỗi kết nối trực tiếp trong mã nguồn GitHub công khai), toàn bộ thông số nhạy cảm được khai báo trong mục Environment của Web Service uniqlo-clothes-shop-cloud trên Render:
- NODE_ENV = production (Chế độ vận hành chính thức).
- DATABASE_URL = <Internal Database URL của clothes-shop-db> (Tự động liên kết từ Blueprint để server/db.js chuyển từ SQLite sang PostgreSQL).
- JWT_SECRET = <Chuỗi bí mật ngẫu nhiên do Render sinh tự động> (Dùng để ký và xác thực phiên đăng nhập JWT).
- SIEUTHICODE_API_URL = https://api.sieuthicode.net/historyapimbbankv2/<TOKEN> (Đường dẫn API kiểm tra lịch sử giao dịch MB Bank phục vụ đối soát thanh toán VietQR tự động).

Sau khi thêm hoặc chỉnh sửa biến môi trường, nhấn Save, rebuild, and deploy để máy chủ áp dụng cấu hình mới.

[Chèn Hình 4.5: Cấu hình Environment Variables của uniqlo-clothes-shop-cloud trên Render — chụp thêm ảnh tab Environment, ẩn giá trị nhạy cảm]

4.6. Deploy và theo dõi nhật ký hệ thống (Logs)
1. Trong quá trình triển khai, mở mục Logs trên thanh menu bên trái của dịch vụ uniqlo-clothes-shop-cloud để theo dõi tiến trình cài đặt và khởi chạy theo thời gian thực.
2. Khi quá trình build hoàn tất, nhật ký hiển thị dòng thông báo:
   ==> Running 'npm start'
   > node server/index.js
   [UNIQLO CLOTHES-SHOP] Server running on http://localhost:10000 (PostgreSQL)
   ==> Your service is live
   ==> Available at your primary URL https://uniqlo-clothes-shop-cloud.onrender.com
3. Đồng thời Render kích hoạt cơ chế Auto-Deploy: mỗi khi nhóm cập nhật mã nguồn và chạy lệnh git push lên nhánh main, Render tự động kéo bản mới về build lại trong 1 đến 2 phút.

[Chèn Hình 4.6: Nhật ký Logs trạng thái Live của Web Service trên Render — dùng ảnh: images/hinh-5-5.jpg]

4.7. Kiểm tra hoạt động sau khi triển khai
Sau khi trạng thái chuyển sang Live màu xanh, nhóm tiến hành kiểm tra thực tế trên đường dẫn công khai https://uniqlo-clothes-shop-cloud.onrender.com:
1. Kiểm tra API Healthcheck: Truy cập https://uniqlo-clothes-shop-cloud.onrender.com/api/health trả về {"status":"ok","database":"postgresql",...}, chứng minh Web Service đã kết nối thông suốt với Managed PostgreSQL trên Cloud.
2. Kiểm tra giao diện và dữ liệu động: Mở trang chủ (index.html), trang sản phẩm (products.html) và trang chi tiết (product-detail.html) để xác nhận 16 sản phẩm thuần Việt kèm hình ảnh thực tế được nạp động từ PostgreSQL qua /data/products.js.
3. Kiểm tra luồng nghiệp vụ đầu cuối: Thực hiện tìm kiếm Live Search, thêm giỏ hàng, áp dụng Voucher, chọn địa chỉ 63 tỉnh thành, đặt đơn chuyển khoản VietQR MB Bank. kiểm tra đối soát tự động qua api.sieuthicode.net và tra cứu đơn hàng tại track-order.html.

4.8. Cấp quyền quản trị viên (Admin)
Hệ thống áp dụng mô hình phân quyền 3 cấp (RBAC) được khởi tạo và bảo vệ bởi server/middleware/auth.js và server/db.js:
1. Khách hàng (customer): Mọi người dùng đăng ký mới qua register.html mặc định được gán role = 'customer'.
2. Admin cấp dưới (admin): Hệ thống khởi tạo sẵn 2 tài khoản quản trị cấp dưới là admin1@uniqlo.vn (Nhân viên Kho) và admin2@uniqlo.vn (Nhân viên Đơn) với mật khẩu Admin@123. Hai tài khoản này được truy cập admin.html để xem thống kê, duyệt đơn hàng, thêm/sửa/xóa sản phẩm, cấp Voucher cho khách hàng và xử lý yêu cầu hỗ trợ, nhưng bị chặn quyền truy cập API quản lý tài khoản Admin.
3. Admin gốc (super_admin): Tài khoản admin@uniqlo.vn (mật khẩu Admin@123) được cấu hình tự động nâng cấp lên quyền super_admin ngay khi khởi động server/db.js. Admin gốc có toàn quyền vận hành hệ thống và mở thêm mục Quản Lý Tài Khoản Admin trên admin.html để tạo mới hoặc xóa các tài khoản Admin cấp dưới (hệ thống chặn tự xóa tài khoản super_admin).

[Chèn Hình 4.7: Giao diện Quản Lý Tài Khoản Admin phân quyền 3 cấp — dùng ảnh: images/hinh-6-6.png]

4.9. Một số sự cố thường gặp và cách khắc phục
1. Sự cố độ trễ 30–50 giây ở lượt truy cập đầu tiên (Cold Start):
   - Nguyên nhân: Gói Free của Render tự động đưa Web Service vào trạng thái ngủ (spin down) sau 15 phút không có truy cập.
   - Cách khắc phục: Chờ khoảng 30–50 giây để container khởi động lại ở lần truy cập đầu tiên; các thao tác tiếp theo sẽ phản hồi tức thời.
2. Sự cố thanh toán chuyển khoản không tự động xác nhận "Đã thanh toán":
   - Nguyên nhân: Sai đường dẫn endpoint trong biến môi trường SIEUTHICODE_API_URL (ví dụ dùng nhầm historyapimbv3 trả về trang HTML thay vì JSON) hoặc khách hàng sửa nội dung chuyển khoản làm mất mã đơn UQ....
   - Cách khắc phục: Cập nhật đúng đường dẫn https://api.sieuthicode.net/historyapimbbankv2/<TOKEN> trong Environment trên Render, đồng thời bổ sung hàm syncPendingBankOrders() tự động đồng bộ trạng thái mỗi khi truy vấn đơn hàng ở track-order.html, account.html và admin.html.
3. Sự cố giao diện trên mạng chưa cập nhật sau khi đẩy code mới:
   - Nguyên nhân: Trình duyệt lưu bộ nhớ đệm (cache) tệp HTML/JS cũ hoặc Render chưa chạy xong quá trình deploy.
   - Cách khắc phục: Thiết lập header Cache-Control: no-store cho /data/products.js, kiểm tra mục Events/Logs trên Render đã báo Live và nhấn tổ hợp phím Ctrl + Shift + R trên trình duyệt.
4. Sự cố kết nối PostgreSQL từ máy chủ Node.js bị từ chối SSL:
   - Nguyên nhân: Managed PostgreSQL trên Render yêu cầu kết nối mã hóa TLS/SSL.
   - Cách khắc phục: Cấu hình ssl: { rejectUnauthorized: false } trong đối tượng Pool của thư viện pg khi biến DATABASE_URL được thiết lập trên môi trường Cloud.
