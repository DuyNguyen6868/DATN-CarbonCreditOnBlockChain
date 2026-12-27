# DATN-CarbonCreditOnBlockChain
Là đồ án kỳ 2026.1 của Nguyễn Cảnh Duy. Giảng viên hướng dẫn: Lê Chí Ngọc

Hệ thống quản lý tín chỉ các-bon: mỗi đợt cấp là một lô NFT (ERC-721) có dãy số sê-ri riêng, lô nạp vào pool đổi thành token PCC
(ERC-20, 1 PCC = 1 tCO2e), tín chỉ đã dùng được hủy vĩnh viễn kèm chứng nhận. Dữ liệu off-chain tổ chức theo CAD Trust V2.0.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `contracts/` | Hợp đồng Solidity, kiểm thử, script triển khai (Hardhat) |
| `backend/` | API và bộ đồng bộ sự kiện (Node.js, Express, PostgreSQL) |
| `frontend/` | Giao diện (Next.js 16, React 19) |
| `deploy/` | Triển khai production: Docker Compose, Nginx, hướng dẫn Cloudflare |
| `*.tex`, `main.pdf` | Báo cáo đồ án |

## Chạy trên máy

Cần Node.js 22 và Docker (không có Docker thì đặt `DATABASE_URL=memory` cho backend). Chạy `npm install` trong ba thư mục
`contracts/`, `backend/`, `frontend/`, rồi mở mỗi lệnh ở một cửa sổ terminal:

```bash
cd contracts && npx hardhat node                          # chuỗi cục bộ, cổng 8545
cd contracts && npm run deploy:local && npm run export    # triển khai và xuất ABI
cd backend && cp .env.example .env && docker compose up -d && npm start
cd frontend && npm run dev                                # http://localhost:3000
```

Kiểm thử: `npm test` trong `contracts/` (38 ca) và `backend/` (45 ca).

## Bảo mật

Các kịch bản tấn công, lớp chặn, mã kiểm thử tương ứng và rủi ro còn lại nằm ở [Kich_ban_bao_mat.md](Kich_ban_bao_mat.md).
Cách triển khai thật nằm ở [deploy/README.md](deploy/README.md). Hệ thống chưa qua kiểm toán độc lập và kiểm thử xâm nhập, nên
chưa dùng với tín chỉ có giá trị thật.
