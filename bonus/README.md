# TechHub — bonus và bằng chứng

Thư mục này trình bày các tính năng bonus đã triển khai, bằng chứng runtime tương ứng và tài liệu bổ trợ. Những ảnh dưới đây là ảnh chụp khi các chức năng đang chạy; sơ đồ trong `diagrams/` dùng để minh họa luồng thiết kế.

## Bonus lấy điểm thêm

### Elasticsearch — +0.5

TechHub đồng bộ sản phẩm vào Elasticsearch và dùng index cho tìm kiếm catalog. Khi Elasticsearch không sẵn sàng, ứng dụng có fallback PostgreSQL.

- **Runtime:** Elasticsearch healthy; index có 40 sản phẩm; `ThinkCore` trả 2 kết quả.
- **Bằng chứng:** [container](evidence/15-elasticsearch-containers.png) · [đồng bộ 40 sản phẩm](evidence/15-elasticsearch-sync.png) · [kết quả tìm kiếm](evidence/15-elasticsearch-search.png)
- **Cấu hình Vercel:** [tên biến môi trường đã khai báo](evidence/15-elasticsearch-vercel-env.png). Giá trị secret được che.
- **Chi tiết và cách tái hiện:** [features/elasticsearch.md](features/elasticsearch.md)

### GitHub Actions CI/CD — +0.5

Workflow kiểm tra cú pháp, cấu hình Docker Compose và build image. Khi push lên `main`, workflow publish Docker image lên GHCR với tag SHA và `latest`.

- **Runtime:** job `checks` và `publish` đều thành công; GHCR có `sha-1eb56eb` và `latest` cùng commit.
- **Bằng chứng:** [workflow thành công](evidence/16-github-actions.png) · [package GHCR](evidence/16-ghcr-package.png)
- **Chi tiết và cách tái hiện:** [features/github-actions.md](features/github-actions.md)

## Bằng chứng scaling trong rubric chính

Scaling được yêu cầu ở mục “Khác” của rubric chính, không tính là một trong các bonus +0.5. Compose chạy hai Express backend sau Nginx, dùng Redis cho session; 20 request được chia đều 10/10 giữa hai hostname.

- **Bằng chứng:** [containers](evidence/14-scaling-containers.png) · [phân phối hostname 10/10](evidence/14-scaling-hostnames.png) · [log hai backend](evidence/14-scaling-logs.png)
- **Chi tiết và cách tái hiện:** [features/scaling.md](features/scaling.md)

## Cấu trúc thư mục

- `features/` — mô tả cách hoạt động, trạng thái và hướng dẫn tái hiện.
- `evidence/` — ảnh chụp runtime. Không chỉnh sửa nội dung bằng chứng; chỉ đổi tên file để dễ nhận biết.
- `diagrams/` — các sơ đồ luồng ứng dụng hiện có.

Scaling là tính năng rubric chính như ghi ở trên.
