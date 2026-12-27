# Liên kết nhanh – ĐATN Hệ thống quản lý tín chỉ các-bon trên blockchain

Cập nhật: 26/12/2026. Trong VS Code, mở tệp này rồi nhấn `Ctrl+Shift+V` để xem dạng có liên kết bấm được.

## Mở nhanh

| Mục | Liên kết |
|---|---|
| Slide báo cáo tiến độ đến Chương 3 (16 trang, 1/12/2026) | https://claude.ai/artifact/HdYCh4o4nD1b5SWy5QxsdT |
| Giải thích từng slide báo cáo tiến độ (lời nói, chỗ khó, câu hỏi thầy có thể hỏi) | [Giai_thich_slide_tien_do.md](Giai_thich_slide_tien_do.md) |
| Báo cáo PDF mới nhất (121 trang, 6 chương, dựng 27/12/2026) | [main.pdf](main.pdf) · mở bằng trình đọc PDF: [file:///D:/52, ĐATN/…/main.pdf](<file:///D:/52, ĐATN/DATN-CarbonCreditOnBlockChain/main.pdf>) |
| Kịch bản bảo mật (26 kịch bản tấn công, lớp chặn, kết quả kiểm chứng, câu trả lời khi bảo vệ) | [Kich_ban_bao_mat.md](Kich_ban_bao_mat.md) |
| Triển khai production (Nginx, Docker, Cloudflare) | [deploy/README.md](deploy/README.md) · [deploy/CLOUDFLARE.md](deploy/CLOUDFLARE.md) |
| Ôn phản biện (câu hỏi, đáp án, bảng theo dõi) | [On_tap_phan_bien.md](On_tap_phan_bien.md) |
| Hợp đồng trên Sepolia (Etherscan) | [CarbonCreditNFT](https://sepolia.etherscan.io/address/0x28a4834F30D7D8aF69b8D2F9070F5f18164264c8#code) · [CarbonPool](https://sepolia.etherscan.io/address/0x33FdB90538A69cf21707a7A04A2B86c9fFdA82D4#code) |
| Kho GitHub | https://github.com/DuyNguyen6868/DATN-CarbonCreditOnBlockChain |
| Nhật ký làm việc với Claude | [CLAUDE.md](CLAUDE.md) |

VS Code không hiển thị được PDF nên bấm `main.pdf` trong VS Code sẽ chỉ thấy mã nhị phân. Cách mở chắc chắn nhất là chạy lệnh sau trong terminal ở thư mục repo (mở bằng trình đọc PDF mặc định của Windows):

```powershell
Invoke-Item main.pdf
```

Hoặc trong cây thư mục của VS Code, bấm chuột phải vào `main.pdf` → "Reveal in File Explorer" rồi nhấp đúp.

## Tài liệu khác

| Mục | Liên kết |
|---|---|
| Slide bảo vệ cũ (17 trang, 29/11/2026; để dùng lại khi bảo vệ) | https://claude.ai/artifact/C87FLkTLrZKVS47JoVWhQM |
| Tài liệu giải thích slide bảo vệ cũ | https://claude.ai/artifact/FcVevjJyqZ9bk8AEq38mxK |
| Slide báo cáo tiến độ đầu tiên (21/10/2026) | https://claude.ai/artifact/6hnorKXhuCf8Fvh5veWwmD |
| Danh sách mọi artifact | https://claude.ai/code/artifacts |
| Phiếu giao nhiệm vụ (không sửa) | [Phieu_giao_nhiem_vu_Nguyen_Canh_Duy_20227174.xlsx](Phieu_giao_nhiem_vu_Nguyen_Canh_Duy_20227174.xlsx) |
| Bản sao lưu trước mỗi lần sửa lớn | [backup/](backup/) |

Biên dịch báo cáo: `latexmk -pdf main.tex` (MiKTeX).

## Mã nguồn

| Mục | Liên kết |
|---|---|
| Smart contract | [CarbonCreditNFT.sol](contracts/contracts/CarbonCreditNFT.sol) · [CarbonPool.sol](contracts/contracts/CarbonPool.sol) |
| Kiểm thử hợp đồng (38 ca) | [CarbonCredit.test.js](contracts/test/CarbonCredit.test.js) · bảo mật [Security.test.js](contracts/test/Security.test.js) |
| Script triển khai | [deploy.js](contracts/scripts/deploy.js) |
| Địa chỉ hợp đồng đã triển khai | [deployments/](contracts/deployments/) |
| Báo cáo gas, độ phủ | [gas-report.txt](contracts/gas-report.txt) · [coverage/index.html](contracts/coverage/index.html) |
| Backend (API, indexer) | [backend/src/](backend/src/) · lược đồ CSDL [schema.sql](backend/db/schema.sql) |
| Kiểm thử API (45 ca) | [api.test.js](backend/test/api.test.js) · bảo mật [security.test.js](backend/test/security.test.js) |
| Kiểm tra tự động trên GitHub Actions | [security.yml](.github/workflows/security.yml) |
| Frontend (Next.js) | [frontend/app/](frontend/app/) |

## Hệ thống chạy trên máy (sau khi khởi động)

| Màn hình | Địa chỉ | Ai dùng |
|---|---|---|
| Danh sách dự án | http://localhost:3000/ | Công khai |
| Tra cứu số sê-ri | http://localhost:3000/lookup | Công khai |
| Chứng nhận hủy | http://localhost:3000/certificates/0 | Công khai |
| Dự án của tôi (đăng ký, sửa, gắn PDD, gửi yêu cầu) | http://localhost:3000/owner | Chủ dự án |
| Thẩm định | http://localhost:3000/verifier | VVB |
| Quản trị (phát hành lô, phân quyền, tạm dừng) | http://localhost:3000/admin | Cơ quan quản lý |
| Ví tín chỉ | http://localhost:3000/wallet | Mọi tài khoản |
| Dashboard bù trừ phát thải | http://localhost:3000/dashboard | Mọi tài khoản |
| API – thống kê | http://localhost:4000/api/stats | Công khai |
| API – danh sách dự án | http://localhost:4000/api/projects | Công khai |
| API – xuất CAD Trust dự án #1 | http://localhost:4000/api/cadtrust/projects/1 | Công khai |

Lần đầu sau đợt bảo mật 26/12/2026: chạy `npm install` trong `backend/`, `frontend/`. CSDL tạo trước ngày này thuộc lược đồ cũ nên backend sẽ báo lỗi khi khởi động; hãy tạo CSDL mới rồi để bộ đồng bộ đọc lại từ chuỗi (hồ sơ và tài khoản off-chain phải nhập lại).

Khởi động (mạng Hardhat cục bộ), mỗi lệnh một cửa sổ terminal:

```bash
cd contracts && npx hardhat node                                   # 1. chuỗi cục bộ, cổng 8545
cd contracts && npm run deploy:local && npm run export             # 2. triển khai + xuất ABI
cd backend   && docker compose up -d && npm start                  # 3. PostgreSQL + API cổng 4000 (DATABASE_URL=memory nếu không có Docker)
cd frontend  && npm run dev                                        # 4. giao diện cổng 3000
```

Kiểm thử: `cd contracts && npx hardhat test` · `cd backend && npm test` · `cd contracts && npm run e2e`.

## Mạng thử nghiệm Sepolia

Phiên bản hiện tại triển khai ngày 26/12/2026 tại khối 12.417.484, có đủ các cơ chế bảo mật (hạn mức phát hành theo ngày, PAUSER_ROLE, chuyển quyền quản trị hai bước chờ 1 ngày, chặn chuyển PCC khi tạm dừng), mã nguồn đã verify trên Etherscan. Chi tiết: [deployments/sepolia.json](contracts/deployments/sepolia.json).

| Mục | Liên kết |
|---|---|
| Ví deploy = cơ quan quản lý (DEFAULT_ADMIN_ROLE, ISSUER_ROLE, PAUSER_ROLE) | https://sepolia.etherscan.io/address/0x0AD34A1BDd421F316f6Db16aD87469AB47635Cd7 |
| Hợp đồng CarbonCreditNFT (mã nguồn) | https://sepolia.etherscan.io/address/0x28a4834F30D7D8aF69b8D2F9070F5f18164264c8#code |
| Hợp đồng CarbonPool (mã nguồn) | https://sepolia.etherscan.io/address/0x33FdB90538A69cf21707a7A04A2B86c9fFdA82D4#code |
| Giao dịch tạo CarbonCreditNFT | https://sepolia.etherscan.io/tx/0x65bea17ed65efef31a5ecae724d2ae030b49f65043b988ceb0477f0d90f4332f |
| Giao dịch tạo CarbonPool | https://sepolia.etherscan.io/tx/0x6f2897072f788ae96ac5a809bac05e66c2c1567d3f91104ccccd9e8c7c3064e8 |
| Cấp RETIREMENT_AGENT_ROLE cho pool | https://sepolia.etherscan.io/tx/0x2d3f9dc9f58e4f66f5da2266344e50904bd28eee0cfbf76ad3f646c631c0e76d |
| Cấp ISSUER_ROLE cho ví cơ quan quản lý | https://sepolia.etherscan.io/tx/0x2b4c95966043074bbb0a8f81d67e717ad1a540c1c527ea434f94f65a6e2c63a3 |
| Mẫu: phát hành lô #1 VN-SOLAR-0007, 1000 tCO2e, sê-ri 1–1000 (mintBatch) | https://sepolia.etherscan.io/tx/0x9235110c7cdadd678558d136a5d22e129044574b87fcad8c20575ab5d46457b7 |
| Mẫu: chủ dự án nạp lô #1 vào pool (safeTransferFrom) | https://sepolia.etherscan.io/tx/0xb316f52aa2f5c908f469a0b3ca8b124f47c708edc065d67fa34bf61f3697fef7 |
| Mẫu: chuyển 300 PCC cho Công ty B | https://sepolia.etherscan.io/tx/0x8c6bf80ff95f351a0a4429581dcab589fa6a847293993a67a6a17ca88507fca3 |
| Mẫu: Công ty B hủy 300 tCO2e, sê-ri 1–300, chứng nhận #0 (retire) | https://sepolia.etherscan.io/tx/0xcbd7cffdc5f17a98b64ab7ab89a1ec34667ad4ae269611f080759f885fe4b999 |
| Ví mẫu: VVB A / chủ dự án / Công ty B | 0x9E8b3C6271Be70a361bED7EAa0Edf56DAec58502 · 0x3668cF7882172E5698a879Ef64b68eE7957D8289 · 0xAf078b9da20B13e7Ce6Dc5DB8427EED31665e815 |
| Trình duyệt khối Sepolia | https://sepolia.etherscan.io |
| RPC đang dùng (công khai, không cần tài khoản) | https://ethereum-sepolia-rpc.publicnode.com |
| Lấy ETH thử nghiệm (faucet) | https://sepolia-faucet.pk910.de (PoW) · https://cloud.google.com/application/web3/faucet/ethereum/sepolia |
| Tạo Etherscan API key | https://etherscan.io/myapikey |

Luồng mẫu chạy bằng `npx hardhat run scripts/sample-sepolia.js --network sepolia` khi backend đang chạy; kết quả và gas từng bước ở [deployments/sample-sepolia.json](contracts/deployments/sample-sepolia.json). Khóa của ba ví mẫu nằm trong `contracts/deployments/sample-wallets.sepolia.json` (không commit), có thể nhập vào MetaMask (Add account → Import account) để xem trên giao diện.

Chạy hệ thống với Sepolia (đã có `contracts/.env`, `backend/.env`, `frontend/.env.local`, đều không commit):

```bash
cd backend  && docker compose up -d                                       # PostgreSQL
docker compose exec postgres createdb -U carbon carbon_sepolia_v2         # chỉ lần đầu (đã tạo 26/12/2026)
cd backend  && npm start                                                  # API + đồng bộ sự kiện từ Sepolia
cd frontend && npm run dev                                                # MetaMask chọn mạng Sepolia
```

Quay lại mạng cục bộ: `cd contracts && npm run export` (ghi lại contracts.json của localhost) và đổi `RPC_URL`, `DATABASE_URL` trong `backend/.env`.

### Phiên bản 1 trên Sepolia (30/11/2026, không dùng nữa)

Triển khai trước đợt bảo mật, tại khối 12.242.542; dữ liệu nằm ở CSDL `carbon_sepolia`. Hồ sơ: [sepolia-v1.json](contracts/deployments/sepolia-v1.json) · [sample-sepolia-v1.json](contracts/deployments/sample-sepolia-v1.json).

| Mục | Liên kết |
|---|---|
| Hợp đồng CarbonCreditNFT (mã nguồn) | https://sepolia.etherscan.io/address/0xe334873023AEd8E84E725Db27B0eEf1b928b617C#code |
| Hợp đồng CarbonPool (mã nguồn) | https://sepolia.etherscan.io/address/0x5867bcdb5f2593c529910C992636167A08162D70#code |
| Giao dịch tạo CarbonCreditNFT | https://sepolia.etherscan.io/tx/0x89251ccd18ddc09812e3dfd2505732de487d4f46758d0cf7d0d85a028e92e0a0 |
| Giao dịch tạo CarbonPool | https://sepolia.etherscan.io/tx/0x33536ddf3309258229b659d333c4bc4b3fcae761f955e180ebd671caee359a46 |
| Cấp RETIREMENT_AGENT_ROLE cho pool | https://sepolia.etherscan.io/tx/0x78231b9dd1d53061b4c0334026b583d4b66073b0fd0015172a80b0bd7d732dbc |
| Cấp ISSUER_ROLE cho ví cơ quan quản lý | https://sepolia.etherscan.io/tx/0xaa9ba3ebe1e4212c9e38b248ec54cd5d08b1a28373d90d880f795f2d12a4a0af |
| Mẫu: phát hành lô #1 VN-SOLAR-0007, 1000 tCO2e, sê-ri 1–1000 (mintBatch) | https://sepolia.etherscan.io/tx/0x985f02e8125552a257daeb6f284acb250c576ffcf9725f198eda3135fe60891c |
| Mẫu: chủ dự án nạp lô #1 vào pool (safeTransferFrom) | https://sepolia.etherscan.io/tx/0x3506823e7c1e310ece72f9ed8fb8e000284bc1534de8617f6b4582cf2d069415 |
| Mẫu: chuyển 300 PCC cho Công ty B | https://sepolia.etherscan.io/tx/0xd23539bf2e939626dc2f044c42c144320c76cfabc5bc4c7c3b2e6611e1b94ca0 |
| Mẫu: Công ty B hủy 300 tCO2e, sê-ri 1–300, chứng nhận #0 (retire) | https://sepolia.etherscan.io/tx/0x4ecfd896d58e99c35a7ced216f29f207b9daed1fff3aeb2e9db765dfabfd2dc2 |
