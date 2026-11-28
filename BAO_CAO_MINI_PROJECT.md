# BÁO CÁO MINI PROJECT HỌC PHẦN ĐIỆN TOÁN ĐÁM MÂY

**ĐỀ TÀI:** XÂY DỰNG VÀ TRIỂN KHAI WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN THỜI TRANG **UNIQLO CLOTHES-SHOP** THEO KIẾN TRÚC HƯỚNG DỊCH VỤ TRÊN NỀN TẢNG PUBLIC CLOUD (RENDER)

---

## THÔNG TIN CHUNG

- **Học phần:** Điện toán đám mây
- **Nhóm thực hiện:** Nhóm ... (03 thành viên)
  1. Nguyễn Anh Quân (Nhóm trưởng)
  2. Nguyễn Minh Quân
  3. Nguyễn Thế Sơn
- **Giảng viên hướng dẫn:** .........................................
- **Nền tảng Public Cloud lựa chọn:** Render (Mô hình PaaS — Web Service + Managed PostgreSQL)
- **Kho mã nguồn:** `uniqlo-clothes-shop-cloud` (Node.js / Express RESTful API + HTML/CSS/JS thuần Việt + PostgreSQL / SQLite)

---

## MỤC LỤC

1. **PHẦN 1:** Mô tả bài toán / vấn đề mà Mini Project giải quyết
2. **PHẦN 2:** Dịch vụ Public Cloud được lựa chọn (Render)
3. **PHẦN 3:** Phân công công việc trong nhóm (03 thành viên)
4. **PHẦN 4:** Kế hoạch dự kiến hoàn thành Mini Project
5. **PHẦN 5:** Các bước chi tiết để triển khai (Deploy) lên dịch vụ Cloud đã chọn
6. **PHẦN 6:** Kết quả sau khi triển khai và hướng dẫn sử dụng
7. **PHẦN 7:** Kết luận và hướng phát triển

---

## PHẦN 1: MÔ TẢ BÀI TOÁN / VẤN ĐỀ MÀ MINI PROJECT GIẢI QUYẾT

### 1.1. Bối cảnh thực tế và lý do chọn đề tài
Trong bối cảnh chuyển đổi số và thương mại điện tử phát triển mạnh mẽ, các cửa hàng kinh doanh thời trang vừa và nhỏ đối mặt với hai nhóm thách thức lớn khi xây dựng kênh bán hàng trực tuyến:

1. **Thách thức về nghiệp vụ và quản lý hệ thống:**
   Một website bán hàng đạt chuẩn không thể chỉ là trang web tĩnh trưng bày hình ảnh sản phẩm. Hệ thống phải giải quyết trọn vẹn quy trình nghiệp vụ thực tế: phân loại danh mục, tìm kiếm, xem chi tiết biến thể (kích thước, màu sắc, tồn kho), quản lý giỏ hàng, đặt hàng, theo dõi trạng thái đơn hàng, và đặc biệt là hệ thống **quản trị phân cấp (RBAC)** cho phép Admin gốc quản lý các nhân viên quản trị cấp dưới (Admin 1, Admin 2) cùng toàn bộ danh mục sản phẩm và đơn hàng.
2. **Thách thức về hạ tầng và chi phí vận hành:**
   Theo nội dung học phần *Bài 1 (Tổng quan Điện toán đám mây)* và *Bài 2 (Các loại hình đám mây)*, việc tự đầu tư máy chủ vật lý tại chỗ (On-premises) đòi hỏi chi phí đầu tư ban đầu cao (CapEx), nhân sự bảo trì liên tục và khó mở rộng khi lưu lượng truy cập tăng đột biến vào các dịp khuyến mãi. Bằng cách áp dụng **kiến trúc hướng dịch vụ (SOA — Bài 3)** kết hợp triển khai trên **Public Cloud mô hình PaaS**, nhóm có thể tách biệt các dịch vụ nghiệp vụ, tận dụng tài nguyên ảo hóa linh hoạt, giảm chi phí xuống mức tối ưu và đưa sản phẩm ra Internet nhanh chóng.

### 1.2. Mục tiêu và nội hàm của bài toán
Mini Project xây dựng **Hệ thống Website Thương mại điện tử Thời trang UNIQLO Clothes-Shop** hoàn chỉnh sau quá trình phân tích thiết kế hệ thống, gồm 3 tầng kiến trúc tách biệt:

1. **Tầng trình diễn (Presentation Layer — Frontend):**
   - Giao diện đa trang thuần Việt, phản hồi (responsive) trên máy tính và thiết bị di động: Trang chủ (`index.html`), Danh sách & Lọc sản phẩm (`products.html`), Chi tiết sản phẩm (`product-detail.html`), Giỏ hàng (`cart.html`), Thanh toán (`checkout.html`), Xác nhận đơn (`order-confirm.html`), Đăng nhập/Đăng ký (`login.html`, `register.html`), Tài khoản khách hàng (`account.html`) và Bảng điều khiển Quản trị (`admin.html`).
   - Dữ liệu sản phẩm được nạp động từ endpoint `/data/products.js` kết nối trực tiếp cơ sở dữ liệu, đảm bảo mọi thay đổi từ trang Quản trị (thêm/sửa/xóa sản phẩm, đổi giá, trừ tồn kho) đều phản ánh tức thời ra giao diện người dùng.

2. **Tầng dịch vụ nghiệp vụ (Business Logic Layer — Backend RESTful API theo SOA):**
   Xây dựng trên nền tảng Node.js + Express, tổ chức thành các dịch vụ độc lập, vô trạng thái (stateless), giao tiếp qua giao thức HTTP/JSON:
   - **Auth Service (`/api/auth/*`):** Đăng ký, đăng nhập, cập nhật thông tin cá nhân, mã hóa mật khẩu bằng thuật toán `bcryptjs` (salt 10 vòng) và cấp phát phiên làm việc bằng `JWT` (JSON Web Token, thời hạn 7 ngày).
   - **Catalog Service (`/api/products`, `/data/products.js`):** Truy vấn danh sách 16+ sản phẩm thời trang Nam/Nữ/Trẻ em/Giữ nhiệt, hỗ trợ CRUD sản phẩm cho quản trị viên.
   - **Order Service (`/api/orders/*`):** Tiếp nhận đơn đặt hàng, kiểm tra tồn kho nguyên tử (atomic stock check) cho từng sản phẩm, tính tổng tiền phía máy chủ (chống gian lận giá từ client), sinh mã đơn `UQ...`, lưu chi tiết đơn và tự động trừ số lượng tồn kho.
   - **Admin & RBAC Service (`/api/admin/*`):**
     - Phân quyền 3 cấp: `customer` (Khách hàng), `admin` (Admin cấp dưới: Admin 1, Admin 2 — được duyệt đơn hàng và quản lý sản phẩm), và `super_admin` (Admin gốc — toàn quyền, bao gồm tạo mới và xóa tài khoản Admin cấp dưới).
     - Thống kê doanh thu (loại trừ đơn đã hủy), tổng đơn hàng, tổng sản phẩm, tổng khách hàng.

3. **Tầng lưu trữ dữ liệu (Data Layer — Dual Database Adapter):**
   - Thiết kế lớp trừu tượng `server/db.js` hỗ trợ đồng thời **PostgreSQL** (`pg` Pool với SSL) khi triển khai trên Public Cloud Render và **SQLite** tích hợp (`node:sqlite`) khi chạy kiểm thử cục bộ.

### 1.3. Phân tích Input / Output chi tiết của hệ thống

| STT | Nhóm chức năng | Tác nhân | Đầu vào (Input) | Xử lý cốt lõi (Process) | Đầu ra (Output) |
|---|---|---|---|---|---|
| 1 | **Đăng ký tài khoản** | Khách hàng | Họ tên, Email, Mật khẩu | Kiểm tra trùng Email, băm mật khẩu `bcryptjs`, lưu bảng `users` với `role = 'customer'`, tạo JWT | Thông tin tài khoản + `JWT Token` |
| 2 | **Đăng nhập & Phân quyền** | Khách hàng, Admin 1/2, Admin gốc | Email, Mật khẩu | So khớp hash mật khẩu, đọc `role` (`customer`, `admin`, `super_admin`), ký JWT | `JWT Token` + điều hướng theo quyền |
| 3 | **Xem & Lọc sản phẩm** | Khách hàng | Danh mục (`men`, `women`, `kids`, `sale`), từ khóa (`q`), khoảng giá, sắp xếp | Truy vấn bảng `products` qua `/data/products.js` hoặc `/api/products` | Danh sách sản phẩm kèm ảnh, giá, màu, size |
| 4 | **Đặt hàng (Checkout)** | Khách hàng | Email, SĐT, Địa chỉ, Phương thức vận chuyển/thanh toán, Giỏ hàng `[{productId, size, color, qty}]` | Kiểm tra `stock >= qty`, tính `subtotal + shipping`, tạo bản ghi `orders` + `order_items`, trừ `stock` | Mã đơn hàng `UQ...`, trang xác nhận đơn |
| 5 | **Theo dõi đơn hàng** | Khách hàng | `JWT Token` | Truy vấn `orders` theo `user_id` kết hợp `order_items` | Danh sách đơn hàng & trạng thái xử lý |
| 6 | **Quản lý sản phẩm (CRUD)** | Admin 1/2, Admin gốc | Tên, danh mục, giá bán, giá gốc, tồn kho, size, màu, URL ảnh, mô tả | Xác thực `requireAdmin`, thực thi `INSERT / UPDATE / DELETE` trên `products` | Dữ liệu sản phẩm cập nhật tức thời |
| 7 | **Xử lý đơn & Thống kê** | Admin 1/2, Admin gốc | `order_id`, trạng thái mới (`confirmed`, `shipping`, `delivered`, `cancelled`) | Cập nhật `status` trong `orders`; tổng hợp doanh thu & số lượng | Trạng thái mới, số liệu Dashboard |
| 8 | **Quản lý Admin cấp dưới** | Chỉ Admin gốc (`super_admin`) | Họ tên, Email, Mật khẩu, SĐT hoặc `admin_id` cần xóa | Xác thực `requireSuperAdmin`, tạo `role = 'admin'` hoặc xóa (chặn xóa `super_admin`) | Danh sách Admin cập nhật |

### 1.4. Sơ đồ kiến trúc hệ thống (SOA trên Public Cloud)

```mermaid
flowchart LR
    Client["Trình duyệt người dùng (PC / Mobile)"] -->|HTTPS| RenderWeb["Render Web Service (Node.js + Express)"]
    RenderWeb -->|Static HTML/CSS/JS| UI["Giao diện đa trang (public/*.html)"]
    RenderWeb -->|Dynamic JS /data/products.js| Catalog["Catalog Service"]
    RenderWeb -->|REST API /api/*| Services["Auth / Order / Admin / RBAC Services"]
    Catalog -->|pg Pool / TLS| Postgres[("Render Managed PostgreSQL")]
    Services -->|pg Pool / TLS| Postgres
```

### 1.5. Thiết kế cơ sở dữ liệu (ERD & Từ điển dữ liệu)

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "places"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "referenced_in"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string phone
        string gender
        string role
        timestamp created_at
    }
    PRODUCTS {
        int id PK
        string name
        string category
        string subcategory
        int price
        int original_price
        text colors
        text sizes
        text image
        text image2
        string badge
        int stock
        int featured
    }
    ORDERS {
        string id PK
        int user_id FK
        string customer_name
        string customer_phone
        text address
        string payment_method
        int total
        string status
        timestamp created_at
    }
    ORDER_ITEMS {
        int id PK
        string order_id FK
        int product_id FK
        string name
        string color
        string size
        int qty
        int price
    }
```

**Đặc tả các bảng dữ liệu:**
- **Bảng `users`:** Lưu thông tin người dùng và phân quyền (`customer`, `admin`, `super_admin`).
- **Bảng `products`:** Lưu 16+ sản phẩm thời trang thuần Việt kèm ảnh thực tế, giá bán, giá gốc, mảng màu sắc (`JSON`), mảng kích thước (`JSON`), tồn kho (`stock`).
- **Bảng `orders`:** Lưu thông tin đơn hàng (mã `UQ...`), thông tin giao hàng, phương thức thanh toán (`cod`, `bank`, `momo`), tổng tiền và trạng thái (`confirmed`, `shipping`, `delivered`, `cancelled`).
- **Bảng `order_items`:** Lưu chi tiết từng sản phẩm thuộc đơn hàng (liên kết khóa ngoại `ON DELETE CASCADE` với `orders`).

### 1.6. Đặc tả các API chính (RESTful Endpoints)

| Phương thức | Endpoint | Quyền truy cập | Chức năng |
|---|---|---|---|
| `GET` | `/api/health` | Công khai | Kiểm tra trạng thái Web Service và kết nối Database |
| `GET` | `/data/products.js` | Công khai | Xuất dữ liệu sản phẩm trực tiếp từ DB cho giao diện |
| `GET` | `/api/products` | Công khai | Lấy danh sách sản phẩm dạng JSON |
| `POST` | `/api/auth/register` | Công khai | Đăng ký tài khoản khách hàng mới |
| `POST` | `/api/auth/login` | Công khai | Đăng nhập và nhận `JWT Token` |
| `GET` | `/api/auth/me` | Đã đăng nhập | Lấy thông tin tài khoản hiện tại |
| `PUT` | `/api/auth/profile` | Đã đăng nhập | Cập nhật họ tên, SĐT, giới tính |
| `POST` | `/api/orders` | Công khai / Đã ĐN | Tạo đơn hàng mới và trừ tồn kho |
| `GET` | `/api/orders/my` | Đã đăng nhập | Lấy lịch sử đơn hàng của khách hàng |
| `GET` | `/api/orders/:id` | Công khai | Xem chi tiết đơn hàng vừa đặt |
| `GET` | `/api/admin/stats` | `admin` / `super_admin` | Thống kê doanh thu, đơn hàng, sản phẩm, khách hàng |
| `GET` | `/api/admin/orders` | `admin` / `super_admin` | Lấy toàn bộ danh sách đơn hàng |
| `PATCH` | `/api/admin/orders/:id/status` | `admin` / `super_admin` | Cập nhật trạng thái đơn hàng |
| `POST/PUT/DELETE` | `/api/products/:id` | `admin` / `super_admin` | Thêm, sửa, xóa sản phẩm |
| `GET/POST/DELETE` | `/api/admin/admins/:id` | Chỉ `super_admin` | Quản lý tài khoản Admin 1, Admin 2 (Admin cấp dưới) |

---

## PHẦN 2: DỊCH VỤ PUBLIC CLOUD ĐƯỢC LỰA CHỌN

### 2.1. Thông tin cơ bản về dịch vụ Render
**Render** (`https://render.com`) là nhà cung cấp dịch vụ Public Cloud quy mô vừa và hiện đại hoạt động theo mô hình **PaaS (Platform as a Service)**. Render cho phép triển khai ứng dụng web (Node.js, Python, Go, Docker...) và cơ sở dữ liệu quản lý (**Managed PostgreSQL**) trực tiếp từ kho mã nguồn GitHub/GitLab.

**Thông số gói dùng thử (Free Plan) phù hợp cho đồ án:**
- **Chi phí:** $0/tháng cho cả Web Service và PostgreSQL dùng thử. Đặc biệt **không yêu cầu nhập thẻ tín dụng (Credit Card)** khi tạo tài khoản và triển khai gói Free, giúp sinh viên kiểm soát tuyệt đối việc không phát sinh chi phí ngoài ý muốn.
- **Tài nguyên Web Service (Free):** 512 MB RAM, 0.1 vCPU, tự động cấp chứng chỉ bảo mật **HTTPS/SSL** miễn phí, tên miền phụ `*.onrender.com` (không cần mua tên miền riêng).
- **Tài nguyên PostgreSQL (Free):** 256 MB RAM, 1 GB lưu trữ SSD, cung cấp sẵn **Internal Database URL** (kết nối nội bộ tốc độ cao giữa Web Service và DB) và **External Database URL**.
- **Nền tảng ảo hóa (Bài 5):** Dưới lớp PaaS, Render sử dụng công nghệ ảo hóa container để cô lập hoàn toàn môi trường chạy của từng dịch vụ.

### 2.2. Giao diện và tính năng sau khi đăng nhập Render
Sau khi đăng nhập vào Render Dashboard, người dùng được cung cấp đầy đủ các công cụ quản trị Cloud:
1. **Dashboard:** Quản lý tập trung toàn bộ dịch vụ (`Web Services`, `PostgreSQL`, `Blueprints`) cùng trạng thái hoạt động (`Live`, `Deploying`, `Available`).
2. **Logs (Nhật ký thời gian thực):** Theo dõi quá trình cài đặt thư viện (`Build Logs`) và log vận hành ứng dụng (`Runtime Logs`).
3. **Metrics (Giám sát tài nguyên):** Biểu đồ theo dõi mức sử dụng CPU, RAM, băng thông theo thời gian thực.
4. **Environment (Biến môi trường):** Khai báo an toàn `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV` tách biệt khỏi mã nguồn.
5. **Auto-Deploy & Health Check:** Tự động triển khai lại mỗi khi có `git push` lên nhánh `main` và kiểm tra sức khỏe ứng dụng qua đường dẫn `/api/health`.

> *[Chèn Hình 2.1: Giao diện Dashboard của Render sau khi đăng nhập]*
> *[Chèn Hình 2.2: Giao diện cấu hình Environment Variables và Logs trên Render]*

### 2.3. Tính hợp lý của dịch vụ Render đối với bài toán
So với các nền tảng đám mây lớn như AWS, Microsoft Azure hay Google Cloud Platform (*Bài 4*) vốn yêu cầu thẻ thanh toán quốc tế để kích hoạt tài khoản và cấu hình hạ tầng phức tạp (EC2, VPC, Security Group, RDS, Load Balancer), việc lựa chọn **Render** cho Mini Project là hoàn toàn hợp lý vì:
1. **Đúng mô hình PaaS (Bài 1 & Bài 2):** Nhóm tập trung vào phân tích thiết kế hệ thống và phát triển phần mềm; toàn bộ việc cấp phát máy chủ ảo, cân bằng tải, HTTPS và bảo trì OS do Render đảm nhiệm.
2. **Đồng bộ Web Service + Managed PostgreSQL:** Cả ứng dụng Node.js và CSDL PostgreSQL đều nằm trên cùng một vùng (Region Singapore), kết nối nội bộ an toàn và dễ trình diễn khi demo.
3. **An toàn tài chính:** Không cần add thẻ tín dụng, không lo bị trừ tiền oan nếu quên tắt dịch vụ sau khi bảo vệ đồ án.

---

## PHẦN 3: PHÂN CÔNG CÔNG VIỆC TRONG NHÓM (03 THÀNH VIÊN)

Công việc được phân bổ đồng đều cho 03 thành viên theo đúng thế mạnh và các giai đoạn của dự án:

| STT | Thành viên | Vai trò chính | Nhiệm vụ chi tiết | Sản phẩm bàn giao |
|---|---|---|---|---|
| 1 | **Nguyễn Anh Quân** *(Nhóm trưởng)* | Kiến trúc hệ thống, Cloud DevOps & RBAC | - Phân tích bài toán, thiết kế kiến trúc SOA & sơ đồ ERD.<br>- Khởi tạo GitHub, cấu hình `render.yaml`, `Dockerfile`, triển khai Web Service & PostgreSQL lên Render.<br>- Thiết kế phân quyền 3 cấp (`super_admin`, `admin`, `customer`) và kiểm thử `/api/health`. | Tài liệu thiết kế, `render.yaml`, hệ thống chạy live trên `*.onrender.com` |
| 2 | **Nguyễn Minh Quân** | Phát triển Backend & Database | - Xây dựng lớp kết nối CSDL kép `server/db.js` (PostgreSQL + SQLite).<br>- Viết toàn bộ RESTful API (`server/index.js`, `server/middleware/auth.js`) cho Auth, Catalog, Order, Admin Stats.<br>- Nạp dữ liệu mẫu 16 sản phẩm thuần Việt kèm ảnh thật và xử lý trừ tồn kho. | Toàn bộ thư mục `server/`, bộ API hoàn chỉnh |
| 3 | **Nguyễn Thế Sơn** | Phát triển Frontend, Kiểm thử & Báo cáo | - Việt hóa toàn bộ giao diện đa trang `public/*.html` và `public/js/*.js`.<br>- Nối `Auth`, `Orders`, giỏ hàng, thanh toán với API JWT và xây dựng trang quản trị `public/admin.html`.<br>- Lập kịch bản kiểm thử, chụp ảnh minh họa deploy/giao diện và biên tập báo cáo ~20 trang A4. | Thư mục `public/`, bảng kiểm thử, Báo cáo & Slide demo |

---

## PHẦN 4: KẾ HOẠCH DỰ KIẾN HOÀN THÀNH MINI PROJECT

Thời gian thực hiện dự kiến là **04 tuần** (28 ngày):

| Bước | Thời gian | Nội dung thực hiện | Kết quả dự kiến | Phụ trách |
|---|---|---|---|---|
| **Bước 1: Khảo sát & Phân tích thiết kế** | Tuần 1 (Ngày 1–7) | - Chốt đề tài Website bán thời trang.<br>- Phân tích Input/Output, thiết kế 4 bảng CSDL và đặc tả 15+ REST API.<br>- Đăng ký tài khoản GitHub và Render. | Đặc tả bài toán, sơ đồ ERD, tài khoản Cloud sẵn sàng | Cả nhóm (Anh Quân chủ trì) |
| **Bước 2: Xây dựng Backend & Frontend** | Tuần 2 (Ngày 8–14) | - Lập trình Backend Express + DB kép (`SQLite` / `PostgreSQL`).<br>- Việt hóa giao diện `public/`, tích hợp ảnh thật, nối API JWT.<br>- Xây dựng phân quyền Admin gốc & Admin 1, Admin 2. | Hệ thống chạy hoàn chỉnh ở môi trường local (`localhost:3000`) | Minh Quân, Thế Sơn |
| **Bước 3: Triển khai lên Public Cloud** | Tuần 3 (Ngày 15–21) | - Đẩy mã nguồn lên GitHub.<br>- Tạo Managed PostgreSQL trên Render.<br>- Tạo Web Service, cấu hình `DATABASE_URL`, `JWT_SECRET`, deploy và kiểm tra `/api/health`. | Website chạy ổn định trên domain `https://*.onrender.com` | Anh Quân, Minh Quân |
| **Bước 4: Kiểm thử, Báo cáo & Demo** | Tuần 4 (Ngày 22–28) | - Chạy toàn bộ kịch bản kiểm thử trên môi trường Cloud.<br>- Chụp ảnh minh họa từng bước deploy và giao diện.<br>- Hoàn thiện báo cáo 07 phần và tổng duyệt demo. | Báo cáo ~20 trang A4 + kịch bản demo hoàn chỉnh | Thế Sơn + Cả nhóm |

---

## PHẦN 5: CÁC BƯỚC CHI TIẾT ĐỂ TRIỂN KHAI (DEPLOY) LÊN RENDER

### Bước 1: Chuẩn bị mã nguồn và đẩy lên GitHub
1. Kiểm tra cấu trúc dự án gồm: `server/`, `public/`, `package.json`, `render.yaml`, `.gitignore`.
2. Mở terminal tại thư mục dự án và đẩy mã nguồn lên GitHub:
   ```bash
   git init
   git add .
   git commit -m "Hoan thien Website ban thoi trang UNIQLO Clothes-Shop Cloud"
   git branch -M main
   git remote add origin https://github.com/<tai-khoan>/uniqlo-clothes-shop-cloud.git
   git push -u origin main
   ```
> *[Chèn Hình 5.1: Kho mã nguồn dự án đã được đẩy lên GitHub]*

### Bước 2: Đăng nhập Render và tạo Cơ sở dữ liệu PostgreSQL
1. Truy cập `https://render.com` → đăng nhập bằng tài khoản GitHub.
2. Tại Dashboard, nhấn **New +** → chọn **PostgreSQL**.
3. Nhập thông số cấu hình:
   - **Name:** `clothes-shop-db`
   - **Database:** `clothes_shop`
   - **User:** `shop_admin`
   - **Region:** Singapore (tối ưu tốc độ truy cập tại Việt Nam)
   - **Plan:** **Free** ($0/month).
4. Nhấn **Create Database**, chờ khoảng 1–2 phút đến khi trạng thái chuyển thành **Available**.
5. Vào mục **Connections**, sao chép chuỗi **Internal Database URL**.

> *[Chèn Hình 5.2: Màn hình tạo mới PostgreSQL gói Free trên Render]*
> *[Chèn Hình 5.3: Trang thông tin Database với Internal Database URL]*

### Bước 3: Tạo Web Service và kết nối kho GitHub
1. Quay lại Dashboard, nhấn **New +** → chọn **Web Service**.
2. Chọn **Build and deploy from a Git repository** → nhấn **Connect** tại repository `uniqlo-clothes-shop-cloud`.
3. Điền thông số triển khai:
   - **Name:** `uniqlo-clothes-shop-cloud`
   - **Region:** Singapore
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free** ($0/month).

> *[Chèn Hình 5.4: Màn hình cấu hình Build Command và Start Command cho Web Service]*

### Bước 4: Cấu hình Biến môi trường và Hoàn tất triển khai
1. Tại mục **Environment Variables**, thêm 3 biến:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = `<chuỗi bí mật bất kỳ, ví dụ: uniqlo_cloud_2026_secret>`
   - `DATABASE_URL` = `<dán Internal Database URL từ Bước 2>`
2. Tại mục **Advanced → Health Check Path**, nhập `/api/health`.
3. Nhấn **Create Web Service**.
4. Theo dõi cửa sổ **Logs**: khi thấy thông báo `[UNIQLO CLOTHES-SHOP] Server running on ... (PostgreSQL)` và trạng thái chuyển sang **Live**, nhấn vào đường dẫn `https://uniqlo-clothes-shop-cloud.onrender.com` để kiểm tra.

> *[Chèn Hình 5.5: Cấu hình biến môi trường DATABASE_URL và JWT_SECRET]*
> *[Chèn Hình 5.6: Nhật ký Build & Deploy thành công (trạng thái Live) trên Render]*

*(Ngoài ra, nhóm có thể dùng tính năng **Render Blueprint** với tệp `render.yaml` có sẵn để tự động khởi tạo đồng thời cả Web Service và PostgreSQL chỉ trong một bước.)*

---

## PHẦN 6: KẾT QUẢ SAU KHI TRIỂN KHAI VÀ HƯỚNG DẪN SỬ DỤNG

### 6.1. Kiểm tra kết nối Cloud và Database
Truy cập `https://<ten-app>.onrender.com/api/health` trả về phản hồi JSON:
```json
{
  "status": "ok",
  "database": "postgresql",
  "timestamp": "2026-11-28T08:00:00.000Z"
}
```
Kết quả xác nhận Web Service và Managed PostgreSQL trên Render đã kết nối thành công.

### 6.2. Các giao diện và chức năng chính của sản phẩm
1. **Trang chủ & Danh mục sản phẩm (`index.html`, `products.html`):**
   - Hiển thị thanh thông báo, menu phân loại (*Nam, Nữ, Trẻ Em, Giảm Giá, Giữ Nhiệt*), thanh tìm kiếm, banner bộ sưu tập và lưới 16 sản phẩm thời trang thuần Việt với hình ảnh thực tế, giá bán, giá gốc và nhãn giảm giá.
   > *[Chèn Hình 6.1: Giao diện trang chủ UNIQLO Clothes-Shop sau khi deploy lên Render]*
2. **Chi tiết sản phẩm (`product-detail.html`):**
   - Cho phép chọn màu sắc, kích thước (`XS`–`XXL`), xem mô tả, đánh giá và thêm vào giỏ hàng.
   > *[Chèn Hình 6.2: Giao diện chi tiết sản phẩm và chọn Size/Màu]*
3. **Giỏ hàng & Thanh toán (`cart.html`, `checkout.html`, `order-confirm.html`):**
   - Tự động tính tạm tính, phí vận chuyển (miễn phí đơn từ 500.000đ), kiểm tra tồn kho phía server, tạo mã đơn `UQ...` và lưu vào PostgreSQL.
   > *[Chèn Hình 6.3: Giao diện Giỏ hàng và Thanh toán đơn hàng]*
4. **Đăng nhập, Đăng ký & Tài khoản (`login.html`, `register.html`, `account.html`):**
   - Hỗ trợ đăng ký mới, đăng nhập JWT (có sẵn nút điền nhanh tài khoản Demo), xem lịch sử đơn hàng và cập nhật hồ sơ cá nhân.
5. **Trang Quản trị phân cấp (`admin.html`):**
   - **Admin 1 (`admin1@uniqlo.vn` / `Admin@123`) & Admin 2 (`admin2@uniqlo.vn` / `Admin@123`):** Xem 4 thẻ thống kê, duyệt & đổi trạng thái đơn hàng, thêm/sửa/xóa sản phẩm.
   - **Admin gốc (`admin@uniqlo.vn` / `Admin@123`):** Có toàn quyền như trên và mở thêm bảng **Quản Lý Tài Khoản Admin** để tạo mới hoặc xóa tài khoản Admin cấp dưới.
   > *[Chèn Hình 6.4: Giao diện Admin Dashboard — Thống kê, Đơn hàng và Sản phẩm]*
   > *[Chèn Hình 6.5: Giao diện Quản Lý Tài Khoản Admin (chỉ hiển thị với Admin gốc)]*

### 6.3. Bảng kết quả kiểm thử chức năng

| STT | Kịch bản kiểm thử | Tài khoản / Điều kiện | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| 1 | Kiểm tra `/api/health` | Không cần đăng nhập | Trả về `status: "ok"`, `database: "postgresql"` | Đạt |
| 2 | Tìm kiếm & lọc sản phẩm | Không cần đăng nhập | Hiển thị đúng sản phẩm thuần Việt kèm ảnh | Đạt |
| 3 | Đặt hàng & trừ tồn kho | Khách hàng (`User@123`) | Tạo đơn `UQ...`, tồn kho giảm đúng số lượng | Đạt |
| 4 | Admin 1 duyệt đơn & sửa giá | `admin1@uniqlo.vn` | Đổi trạng thái đơn & giá sản phẩm thành công | Đạt |
| 5 | Admin gốc quản lý Admin 1/2 | `admin@uniqlo.vn` | Tạo/xóa được Admin cấp dưới; Admin 1 bị chặn | Đạt |

### 6.4. Kịch bản Demo nhanh tại buổi báo cáo
1. Mở đường dẫn `https://<ten-app>.onrender.com` và tab `/api/health` để chứng minh hệ thống đang chạy live trên Render + PostgreSQL.
2. Thực hiện luồng **Khách hàng**: Chọn sản phẩm → Chọn Size/Màu → Thêm vào giỏ → Thanh toán → Xem mã đơn `UQ...` và lịch sử đơn trong `account.html`.
3. Thực hiện luồng **Admin cấp dưới**: Đăng nhập `admin1@uniqlo.vn` → Vào `admin.html` → Đổi trạng thái đơn vừa đặt sang *Đang giao* → Sửa giá 1 sản phẩm và kiểm chứng trên trang chủ.
4. Thực hiện luồng **Admin gốc**: Đăng nhập `admin@uniqlo.vn` → Vào `admin.html` → Mở mục *Quản Lý Tài Khoản Admin* → Tạo thử tài khoản `Admin 3` để chứng minh cơ chế phân cấp RBAC.

---

## PHẦN 7: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 7.1. Kết luận
Mini Project **Website Thương mại điện tử Thời trang UNIQLO Clothes-Shop** đã hoàn thành đầy đủ các yêu cầu về phân tích thiết kế hệ thống và triển khai điện toán đám mây:
- Chuyển đổi thành công từ giao diện web tĩnh sang **hệ thống Web động kiến trúc hướng dịch vụ (SOA / RESTful API)** với cơ sở dữ liệu quan hệ 4 bảng.
- Triển khai hoàn chỉnh lên nền tảng **Public Cloud Render** theo mô hình PaaS kết hợp Managed PostgreSQL, có phân quyền bảo mật JWT 3 cấp (`customer`, `admin`, `super_admin`) và không phát sinh chi phí.
- Phân công công việc đồng đều, rõ ràng cho cả 03 thành viên trong nhóm.

### 7.2. Hạn chế và hướng phát triển
- **Hạn chế hiện tại:** Trên gói Free của Render, Web Service tự động ngủ sau 15 phút không có truy cập (mất khoảng 30–50 giây để khởi động lại ở lượt truy cập đầu tiên); thanh toán trực tuyến đang ở mức mô phỏng phương thức.
- **Hướng phát triển tiếp theo:**
  1. Tích hợp dịch vụ lưu trữ đối tượng (**Cloudflare R2** hoặc **Amazon S3**) để cho phép Admin tải ảnh sản phẩm trực tiếp từ máy tính.
  2. Tích hợp cổng thanh toán thực tế (VNPay / MoMo / PayOS) và dịch vụ gửi email xác nhận đơn hàng tự động.
  3. Đóng gói bằng **Docker + Kubernetes** (theo định hướng *Bài 5*) và bổ sung **Redis Cache** để tối ưu hiệu năng khi mở rộng quy mô người dùng.
