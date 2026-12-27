# Triển khai production trên một máy chủ

```
Internet ─► Cloudflare ─► Nginx (80, 443) ─► frontend (3000)
                                          └► backend (4000) ─► PostgreSQL (5432)
                                                            └► nút RPC của blockchain
```

Chỉ Nginx mở cổng ra ngoài. PostgreSQL và frontend nằm trong mạng nội bộ không có đường ra Internet; backend chỉ có đường ra để gọi RPC.
Backend, frontend và Nginx không chạy bằng root, hệ thống tệp chỉ đọc, và mỗi container có trần RAM, CPU.

## Các bước

1. Máy chủ Linux có Docker và plugin Compose. Trên Docker Desktop, Nginx thấy mọi khách chung một IP nên rate limit theo IP chỉ
   đúng khi chạy trên Linux.
2. `cp .env.example .env`, điền giá trị (`openssl rand -hex 32` cho mỗi bí mật), rồi `chmod 600 .env`.
3. Kiểm tra `backend/src/contracts.json` và `frontend/lib/contracts.json` đang trỏ đúng mạng (`npm run export` trong `contracts/`).
4. Đặt chứng chỉ vào `certs/fullchain.pem`, `certs/privkey.pem` (Cloudflare Origin CA hoặc Let's Encrypt). Người dùng `nginx`
   (uid 101) phải đọc được: `chown 101 certs/privkey.pem && chmod 400 certs/privkey.pem`.
5. `docker compose -f docker-compose.prod.yml up -d --build --wait`
6. Làm theo [CLOUDFLARE.md](CLOUDFLARE.md).

Dịch vụ `migrate` chạy một lần bằng tài khoản sở hữu CSDL để tạo bảng và vai trò `carbon_app`. Backend chỉ biết mật khẩu của
`carbon_app`, vai trò không xóa được bảng và không sửa được nhật ký kiểm toán.

## Vận hành

| Việc | Cách làm |
|---|---|
| Xem sức khỏe | `curl https://TEN-MIEN/api/health`: `healthy` sai, `lag_blocks` tăng dần hoặc `failed_events` tăng thì cần xem nhật ký |
| Xem nhật ký | `docker compose -f docker-compose.prod.yml logs -f nginx backend` |
| Xem nhật ký kiểm toán | `docker compose -f docker-compose.prod.yml exec db psql -U carbon_owner -d carbon -c "SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50"` |
| Sao lưu CSDL | `docker compose -f docker-compose.prod.yml exec -T db pg_dump -U carbon_owner carbon \| gzip > carbon-$(date +%F).sql.gz`, chép ra máy khác, thử khôi phục định kỳ |
| Sao lưu hồ sơ | sao lưu volume `carbon-registry_uploads`; mã băm trên chuỗi cho biết bản sao có bị sửa hay không |
| Buộc mọi người đăng nhập lại | đổi `JWT_SECRET` trong `.env` rồi `up -d backend` |
| Cập nhật | `git pull`, `docker compose -f docker-compose.prod.yml build --pull`, `up -d` |

Quy trình ứng phó sự cố và danh sách kiểm tra trước khi vận hành nằm ở [Kich_ban_bao_mat.md](../Kich_ban_bao_mat.md).
