# Bonus: Elasticsearch cho tìm kiếm sản phẩm

## Tích hợp trong source

- `docker-compose.yml` định nghĩa Elasticsearch single-node, chỉ expose trong mạng Docker.
- `src/services/searchService.js` tạo và đồng bộ index sản phẩm.
- `src/services/catalogService.js` dùng kết quả tìm kiếm để lấy sản phẩm; PostgreSQL là fallback khi Elasticsearch chưa sẵn sàng.
- Local Compose dùng `http://elasticsearch:9200`. Môi trường Vercel cần Elasticsearch hosted; địa chỉ `localhost:9200` trong function Vercel không trỏ tới container Compose.

## Trạng thái bằng chứng

Đã xác minh bằng ảnh runtime:

- `../evidence/15-elasticsearch-containers.png`: Elasticsearch healthy và hai backend đang chạy.
- `../evidence/15-elasticsearch-sync.png`: backend đồng bộ 40 sản phẩm vào index.
- `../evidence/15-elasticsearch-search.png`: index có 40 document và truy vấn `ThinkCore` trả về 2 sản phẩm.
- `../evidence/15-elasticsearch-vercel-env.png`: tên Environment Variables Elasticsearch trên Vercel; giá trị secret không hiển thị.

## Xác minh local

Tại thư mục gốc project:

```powershell
docker compose up -d
docker compose ps elasticsearch backend-1 backend-2
docker compose logs --tail=50 backend-1 backend-2
docker compose exec elasticsearch curl -fsS http://localhost:9200/techhub-products/_count
Invoke-RestMethod 'http://localhost:8080/api/products/search?q=ThinkCore'
```

Chụp container, log đồng bộ và kết quả tìm kiếm thật vào:

- `bonus/evidence/15-elasticsearch-containers.png`
- `bonus/evidence/15-elasticsearch-sync.png`
- `bonus/evidence/15-elasticsearch-search.png`

Với Vercel, đặt URL dịch vụ Elasticsearch hosted trong `ELASTICSEARCH_URL` và API key/credential tương ứng trong Environment Variables. Redeploy rồi kiểm tra log và tìm kiếm. Không đưa key hoặc mật khẩu vào ảnh hay commit.
