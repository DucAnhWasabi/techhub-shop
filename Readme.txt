TECHHUB SHOP — HƯỚNG DẪN CHẠY VÀ GHI CHÚ NỘP BÀI
Đồ án Web Programming with Node.js (502070)
============================================================

1. CHẠY ỨNG DỤNG BẰNG DOCKER

Yêu cầu: Docker Desktop đang chạy và Docker Compose v2. Mở PowerShell tại
thư mục gốc repository. Tạo file cấu hình local nếu chưa có:

    Copy-Item .env.example .env

Sau đó chạy đúng lệnh khởi động:

    docker compose up -d

Compose tự build các image cần thiết và cài package bên trong Dockerfile.
Không cần chạy npm install trên máy host. Lần đầu cần Internet để tải image;
đợi PostgreSQL, migration, seed và các service còn lại khởi động xong.

Kiểm tra container:

    docker compose ps

Địa chỉ local:

    Cửa hàng:       http://localhost:8080
    Quản trị:       http://localhost:8080/admin
    API health:     http://localhost:8080/api/health

Nếu cổng 8080 đã được ứng dụng khác sử dụng, dừng ứng dụng đó rồi chạy lại.
Có thể đổi port publish trong docker-compose.yml; khi đổi cần cập nhật BASE_URL,
OAuth callback và VNPay return URL tương ứng.

2. TÀI KHOẢN DEMO LOCAL

Với cấu hình trong `.env.example` và không tùy chỉnh mật khẩu, seed dùng:

    Admin:       admin@techhub.local / Demo@123456789
    Customer:    minh.nguyen@example.com / Demo123456
    Customer:    linh.tran@example.com / Demo123456
    Customer:    khoa.le@example.com / Demo123456

Nếu .env ghi đè ADMIN_EMAIL, ADMIN_PASSWORD, SEED_CUSTOMER_EMAIL hoặc
SEED_CUSTOMER_PASSWORD thì giá trị trong .env là tài khoản thực tế. Không đưa
.env, mật khẩu đang dùng, OAuth secret, SMTP password hoặc database URL vào Git.
Các mật khẩu trên chỉ dành cho môi trường local/demo. Không có mật khẩu admin
Vercel được xác nhận trong tài liệu này; production dùng dữ liệu Neon và thông
tin seed đã cấu hình riêng.

3. CẤU HÌNH TÙY CHỌN

- Google/Facebook OAuth: đặt client ID/secret và khai báo callback trên provider:
  http://localhost:8080/api/auth/google/callback
  http://localhost:8080/api/auth/facebook/callback
- Email thật: cấu hình SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD,
  SMTP_FROM. Dùng app password nếu nhà cung cấp yêu cầu. Không cấu hình SMTP
  thì email không được gửi ra ngoài.
- Elasticsearch local: Compose cung cấp service nội bộ tại
  http://elasticsearch:9200. Không mở cổng này ra host.
- VNPay: đặt VNPAY_TMN_CODE, VNPAY_HASH_SECRET, VNPAY_URL và
  VNPAY_RETURN_URL bằng thông tin sandbox. Đây chỉ là tích hợp sandbox.
- Vercel: deployment tại https://techhub-shop-three.vercel.app. Các dịch vụ
  hosted cần thiết được cấu hình riêng trong Environment Variables; container
  Elasticsearch/Redis nội bộ của Docker Compose không tự tồn tại trên Vercel.

4. BONUS VÀ TRẠNG THÁI BẰNG CHỨNG

- GitHub Actions CI/CD — ĐÃ CHẠY: workflow có `checks` và `publish` thành công;
  package GHCR có tag `sha-1eb56eb` và `latest`. Bằng chứng: [run thành công](bonus/evidence/16-github-actions.png),
  [package GHCR](bonus/evidence/16-ghcr-package.png).
- Elasticsearch — ĐÃ CHẠY: container khỏe mạnh, index có 40 sản phẩm và tìm kiếm
  `ThinkCore` trả về 2 kết quả. Bằng chứng: [container](bonus/evidence/15-elasticsearch-containers.png),
  [đồng bộ index](bonus/evidence/15-elasticsearch-sync.png), [kết quả tìm kiếm](bonus/evidence/15-elasticsearch-search.png),
  [tên biến môi trường Vercel](bonus/evidence/15-elasticsearch-vercel-env.png).
- Horizontal scaling — ĐÃ CHẠY: Nginx phân phối 20 request tới hai backend,
  mỗi backend nhận 10; log ghi nhận cả hai replica đồng bộ 40 sản phẩm. Bằng chứng:
  [container](bonus/evidence/14-scaling-containers.png), [hostname và số request](bonus/evidence/14-scaling-hostnames.png),
  [log backend](bonus/evidence/14-scaling-logs.png).
- Microservices/AI: không được tính là hoàn thành. Hai backend là replica của
  cùng một ứng dụng, không phải microservices.

5. TÀI LIỆU VÀ GIỚI HẠN ĐÃ BIẾT

- Bảng tự đánh giá: Bảng tự đánh giá cho Rubrik.docx. Các bonus có ảnh/log runtime
  tương ứng được đánh dấu Đầy đủ; các tính năng khác vẫn được chấm riêng theo bằng chứng.
- Mô tả bonus và bằng chứng: bonus/README.md; hướng dẫn kỹ thuật nằm trong
  bonus/features/.
- Kịch bản demo: bonus/submission/demo-script.md. Checklist: bonus/submission/checklist-nop-bai.md.
- Ảnh sản phẩm seed là ảnh placeholder từ placehold.co.
- Ảnh/log runtime scaling, Elasticsearch và GitHub Actions đã lưu trong
  bonus/evidence/ và được liên kết ở trên. Ảnh `15-elasticsearch-vercel-env.png` ghi nhận tên Environment
  Variables Elasticsearch trên Vercel; giá trị secret đã được che. Không đưa
  token, API key hoặc thông tin đăng nhập vào tài liệu nộp.
- Các mục OAuth Google/Facebook, email xác nhận đơn và các thao tác admin cần
  được đánh giá riêng; việc các bonus hoạt động không xác nhận các mục đó.

6. CẤU TRÚC CHÍNH

    src/                 Express API: routes, controllers, services, models/config
    frontend/            Frontend Node.js, EJS views và browser scripts
    db/                  PostgreSQL schema và tài liệu database
    nginx/               Reverse proxy/load balancer
    docker-compose.yml   Container cho frontend, 2 backend, DB, Redis, ES và Nginx
    bonus/               Tài liệu, sơ đồ và hướng dẫn bằng chứng
    scripts/              Seed, migration và tạo rubric DOCX

Không đưa .env, .env.local, .vercel, node_modules, secret hoặc dữ liệu volume vào
gói nộp. Chỉ xóa database local nếu muốn khởi tạo lại dữ liệu từ đầu:

    docker compose down -v
    docker compose up -d

Lệnh `down -v` xóa vĩnh viễn dữ liệu PostgreSQL/Redis/Elasticsearch local.
