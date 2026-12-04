# Bonus: GitHub Actions CI và publish Docker image

## Workflow trong source

Workflow `.github/workflows/ci-cd.yml` được thiết lập để chạy khi push lên `main` hoặc mở pull request:

- Job `checks` cài package, chạy `npm run check`, kiểm tra cấu hình Compose và build Docker image.
- Job `publish` chỉ chạy sau `checks` thành công trên push vào `main`; dùng `GITHUB_TOKEN` để publish image lên GHCR với tag `latest` và tag SHA.

## Trạng thái bằng chứng

Đã xác minh bằng ảnh runtime:

- `../evidence/16-github-actions.png`: workflow có cả `checks` và `publish` thành công, trên branch `main`.
- `../evidence/16-ghcr-package.png`: GHCR hiển thị image tag `sha-1eb56eb` và `latest`, cùng commit SHA với workflow run.

## Cách xác minh và chụp ảnh

1. Commit và push workflow lên GitHub.
2. Mở tab **Actions** và chọn **CI and publish Docker image**.
3. Sau khi hoàn tất, xác nhận `checks` thành công. Trên push vào `main`, xác nhận `publish` thành công.
4. Chụp run thành công vào `bonus/evidence/16-github-actions.png`.
5. Mở **Packages** của repository, xác nhận image có tag SHA và `latest`; chụp vào `bonus/evidence/16-ghcr-package.png`.

Nếu `publish` không chạy, kiểm tra event là push vào `main`. Nếu bị từ chối quyền, kiểm tra quyền Actions/Packages của repository. Không chụp hoặc công khai token.
