# Bonus: Horizontal scaling với Nginx và Redis

## Thiết kế có trong source

- `docker-compose.yml` khai báo hai replica cùng chạy Express: `backend-1` và `backend-2`.
- `nginx/default.conf` đặt hai backend trong upstream; Nginx dùng round-robin mặc định.
- Hai backend dùng PostgreSQL chung và Redis cho session. Socket.IO adapter dùng Redis để chia sẻ sự kiện giữa các replica.
- `GET /api/instance` trả hostname của backend xử lý request.

## Trạng thái bằng chứng

Đã xác minh bằng ảnh runtime:

- `../evidence/14-scaling-containers.png`: hai backend, Nginx và Redis đang chạy; Redis healthy.
- `../evidence/14-scaling-hostnames.png`: 20 request qua Nginx được chia 10 cho `techhub-api-1` và 10 cho `techhub-api-2`.
- `../evidence/14-scaling-logs.png`: cả hai backend khởi động và đồng bộ 40 sản phẩm.

Ảnh `docker compose up -d` có cảnh báo orphan containers cũ, nhưng các service hiện tại đều khởi động; cảnh báo này không ảnh hưởng bằng chứng chia tải.

## Cách xác minh và chụp ảnh

Từ thư mục gốc repository, khởi động Docker Desktop rồi chạy:

```powershell
docker compose up -d
docker compose ps backend-1 backend-2 nginx redis
```

Chụp trạng thái container vào `bonus/evidence/14-scaling-containers.png`. Sau đó chạy:

```powershell
1..20 | ForEach-Object {
  (Invoke-RestMethod http://localhost:8080/api/instance).hostname
} | Group-Object
```

Kết quả cần hiển thị cả `techhub-api-1` và `techhub-api-2`. Chụp kết quả vào `bonus/evidence/14-scaling-hostnames.png`. Có thể lưu thêm `docker compose logs --tail=30 backend-1 backend-2` vào ảnh `14-scaling-logs.png`.

Nếu chỉ thấy một hostname, kiểm tra container và Nginx trước khi đánh dấu mục này đạt. Không dựng ảnh giả lập.
