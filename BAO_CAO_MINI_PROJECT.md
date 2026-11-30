# BÁO CÁO MINI PROJECT HỌC PHẦN ĐIỆN TOÁN ĐÁM MÂY

**ĐỀ TÀI:**  
**XÂY DỰNG VÀ TRIỂN KHAI WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN THỜI TRANG UNIQLO CLOTHES-SHOP THEO KIẾN TRÚC HƯỚNG DỊCH VỤ TRÊN NỀN TẢNG PUBLIC CLOUD (RENDER)**

---

## THÔNG TIN NHÓM THỰC HIỆN

- **Học phần:** Điện toán đám mây
- **Giảng viên hướng dẫn:** .................................................................
- **Nhóm thực hiện:** Nhóm ... (03 thành viên)
  1. **Nguyễn Anh Quân** *(Nhóm trưởng)* — Kiến trúc hệ thống, Cloud DevOps & RBAC
  2. **Nguyễn Minh Quân** — Phát triển Backend RESTful API & Cơ sở dữ liệu
  3. **Nguyễn Thế Sơn** — Phát triển Frontend thuần Việt, Kiểm thử & Biên tập báo cáo
- **Nền tảng Public Cloud:** Render (`https://render.com`) — Mô hình PaaS (Web Service + Managed PostgreSQL)
- **Địa chỉ triển khai thực tế:** `https://uniqlo-clothes-shop-cloud.onrender.com`
- **Kho mã nguồn GitHub:** `https://github.com/Anhquanpi05/clothes-shop-cloud`

---

## MỤC LỤC

- **PHẦN 1:** Mô tả bài toán / vấn đề mà Mini Project giải quyết
  - 1.1. Bối cảnh thực tế và lý do chọn đề tài
  - 1.2. Mục tiêu và nội hàm của bài toán
  - 1.3. Phân tích Input / Output chi tiết của hệ thống
  - 1.4. Kiến trúc hướng dịch vụ (SOA) và luồng xử lý nghiệp vụ
  - 1.5. Thiết kế cơ sở dữ liệu quan hệ (ERD & Từ điển dữ liệu)
  - 1.6. Đặc tả chi tiết các API dịch vụ (RESTful Endpoints)
  - 1.7. Mô hình phân quyền bảo mật 3 cấp (RBAC)
- **PHẦN 2:** Dịch vụ Public Cloud được lựa chọn (Render)
  - 2.1. Thông tin cơ bản về dịch vụ Render và gói dùng thử
  - 2.2. Giao diện và tính năng cung cấp sau khi đăng nhập
  - 2.3. Tính hợp lý của dịch vụ Render đối với bài toán (So sánh với AWS, Azure, GCP)
- **PHẦN 3:** Phân công công việc trong nhóm (03 thành viên)
- **PHẦN 4:** Kế hoạch dự kiến hoàn thành Mini Project
- **PHẦN 5:** Các bước chi tiết để triển khai (Deploy) lên dịch vụ Cloud Render
- **PHẦN 6:** Kết quả sau khi triển khai, kiểm thử và hướng dẫn sử dụng
- **PHẦN 7:** Kết luận và hướng phát triển

---

## PHẦN 1: MÔ TẢ BÀI TOÁN / VẤN ĐỀ MÀ MINI PROJECT GIẢI QUYẾT

### 1.1. Bối cảnh thực tế và lý do chọn đề tài
Trong kỷ nguyên thương mại điện tử hiện đại, việc xây dựng một hệ thống bán hàng trực tuyến cho các cửa hàng thời trang không còn dừng lại ở việc tạo ra một trang web tĩnh trưng bày hình ảnh. Một hệ thống bán hàng thực tế cần giải quyết đồng thời hai bài toán lớn:

1. **Bài toán nghiệp vụ và quản trị hệ thống:**
   Khách hàng cần một trải nghiệm mua sắm trực tuyến mượt mà: tìm kiếm sản phẩm theo từ khóa, lọc theo danh mục (Nam, Nữ, Trẻ em, Giảm giá, Giữ nhiệt), lựa chọn biến thể (màu sắc, kích thước), quản lý giỏ hàng, đặt hàng với nhiều phương thức vận chuyển/thanh toán, và theo dõi trạng thái đơn hàng theo thời gian thực. Ở chiều ngược lại, chủ cửa hàng và nhân viên cần một hệ thống quản trị tập trung có phân quyền rõ ràng: nhân viên quản trị cấp dưới (Admin 1, Admin 2) được phép duyệt đơn hàng và cập nhật sản phẩm/giá/tồn kho, trong khi Admin gốc (`super_admin`) nắm toàn quyền kiểm soát và quản lý danh sách tài khoản nhân viên quản trị.

2. **Bài toán hạ tầng và vận hành trên đám mây:**
   Theo kiến thức nền tảng của học phần *Điện toán đám mây (Bài 1 & Bài 2)*, việc tự đầu tư máy chủ vật lý tại chỗ (On-premises) gây tốn kém chi phí mua sắm phần cứng, chi phí điện năng, nhân sự bảo trì 24/7 và rất khó mở rộng khi lưu lượng truy cập tăng đột biến trong các dịp khuyến mãi. Bằng việc áp dụng **kiến trúc hướng dịch vụ (SOA — Bài 3)** kết hợp triển khai trên **Public Cloud mô hình PaaS (Platform as a Service)**, hệ thống có thể tách biệt rõ ràng các dịch vụ nghiệp vụ, tự động hóa quá trình triển khai từ mã nguồn, đảm bảo khả năng truy cập mọi lúc mọi nơi qua Internet với chi phí bằng 0 trong giai đoạn thử nghiệm.

### 1.2. Mục tiêu và nội hàm của bài toán
Mini Project xây dựng **Hệ thống Website Thương mại điện tử Thời trang UNIQLO Clothes-Shop** hoàn chỉnh sau quá trình phân tích thiết kế hệ thống, được tổ chức theo mô hình 3 tầng tách biệt:

- **Tầng trình diễn (Presentation Layer — Frontend):**
  Giao diện đa trang thuần Việt, hỗ trợ hiển thị tốt trên cả máy tính và điện thoại (`index.html`, `products.html`, `product-detail.html`, `cart.html`, `checkout.html`, `order-confirm.html`, `login.html`, `register.html`, `account.html`, `admin.html`). Dữ liệu sản phẩm được nạp động từ endpoint `/data/products.js` kết nối trực tiếp cơ sở dữ liệu, đảm bảo mọi thay đổi từ trang Quản trị (thêm/sửa/xóa sản phẩm, đổi giá, trừ tồn kho) đều phản ánh tức thời ra giao diện người dùng.

- **Tầng dịch vụ nghiệp vụ (Business Logic Layer — Backend RESTful API theo SOA):**
  Xây dựng trên Node.js + Express, chia thành các dịch vụ độc lập, vô trạng thái (stateless), giao tiếp qua giao thức HTTP/JSON:
  - *Auth Service (`/api/auth/*`):* Đăng ký, đăng nhập, cập nhật hồ sơ, mã hóa mật khẩu bằng `bcryptjs` và xác thực phiên bằng `JWT` (JSON Web Token).
  - *Catalog Service (`/api/products`, `/data/products.js`):* Cung cấp danh mục 16+ sản phẩm thời trang thuần Việt kèm ảnh thực tế và các thao tác CRUD cho quản trị viên.
  - *Order Service (`/api/orders/*`):* Tiếp nhận đơn đặt hàng, kiểm tra tồn kho nguyên tử (atomic stock check), tính tổng tiền phía máy chủ, sinh mã đơn `UQ...`, lưu chi tiết đơn và tự động trừ số lượng tồn kho.
  - *Admin & RBAC Service (`/api/admin/*`):* Thống kê doanh thu/đơn hàng/khách hàng, cập nhật trạng thái đơn hàng và quản lý tài khoản Admin cấp dưới (dành riêng cho Admin gốc).

- **Tầng lưu trữ dữ liệu (Data Layer — Dual Database Adapter):**
  Lớp kết nối `server/db.js` hỗ trợ đồng thời **PostgreSQL** (`pg` Pool với kết nối bảo mật TLS/SSL) khi chạy trên Public Cloud Render và **SQLite** tích hợp (`node:sqlite`) khi chạy kiểm thử cục bộ.

### 1.3. Phân tích Input / Output chi tiết của hệ thống

| STT | Nhóm chức năng | Tác nhân | Đầu vào (Input) | Xử lý cốt lõi (Process) | Đầu ra (Output) |
|---|---|---|---|---|---|
| 1 | **Đăng ký tài khoản** | Khách hàng | Họ tên, Email, Mật khẩu | Kiểm tra trùng Email, băm mật khẩu `bcryptjs` (10 rounds), lưu `users` với `role = 'customer'`, ký JWT | Thông tin user + `JWT Token` |
| 2 | **Đăng nhập hệ thống** | Khách hàng, Admin 1/2, Admin gốc | Email, Mật khẩu | So khớp mật khẩu hash, đọc `role`, cấp phát `JWT Token` (hạn 7 ngày) | `JWT Token` + điều hướng theo quyền |
| 3 | **Cập nhật hồ sơ** | Khách hàng | `JWT Token`, Họ tên, SĐT, Giới tính | Xác thực token, cập nhật bản ghi trong bảng `users` | Thông tin hồ sơ đã cập nhật |
| 4 | **Tìm kiếm & Lọc sản phẩm** | Khách hàng | Danh mục (`men`, `women`, `kids`, `sale`), từ khóa (`q`), khoảng giá | Truy vấn bảng `products` qua `/data/products.js` hoặc `/api/products` | Danh sách sản phẩm kèm ảnh, giá, màu, size |
| 5 | **Xem chi tiết sản phẩm** | Khách hàng | `product_id` | Lấy thông tin sản phẩm, tồn kho (`stock`), danh sách màu và size | Giao diện chi tiết + nút thêm vào giỏ |
| 6 | **Đặt hàng (Checkout)** | Khách hàng | Email, SĐT, Địa chỉ, Phương thức vận chuyển/thanh toán, Giỏ hàng | Kiểm tra `stock >= qty`, tính `subtotal + shipping` phía server, tạo `orders` + `order_items`, trừ `stock` | Mã đơn `UQ...`, trang xác nhận đơn |
| 7 | **Theo dõi đơn hàng** | Khách hàng | `JWT Token` | Truy vấn `orders` theo `user_id` kết hợp `order_items` | Danh sách đơn hàng & trạng thái |
| 8 | **Quản lý sản phẩm (CRUD)** | Admin 1/2, Admin gốc | Tên, danh mục, giá bán, giá gốc, tồn kho, size, màu, URL ảnh, mô tả | Xác thực `requireAdmin`, thực thi `INSERT / UPDATE / DELETE` trên `products` | Dữ liệu sản phẩm cập nhật tức thời |
| 9 | **Xử lý đơn & Thống kê** | Admin 1/2, Admin gốc | `order_id`, trạng thái mới (`confirmed`, `shipping`, `delivered`, `cancelled`) | Cập nhật `status` trong `orders`; tổng hợp doanh thu (trừ đơn hủy) | Trạng thái mới, số liệu Dashboard |
| 10 | **Quản lý Admin cấp dưới** | Chỉ Admin gốc (`super_admin`) | Họ tên, Email, Mật khẩu, SĐT hoặc `admin_id` cần xóa | Xác thực `requireSuperAdmin`, tạo `role = 'admin'` hoặc xóa (chặn xóa `super_admin`) | Danh sách Admin cập nhật |

### 1.4. Kiến trúc hướng dịch vụ (SOA) và luồng xử lý nghiệp vụ

```mermaid
flowchart LR
    Client["Trình duyệt người dùng (PC / Mobile)"] -->|HTTPS| RenderWeb["Render Web Service (Node.js + Express)"]
    RenderWeb -->|Static HTML/CSS/JS| UI["Giao diện đa trang (public/*.html)"]
    RenderWeb -->|Dynamic JS /data/products.js| Catalog["Catalog Service"]
    RenderWeb -->|REST API /api/*| Services["Auth / Order / Admin / RBAC Services"]
    Catalog -->|pg Pool / TLS| Postgres[("Render Managed PostgreSQL")]
    Services -->|pg Pool / TLS| Postgres
```

**Luồng xử lý đặt hàng (Sequence Diagram):**

```mermaid
sequenceDiagram
    participant U as Khách hàng (Browser)
    participant API as Order Service (/api/orders)
    participant DB as PostgreSQL (Render)

    U->>API: POST /api/orders (items, shippingInfo, payment)
    API->>DB: SELECT id, price, stock FROM products
    alt Tồn kho không đủ
        API-->>U: 400 Bad Request (Thông báo hết hàng)
    else Tồn kho hợp lệ
        API->>DB: INSERT INTO orders (status = 'confirmed')
        API->>DB: INSERT INTO order_items
        API->>DB: UPDATE products SET stock = stock - qty
        API-->>U: 201 Created (Trả về mã đơn UQ...)
    end
```

### 1.5. Thiết kế cơ sở dữ liệu quan hệ (ERD & Từ điển dữ liệu)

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

**Từ điển dữ liệu chi tiết 4 bảng:**

1. **Bảng `users` (Người dùng & Phân quyền):**
   - `id` (`SERIAL PRIMARY KEY`): Mã định danh người dùng.
   - `name` (`VARCHAR(120)`): Họ tên đầy đủ.
   - `email` (`VARCHAR(150) UNIQUE`): Email đăng nhập (duy nhất).
   - `password_hash` (`VARCHAR(255)`): Mật khẩu đã băm bằng `bcryptjs`.
   - `phone` (`VARCHAR(30)`), `gender` (`VARCHAR(20)`): Số điện thoại và giới tính.
   - `role` (`VARCHAR(20)`): Phân quyền (`customer`, `admin`, `super_admin`).
2. **Bảng `products` (Sản phẩm thời trang):**
   - `id` (`SERIAL PRIMARY KEY`): Mã sản phẩm.
   - `name` (`VARCHAR(200)`): Tên sản phẩm thuần Việt.
   - `category` (`VARCHAR(60)`), `subcategory` (`VARCHAR(60)`): Danh mục chính (`men`, `women`, `kids`) và loại (`t-shirts`, `shirts`, `polo`, `pants`, `skirts`, `jackets`, `heattech`).
   - `price` (`INTEGER`), `original_price` (`INTEGER`): Giá bán hiện tại và giá gốc (VNĐ).
   - `colors` (`TEXT`), `sizes` (`TEXT`): Danh sách mã màu hex và kích thước lưu dạng chuỗi JSON.
   - `image` (`TEXT`), `image2` (`TEXT`): Đường dẫn ảnh chính và ảnh phụ (Unsplash).
   - `stock` (`INTEGER`): Số lượng tồn kho thực tế.
3. **Bảng `orders` (Đơn hàng):**
   - `id` (`VARCHAR(40) PRIMARY KEY`): Mã đơn hàng dạng `UQ<timestamp>`.
   - `user_id` (`INTEGER REFERENCES users(id)`): Khóa ngoại liên kết người đặt (cho phép `NULL` nếu khách vãng lai).
   - `customer_name`, `customer_phone`, `address`, `district`, `city`, `note`: Thông tin nhận hàng.
   - `payment_method`, `shipping_method`: Phương thức thanh toán (`cod`, `bank`, `momo`) và vận chuyển (`standard`, `express`, `same-day`).
   - `subtotal`, `shipping_fee`, `total` (`INTEGER`): Tạm tính, phí ship và tổng thanh toán.
   - `status` (`VARCHAR(30)`): Trạng thái đơn (`confirmed`, `shipping`, `delivered`, `cancelled`).
4. **Bảng `order_items` (Chi tiết đơn hàng):**
   - `id` (`SERIAL PRIMARY KEY`), `order_id` (`REFERENCES orders(id) ON DELETE CASCADE`), `product_id` (`REFERENCES products(id)`), `name`, `image`, `color`, `size`, `qty`, `price`.

### 1.6. Đặc tả chi tiết các API dịch vụ (RESTful Endpoints)

| Phương thức | Endpoint | Quyền truy cập | Mô tả chức năng |
|---|---|---|---|
| `GET` | `/api/health` | Công khai | Kiểm tra trạng thái Web Service và kết nối Database (`postgresql` / `sqlite`) |
| `GET` | `/data/products.js` | Công khai | Xuất biến `PRODUCTS`, `CATEGORIES`, `COLLECTIONS` trực tiếp từ DB |
| `GET` | `/api/products` | Công khai | Lấy danh sách sản phẩm dạng JSON |
| `POST` | `/api/auth/register` | Công khai | Đăng ký tài khoản mới, trả về `user` và `token` |
| `POST` | `/api/auth/login` | Công khai | Xác thực thông tin đăng nhập, trả về `user` và `token` |
| `GET` | `/api/auth/me` | Đã đăng nhập | Lấy thông tin tài khoản từ JWT |
| `PUT` | `/api/auth/profile` | Đã đăng nhập | Cập nhật họ tên, SĐT, giới tính |
| `PUT` | `/api/auth/password` | Đã đăng nhập | Đổi mật khẩu tài khoản (xác thực mật khẩu cũ) |
| `POST` | `/api/orders` | Công khai / Đã ĐN | Tạo đơn hàng mới, kiểm tra và trừ tồn kho |
| `GET` | `/api/orders/my` | Đã đăng nhập | Lấy lịch sử đơn hàng của cá nhân |
| `GET` | `/api/orders/track` | Công khai | Tra cứu trạng thái đơn hàng bằng Mã đơn (`id`) + SĐT (`phone`) |
| `GET` | `/api/orders/:id/check-payment` | Công khai | Kiểm tra thanh toán tự động qua `api.sieuthicode.net` cho mã VietQR |
| `GET` | `/api/orders/:id` | Công khai | Tra cứu chi tiết đơn hàng theo mã `UQ...` |
| `GET` | `/api/admin/stats` | `admin` / `super_admin` | Thống kê doanh thu, tổng đơn, tổng sản phẩm, tổng khách hàng |
| `GET` | `/api/admin/orders` | `admin` / `super_admin` | Lấy toàn bộ đơn hàng trong hệ thống |
| `PATCH` | `/api/admin/orders/:id/status` | `admin` / `super_admin` | Cập nhật trạng thái đơn hàng |
| `POST` | `/api/products` | `admin` / `super_admin` | Thêm sản phẩm mới vào DB |
| `PUT` | `/api/products/:id` | `admin` / `super_admin` | Cập nhật thông tin/giá/tồn kho sản phẩm |
| `DELETE` | `/api/products/:id` | `admin` / `super_admin` | Xóa sản phẩm khỏi DB |
| `GET` | `/api/admin/admins` | Chỉ `super_admin` | Lấy danh sách tài khoản Admin gốc và Admin cấp dưới |
| `POST` | `/api/admin/admins` | Chỉ `super_admin` | Tạo mới tài khoản Admin cấp dưới (`role = 'admin'`) |
| `DELETE` | `/api/admin/admins/:id` | Chỉ `super_admin` | Xóa tài khoản Admin cấp dưới (chặn xóa `super_admin`) |
| `POST` | `/api/subscribers` | Công khai | Khách hàng đăng ký email nhận ưu đãi ở trang chủ |
| `GET` | `/api/admin/subscribers` | `admin` / `super_admin` | Xem danh sách khách hàng đăng ký nhận ưu đãi |
| `POST` | `/api/admin/subscribers/:id/voucher` | `admin` / `super_admin` | Admin cấp mã Voucher và % giảm giá cho khách hàng |
| `GET` | `/api/vouchers/check` | Công khai | Kiểm tra tính hợp lệ của mã Voucher tại Giỏ hàng |
| `GET` | `/api/products/:id/reviews` | Công khai | Lấy danh sách đánh giá & nhận xét của sản phẩm |
| `POST` | `/api/products/:id/reviews` | Công khai / Đã ĐN | Gửi đánh giá sao + bình luận và tự động tính lại điểm trung bình |
| `PATCH` | `/api/orders/:id/cancel` | Đã đăng nhập | Khách hàng hủy đơn ở trạng thái `confirmed` và tự động hoàn tồn kho |
| `GET` | `/api/admin/customers` | `admin` / `super_admin` | Thống kê danh sách khách hàng, số đơn đã đặt, tổng chi tiêu |
| `POST` | `/api/admin/customers/:id/voucher` | `admin` / `super_admin` | Cấp mã Voucher trực tiếp cho khách hàng đã đăng ký |
| `GET` | `/api/admin/analytics` | `admin` / `super_admin` | Dữ liệu biểu đồ doanh thu theo trạng thái đơn và Top 5 sản phẩm bán chạy |
| `POST` | `/api/contacts` | Công khai | Khách hàng gửi yêu cầu hỗ trợ / liên hệ từ trang `support.html` |
| `GET/PATCH` | `/api/admin/contacts/:id/resolve` | `admin` / `super_admin` | Admin xem danh sách và đánh dấu đã xử lý yêu cầu hỗ trợ |

### 1.7. Mô hình phân quyền bảo mật 3 cấp (RBAC)
Hệ thống áp dụng cơ chế kiểm soát truy cập theo vai trò (Role-Based Access Control) thông qua middleware `server/middleware/auth.js`:
- **Khách hàng (`customer`):** Xem sản phẩm, đặt hàng, xem lịch sử đơn của bản thân, sửa hồ sơ cá nhân.
- **Admin cấp dưới (`admin` — Admin 1, Admin 2):** Truy cập `admin.html`, xem thống kê, duyệt và đổi trạng thái đơn hàng, thêm/sửa/xóa sản phẩm. Bị chặn hoàn toàn nếu gọi API quản lý tài khoản Admin (`/api/admin/admins`).
- **Admin gốc (`super_admin`):** Có toàn quyền của `admin`, đồng thời thấy khu vực **Quản Lý Tài Khoản Admin** để tạo mới hoặc xóa tài khoản Admin 1, Admin 2.

---

## PHẦN 2: DỊCH VỤ PUBLIC CLOUD ĐƯỢC LỰA CHỌN

### 2.1. Thông tin cơ bản về dịch vụ Render và gói dùng thử
**Render** (`https://render.com`) là nhà cung cấp dịch vụ Public Cloud quy mô vừa và hiện đại hoạt động theo mô hình **PaaS (Platform as a Service)**. Render hỗ trợ triển khai ứng dụng web (Node.js, Python, Docker...) và cơ sở dữ liệu quản lý (**Managed PostgreSQL**) trực tiếp từ GitHub.

**Thông số gói dùng thử (Free Plan):**
- **Chi phí:** $0/tháng cho cả Web Service và PostgreSQL dùng thử. **Không yêu cầu nhập thẻ tín dụng (Credit Card)** khi đăng ký và triển khai, đảm bảo an toàn tuyệt đối, không phát sinh chi phí ngoài ý muốn.
- **Web Service (Free):** 512 MB RAM, 0.1 vCPU, tự động cấp chứng chỉ bảo mật **HTTPS/SSL**, cấp sẵn tên miền phụ `https://*.onrender.com`.
- **PostgreSQL (Free):** 256 MB RAM, 1 GB lưu trữ SSD, hỗ trợ kết nối nội bộ tốc độ cao qua **Internal Database URL**.
- **Cơ chế ảo hóa (Bài 5):** Dưới lớp PaaS, Render sử dụng công nghệ ảo hóa container để cô lập hoàn toàn tài nguyên và tiến trình của từng dịch vụ.

### 2.2. Giao diện và tính năng cung cấp sau khi đăng nhập
Sau khi đăng nhập Render Dashboard bằng tài khoản GitHub, người dùng có các tính năng quản trị chính:
1. **Dashboard:** Liệt kê toàn bộ dịch vụ (`Web Services`, `PostgreSQL`, `Blueprints`) cùng trạng thái (`Live`, `Available`, `Deploying`).
2. **Blueprints (Infrastructure as Code):** Đọc tệp `render.yaml` trong kho GitHub để tự động khởi tạo đồng thời cả Database và Web Service chỉ trong một lần cấu hình.
3. **Logs & Metrics:** Theo dõi nhật ký build (`Build Logs`), nhật ký chạy thực tế (`Runtime Logs`) và biểu đồ CPU/RAM.
4. **Environment Variables:** Lưu trữ an toàn `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV`.
5. **Auto-Deploy & Health Check:** Tự động build lại mỗi khi `git push` lên nhánh `main` và kiểm tra sức khỏe qua `/api/health`.

![Hình 2.1: Giao diện Dashboard của Render sau khi đăng nhập](images/hinh-2-1.png)
*Hình 2.1: Giao diện Dashboard của Render sau khi đăng nhập*
![Hình 2.2: Giao diện Blueprint và danh sách dịch vụ trên Render](images/hinh-2-2-blueprint.png)
*Hình 2.2: Giao diện Blueprint và danh sách dịch vụ trên Render*

### 2.3. Tính hợp lý của dịch vụ Render đối với bài toán (So sánh với AWS, Azure, GCP)

| Tiêu chí | Render (PaaS — Đã chọn) | AWS / Azure / GCP (Bài 4) |
|---|---|---|
| **Yêu cầu thẻ thanh toán** | Không cần thẻ cho gói Free | Bắt buộc thẻ tín dụng quốc tế để xác minh |
| **Độ phức tạp cấu hình** | Thấp — Kết nối GitHub hoặc `render.yaml` là chạy | Cao — Phải cấu hình VPC, Security Group, EC2, RDS |
| **Tích hợp DB** | Có sẵn Managed PostgreSQL cùng Region Singapore | Phải tự tạo RDS/Cloud SQL và mở firewall |
| **Chứng chỉ HTTPS/SSL** | Tự động cấp miễn phí | Phải cấu hình Load Balancer / ACM / Certbot |
| **Phù hợp Mini Project** | Rất cao — Tập trung vào phân tích thiết kế & nghiệp vụ | Quá nặng cho quy mô đồ án 3–4 tuần |

---

## PHẦN 3: PHÂN CÔNG CÔNG VIỆC TRONG NHÓM (03 THÀNH VIÊN)

Công việc được chia đều cho 03 thành viên theo đúng năng lực và các hạng mục của đồ án:

| STT | Thành viên | Vai trò chính | Nhiệm vụ cụ thể | Tỷ trọng |
|---|---|---|---|---|
| 1 | **Nguyễn Anh Quân** *(Nhóm trưởng)* | Kiến trúc hệ thống, Cloud DevOps & RBAC | - Phân tích bài toán, thiết kế kiến trúc SOA & sơ đồ ERD.<br>- Khởi tạo kho GitHub (`Anhquanpi05/clothes-shop-cloud`), cấu hình `render.yaml`, `Dockerfile`.<br>- Triển khai Blueprint lên Render, kiểm thử `/api/health` và thiết kế phân quyền 3 cấp (`super_admin`, `admin`, `customer`). | 33.3% |
| 2 | **Nguyễn Minh Quân** | Phát triển Backend & Database | - Xây dựng lớp kết nối CSDL kép `server/db.js` (PostgreSQL + SQLite).<br>- Viết toàn bộ RESTful API (`server/index.js`, `server/middleware/auth.js`) cho Auth, Catalog, Order, Admin Stats.<br>- Nạp dữ liệu mẫu 16 sản phẩm thuần Việt kèm ảnh thực tế và xử lý trừ tồn kho. | 33.3% |
| 3 | **Nguyễn Thế Sơn** | Phát triển Frontend, Kiểm thử & Báo cáo | - Việt hóa toàn bộ giao diện đa trang `public/*.html` và `public/js/*.js`.<br>- Nối `Auth`, `Orders`, giỏ hàng, thanh toán với API JWT và xây dựng trang quản trị `public/admin.html`.<br>- Lập kịch bản kiểm thử, chụp ảnh minh họa deploy/giao diện và biên tập báo cáo ~20 trang A4. | 33.3% |

---

## PHẦN 4: KẾ HOẠCH DỰ KIẾN HOÀN THÀNH MINI PROJECT

Thời gian thực hiện dự kiến trong **04 tuần** (28 ngày):

| Bước | Thời gian | Nội dung công việc chi tiết | Kết quả dự kiến | Phụ trách |
|---|---|---|---|---|
| **Bước 1: Khảo sát & Phân tích thiết kế** | Tuần 1 (Ngày 1–7) | - Chốt đề tài Website bán thời trang.<br>- Phân tích Input/Output, thiết kế 4 bảng CSDL và đặc tả 19 REST API.<br>- Đăng ký tài khoản GitHub và Render. | Đặc tả bài toán, sơ đồ ERD, tài khoản Cloud sẵn sàng | Cả nhóm (Anh Quân chủ trì) |
| **Bước 2: Xây dựng Backend & Frontend** | Tuần 2 (Ngày 8–14) | - Lập trình Backend Express + DB kép (`SQLite` / `PostgreSQL`).<br>- Việt hóa giao diện `public/`, tích hợp ảnh thật, nối API JWT.<br>- Xây dựng phân quyền Admin gốc & Admin 1, Admin 2. | Hệ thống chạy hoàn chỉnh ở môi trường local (`localhost:3000`) | Minh Quân, Thế Sơn |
| **Bước 3: Triển khai lên Public Cloud** | Tuần 3 (Ngày 15–21) | - Đẩy mã nguồn lên GitHub (`main`).<br>- Tạo Blueprint trên Render từ `render.yaml` để khởi tạo `clothes-shop-db` và `uniqlo-clothes-shop-cloud`.<br>- Kiểm tra `/api/health` và luồng dữ liệu trên PostgreSQL. | Website chạy ổn định trên `https://uniqlo-clothes-shop-cloud.onrender.com` | Anh Quân, Minh Quân |
| **Bước 4: Kiểm thử, Báo cáo & Demo** | Tuần 4 (Ngày 22–28) | - Chạy toàn bộ 10 kịch bản kiểm thử trên môi trường Cloud.<br>- Chụp ảnh minh họa từng bước deploy và giao diện.<br>- Hoàn thiện báo cáo 07 phần (~20 trang A4) và tổng duyệt demo. | Báo cáo hoàn chỉnh + kịch bản demo thuyết trình | Thế Sơn + Cả nhóm |

---

## PHẦN 5: CÁC BƯỚC CHI TIẾT ĐỂ TRIỂN KHAI (DEPLOY) LÊN RENDER

### Bước 1: Chuẩn bị mã nguồn và đẩy lên GitHub
1. Kiểm tra cấu trúc dự án gồm: `server/`, `public/`, `package.json`, `render.yaml`, `Dockerfile`, `.gitignore`.
2. Tạo repository mới trên GitHub (`https://github.com/Anhquanpi05/clothes-shop-cloud`).
3. Mở terminal tại thư mục dự án `d:\tlzl\baocapdientoan` và chạy các lệnh đẩy mã nguồn:
   ```powershell
   git init
   git add .
   git config --global user.name "Anhquanpi05"
   git config --global user.email "anhquan@example.com"
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/Anhquanpi05/clothes-shop-cloud.git
   git push -u origin main
   ```
![Hình 5.1: Kho mã nguồn dự án đã được đẩy thành công lên GitHub](images/hinh-5-1.png)
*Hình 5.1: Kho mã nguồn dự án đã được đẩy thành công lên GitHub*

### Bước 2: Đăng nhập Render và kết nối tài khoản GitHub
1. Truy cập `https://render.com` → chọn **Đăng nhập / Bắt đầu** → đăng nhập bằng tài khoản **GitHub**.
2. Tại Render Dashboard, bấm **`+ New`** → chọn **Blueprint**.
3. Cấp quyền cho Render truy cập repository `Anhquanpi05/clothes-shop-cloud` (hoặc dán link public repository).

![Hình 5.2: Màn hình kết nối kho GitHub trên Render](images/hinh-5-2.jpg)
*Hình 5.2: Màn hình kết nối kho GitHub trên Render*

### Bước 3: Triển khai đồng thời Database và Web Service qua Blueprint (`render.yaml`)
1. Sau khi chọn repo `Anhquanpi05/clothes-shop-cloud`, Render tự động đọc tệp `render.yaml` và hiển thị 2 tài nguyên sẽ được tạo:
   - `Create database clothes-shop-db` (PostgreSQL Free)
   - `Create web service uniqlo-clothes-shop-cloud` (Node.js Free, tự động gắn `DATABASE_URL` từ `clothes-shop-db` và tự sinh `JWT_SECRET`).
2. Nhập **Blueprint Name** là `clothes-shop-blueprint`, giữ nguyên Branch `main`.
3. Bấm **Deploy Blueprint**.

![Hình 5.3: Màn hình Blueprint với 2 tài nguyên clothes-shop-db và uniqlo-clothes-shop-cloud](images/hinh-2-2-blueprint.png)
*Hình 5.3: Màn hình Blueprint với 2 tài nguyên clothes-shop-db và uniqlo-clothes-shop-cloud*

### Bước 4: Theo dõi quá trình Build & Kiểm tra trạng thái Live
1. Render tiến hành khởi tạo PostgreSQL (`Available`) và chạy `npm install` → `npm start` cho Web Service.
2. Khi cả 2 mục hiển thị dấu tích xanh thành công, bấm vào `uniqlo-clothes-shop-cloud` để xem **Logs**:
   - Log hiển thị: `[UNIQLO CLOTHES-SHOP] Server running on http://localhost:10000 (PostgreSQL)`.
   - Trạng thái góc trên chuyển thành **Live** màu xanh.
3. Nhấn vào đường dẫn `https://uniqlo-clothes-shop-cloud.onrender.com` để truy cập website trên Internet.

![Hình 5.4: Màn hình Blueprint Sync thành công với 2 dịch vụ hoạt động](images/hinh-2-2-blueprint.png)
*Hình 5.4: Màn hình Blueprint Sync thành công với 2 dịch vụ hoạt động*
![Hình 5.5: Nhật ký Logs trạng thái Live của Web Service trên Render](images/hinh-5-5.jpg)
*Hình 5.5: Nhật ký Logs trạng thái Live của Web Service trên Render*

---

## PHẦN 6: KẾT QUẢ SAU KHI TRIỂN KHAI, KIỂM THỬ VÀ HƯỚNG DẪN SỬ DỤNG

### 6.1. Kết quả kiểm tra kết nối Cloud
Khi truy cập `https://uniqlo-clothes-shop-cloud.onrender.com/api/health`, hệ thống trả về JSON xác nhận Web Service và Managed PostgreSQL đã kết nối thông suốt:
```json
{
  "status": "ok",
  "database": "postgresql",
  "timestamp": "2026-11-28T09:10:00.000Z"
}
```

### 6.2. Các giao diện và tính năng của sản phẩm
1. **Trang chủ & Danh mục sản phẩm (`index.html`, `products.html`):**
   - Thanh điều hướng thuần Việt (*Nam, Nữ, Trẻ Em, Giảm Giá, Giữ Nhiệt*), thanh tìm kiếm từ khóa, banner bộ sưu tập và lưới 16 sản phẩm thời trang kèm ảnh thực tế, giá bán, giá gốc, nhãn `GIẢM GIÁ` / `MỚI`.
   ![Hình 6.1: Giao diện trang chủ UNIQLO Clothes-Shop trên Render](images/hinh-6-1.jpg)
*Hình 6.1: Giao diện trang chủ UNIQLO Clothes-Shop trên Render*
2. **Chi tiết sản phẩm (`product-detail.html`):**
   - Hiển thị ảnh chính/phụ, mô tả, chọn màu sắc, chọn kích thước (`XS`–`XXL`), số lượng tồn kho và nút thêm vào giỏ hàng.
   ![Hình 6.2: Giao diện chi tiết sản phẩm và chọn Size/Màu](images/hinh-6-2.jpg)
*Hình 6.2: Giao diện chi tiết sản phẩm và chọn Size/Màu*
3. **Giỏ hàng & Thanh toán (`cart.html`, `checkout.html`, `order-confirm.html`):**
   - Cập nhật số lượng sản phẩm, tự động tính phí ship (miễn phí đơn từ 500.000đ), đặt hàng lưu vào PostgreSQL, sinh mã đơn `UQ...` và trừ tồn kho.
   ![Hình 6.3a: Giao diện Giỏ hàng](images/hinh-6-3a.png)
*Hình 6.3a: Giao diện Giỏ hàng*

![Hình 6.3b: Giao diện Thanh toán đơn hàng](images/hinh-6-3b.png)
*Hình 6.3b: Giao diện Thanh toán đơn hàng*
4. **Đăng nhập, Đăng ký & Tài khoản (`login.html`, `register.html`, `account.html`):**
   - Có sẵn nút **Điền Khách Demo** (`khachhang@uniqlo.vn` / `User@123`) và **Điền Admin Demo** (`admin@uniqlo.vn` / `Admin@123`) để thuận tiện khi trình diễn.
   - Trang `account.html` cho phép khách hàng xem lịch sử đơn hàng, danh sách yêu thích và cập nhật hồ sơ cá nhân.
   ![Hình 6.4a: Giao diện Đăng nhập](images/hinh-6-4a.png)
*Hình 6.4a: Giao diện Đăng nhập*

![Hình 6.4b: Giao diện Đăng ký tài khoản](images/hinh-6-4b.png)
*Hình 6.4b: Giao diện Đăng ký tài khoản*
5. **Trang Quản trị phân cấp (`admin.html`):**
   - **Biểu đồ & Thống kê:** Hiển thị 4 thẻ tổng quan, biểu đồ doanh thu theo trạng thái đơn và Top 5 sản phẩm bán chạy.
   - **Admin 1 (`admin1@uniqlo.vn` / `Admin@123`) & Admin 2 (`admin2@uniqlo.vn` / `Admin@123`):** Duyệt/đổi trạng thái đơn hàng, thêm/sửa/xóa sản phẩm, quản lý khách hàng (xem chi tiêu, cấp Voucher) và cấp Voucher cho email đăng ký nhận ưu đãi.
   - **Admin gốc (`admin@uniqlo.vn` / `Admin@123`):** Có toàn quyền như trên và mở thêm mục **Quản Lý Tài Khoản Admin** để tạo mới hoặc xóa tài khoản Admin cấp dưới.
![Hình 6.5: Giao diện Admin Dashboard — Thống kê, Đơn hàng và Sản phẩm](images/hinh-6-5.png)
*Hình 6.5: Giao diện Admin Dashboard — Thống kê, Đơn hàng và Sản phẩm*

![Hình 6.6: Giao diện Quản Lý Tài Khoản Admin (chỉ hiển thị với Admin gốc)](images/hinh-6-6.png)
*Hình 6.6: Giao diện Quản Lý Tài Khoản Admin (chỉ hiển thị với Admin gốc)*

### 6.3. Bảng kết quả kiểm thử hệ thống (Test Cases)

| STT | Kịch bản kiểm thử | Tài khoản / Đầu vào | Kết quả mong đợi | Kết quả thực tế |
|---|---|---|---|---|
| 1 | Kiểm tra Healthcheck | `GET /api/health` | `status: "ok"`, `database: "postgresql"` | Đạt |
| 2 | Tải danh sách sản phẩm | Truy cập `index.html` | Hiển thị đủ 16 sản phẩm thuần Việt + ảnh thật | Đạt |
| 3 | Tìm kiếm & Lọc | Tìm `"Áo Khoác"` / lọc `Nữ` | Trả về đúng danh sách sản phẩm khớp điều kiện | Đạt |
| 4 | Đăng ký tài khoản mới | Email mới + mật khẩu >= 6 ký tự | Tạo user `customer`, cấp JWT, chuyển vào `account.html` | Đạt |
| 5 | Đặt hàng thành công | Chọn 1 sản phẩm, điền đủ địa chỉ | Sinh mã `UQ...`, lưu DB, `stock` giảm đi 1 | Đạt |
| 6 | Đặt hàng vượt tồn kho | Số lượng > `stock` hiện tại | API trả về lỗi 400 báo không đủ hàng | Đạt |
| 7 | Admin 1 duyệt đơn hàng | `admin1@uniqlo.vn` | Đổi trạng thái sang `Đang giao`, khách thấy ngay ở `account.html` | Đạt |
| 8 | Admin 1 sửa giá sản phẩm | `admin1@uniqlo.vn` | Giá mới lưu DB, trang chủ cập nhật tức thời | Đạt |
| 9 | Admin 1 gọi API quản lý Admin | `GET /api/admin/admins` | Bị chặn với mã lỗi `403 Forbidden` | Đạt |
| 10 | Admin gốc tạo/xóa Admin 3 | `admin@uniqlo.vn` | Tạo và xóa thành công; chặn xóa chính `super_admin` | Đạt |

### 6.4. Kịch bản Demo tại buổi báo cáo
1. **Giới thiệu bài toán & kiến trúc:** Trình bày nhanh Input/Output, 4 bảng CSDL và kiến trúc SOA trên Render.
2. **Chứng minh chạy thật trên Public Cloud:** Mở `https://uniqlo-clothes-shop-cloud.onrender.com/api/health` và trang chủ web.
3. **Demo luồng Khách hàng:** Chọn sản phẩm → Chọn Size/Màu → Thêm vào giỏ → Thanh toán → Xem mã đơn `UQ...` và lịch sử đơn.
4. **Demo luồng Admin cấp dưới (`admin1@uniqlo.vn`):** Vào `admin.html` → Duyệt đơn vừa đặt sang *Đang giao* → Sửa giá 1 sản phẩm → Ra trang chủ kiểm chứng.
5. **Demo luồng Admin gốc (`admin@uniqlo.vn`):** Vào `admin.html` → Mở mục *Quản Lý Tài Khoản Admin* → Tạo thử `Admin 3` để chứng minh phân quyền RBAC 3 cấp.

---

## PHẦN 7: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 7.1. Kết luận
Mini Project **Website Thương mại điện tử Thời trang UNIQLO Clothes-Shop** đã hoàn thành toàn bộ mục tiêu đề ra:
- Xây dựng thành công hệ thống Web động theo **kiến trúc hướng dịch vụ (SOA / RESTful API)** với CSDL quan hệ 4 bảng, đáp ứng đầy đủ quy trình phân tích thiết kế hệ thống.
- Triển khai hoàn chỉnh lên nền tảng **Public Cloud Render** theo mô hình PaaS kết hợp Managed PostgreSQL, có phân quyền bảo mật JWT 3 cấp (`customer`, `admin`, `super_admin`) và hoàn toàn miễn phí.
- Phân công công việc đồng đều, rõ ràng cho cả 03 thành viên trong nhóm (**Nguyễn Anh Quân, Nguyễn Minh Quân, Nguyễn Thế Sơn**).

### 7.2. Hạn chế và hướng phát triển
- **Hạn chế:** Trên gói Free của Render, Web Service tự động ngủ sau 15 phút không có truy cập (mất khoảng 30–50 giây để khởi động lại ở lượt truy cập đầu tiên); thanh toán trực tuyến hiện đang ở mức mô phỏng phương thức.
- **Hướng phát triển:**
  1. Tích hợp dịch vụ lưu trữ đối tượng (**Cloudflare R2** hoặc **Amazon S3**) để Admin tải ảnh trực tiếp từ máy tính.
  2. Tích hợp cổng thanh toán thực tế (**VNPay / MoMo / PayOS**) và gửi email xác nhận đơn hàng tự động.
  3. Đóng gói bằng **Docker + Kubernetes** (*Bài 5*) và bổ sung **Redis Cache** để tối ưu tốc độ truy vấn khi mở rộng quy mô người dùng.
