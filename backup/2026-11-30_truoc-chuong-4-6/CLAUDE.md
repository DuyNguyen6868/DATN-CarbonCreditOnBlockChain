# CLAUDE.md — Nhật ký và hướng dẫn làm việc cho ĐATN

Tệp này ghi lại những gì Claude đã làm, đang làm và sẽ làm trong repo, để mỗi phiên làm việc mới
(của sinh viên hoặc của Claude) nắm được trạng thái hiện tại. Cập nhật lần cuối: 29/11/2026.

## 1. Đề tài

- Đồ án tốt nghiệp "Xây dựng hệ thống quản lý tín chỉ các-bon trên blockchain", kỳ 2026.1,
  GVHD PGS.TS Lê Chí Ngọc, hạn nộp 18/1/2027.
- Phạm vi theo phiếu giao nhiệm vụ: smart contract (ERC-721 phát hành lô, ERC-20 pool, hủy/retire),
  CSDL off-chain theo CAD Trust V2.0, backend API, frontend Next.js.
  Ý tưởng dMRV bằng ảnh vệ tinh không nằm trong phiếu. Không sửa tệp phiếu giao nhiệm vụ (.xlsx).
- Mã nguồn: `contracts/` (Hardhat, Solidity), `backend/` (Node.js, Express, PostgreSQL),
  `frontend/` (Next.js 14).

## 2. Quy tắc bắt buộc khi viết báo cáo

- GVHD yêu cầu báo cáo do sinh viên tự viết. Claude chỉ viết nháp khi được yêu cầu, đánh dấu
  `[BẢN NHÁP]`; sinh viên đọc lại và viết lại theo văn phong của mình.
- Phần chưa làm hoặc chưa kiểm chứng để trong chú thích với dòng `% [VIẾT SAU] <lý do>`.
  Chỗ báo cáo mô tả khác mã nguồn đánh dấu `% [CẦN SỬA MÃ]`.
- Viết "các-bon" trong văn bản tiếng Việt (giữ nguyên tên riêng tiếng Anh, tiêu đề tài liệu tham khảo).
- Không in đậm giữa dòng; mục con dùng `\subsection*`; `tocdepth` = 1; chú thích hình, bảng không có
  dấu chấm cuối; mọi hình và bảng phải được nhắc trong văn bản; hình tự vẽ ghi
  `\hinhtao[Claude]{ngày}` (sửa lại thì thêm `Updated: ngày`).
- Tránh dấu hiệu văn AI theo nhận xét của GVHD: không viết câu ngắn rời rạc, dùng câu chủ động có chủ
  ngữ thật, không tự đặt từ thuần Việt cho thuật ngữ CNTT, không xưng "em/tôi"; "tác giả" chỉ dùng
  trong Kết chương.
- Tài liệu tham khảo: ghi đủ tên tác giả (kể cả khi lặp lại) và địa chỉ truy cập.
- Viết tệp LaTeX bằng công cụ Write/Edit, không dùng heredoc của bash (heredoc làm mất dấu `\`).

## 3. Cấu trúc báo cáo hiện tại (từ 17/11/2026)

| Chương | Tệp | Hình vẽ | Trạng thái |
|---|---|---|---|
| 1. Giới thiệu và khảo sát bài toán | `Chap1.tex` | `figures_chap1.tex` | Đã có đủ nội dung (bản nháp 4/11 và 7/11/2026), đang `\input` |
| 2. Phân tích hệ thống (`chap:phantich`) | `Chap2.tex` | `figures_chap2.tex` | Bản nháp 17/11, bổ sung 25/11/2026, đang `\input` |
| 3. Thiết kế hệ thống (`chap:thietke`) | `Chap3.tex` | `figures_chap3.tex` | Bản nháp 17/11, bổ sung 25/11/2026, đang `\input` |
| 4. Công nghệ, xây dựng và kiểm thử (`chap:congnghe`, `chap:xaydung`) | `Chap4.tex` | `figures_chap4.tex`, `figures_chap5.tex` | Chỉ có khung, `% \input` |
| 5. Giải pháp và đóng góp (`chap:giaiphap`) | `Chap5.tex` | — | Chỉ có khung, `% \input` |
| 6. Kết luận và hướng phát triển (`chap:ketluan`) | `Chap6.tex` | — | Chỉ có khung, `% \input` |

Mỗi tệp `figures_chapN.tex` chỉ được `\input` đúng một lần (trong chương tương ứng) để không định nghĩa
trùng macro. Nội dung từng chương:

- Chương 2: tổng quan chức năng (bảng tác nhân `tab:tacnhan`, use case tổng quát `fig:usecase` +
  `tab:usecase` UC01–UC12, UC12 = Đăng nhập bằng chữ ký ví), sáu use case phân rã: `fig:uc-duan`
  (UC05), `fig:uc-phathanh` (UC06/01/02), `fig:uc-giaodich` (UC07/08/09), `fig:uc-dashboard` (UC10),
  `fig:uc-tracuu` (UC11), `fig:uc-quantri` (UC03); biểu đồ hoạt động `fig:quytrinh`; bảy đặc tả
  UC12, UC06, UC01, UC02, UC07, UC09, UC11 (`tab:dt-uc*`); yêu cầu phi chức năng (từ Chương 1).
- Chương 3: thiết kế kiến trúc (4 lớp `fig:kientruc`, biểu đồ gói `fig:goi`, thiết kế chi tiết gói
  `fig:goi-frontend`, `fig:goi-backend`), thiết kế chi tiết (đặc tả màn hình + `tab:manhinh`, ba
  mockup TikZ `fig:mock-phathanh` /admin, `fig:mock-vi` /wallet, `fig:mock-tracuu` /lookup +
  /certificates; biểu đồ lớp hợp đồng `fig:lophopdong`, trạng thái lô `fig:trangthai`, tuần tự
  `fig:tuantu-mint`, `fig:tuantu-retire`, `fig:tuantu-login`, bảng API `tab:api`, phân tách
  on/off-chain `fig:onoffchain` + `tab:onoffchain`, ERD `fig:erd` đủ 15 bảng, chi tiết bảng
  `tab:csdl-yeucau` (issuance_requests) và `tab:csdl-units` (units)).
- Mockup dùng dữ liệu mẫu thống nhất (lô #2 VN-SOLAR-0007 đã hủy sê-ri 1–300 cho Công ty B, lô #3
  VN-REDD-0001, yêu cầu #12); vẽ màn hình Quản trị theo thiết kế ISSUER_ROLE.
- Chương 4: phần A là khung "Công nghệ sử dụng" cũ, phần B là các mục Xây dựng ứng dụng, Kiểm thử,
  Triển khai của Chương 3 cũ.

## 4. Biên dịch

- MiKTeX, `latexmk -pdf main.tex`. Nên biên dịch trong một bản sao (thư mục tạm) rồi chép `main.pdf`
  về thư mục gốc repo.
- Bản dựng 29/11/2026: 77 trang, 0 lỗi, không còn tham chiếu/trích dẫn chưa định nghĩa. Chương 2 bắt
  đầu ở trang 25, Chương 3 ở trang 43 (số trang Ả Rập; trang vật lý = số Ả Rập + 9).
- `pdftotext` không đọc được phông tiếng Việt của bản PDF; muốn kiểm tra hình thì kết xuất ảnh bằng
  `pdftoppm -r 85 -png`.
- Bẫy TikZ đã gặp: tọa độ `(4.2 |- node)` bị hiểu là nút tên `4`, phải viết `(4.2,0 |- node)`;
  `fit=(a)(-0.6,0.5)` có dấu phẩy phải bọc `fit={...}` (nếu không TeX treo). Nếu latexmk bị dừng
  giữa chừng thì xóa `*.aux` trước khi dựng lại.

## 5. Nhật ký thay đổi

- 20/10–21/10/2026: xây dựng mã nguồn (contracts, backend, frontend), bản trình bày tiến độ.
- 4/11/2026: viết nháp Chương 1 và phần khảo sát (sau đó gộp vào `Chap1.tex`); áp dụng hai lượt góp ý
  phản biện; khảo sát quan sát dùng ảnh chụp màn hình của sinh viên (`image/`).
- 7/11/2026: tái cấu trúc theo mẫu SoICT (`Do_An_Latex_SoiCT/`). Bản trước: `backup/2026-11-07_truoc-mau-soict/`.
  Quyết định của sinh viên: cơ quan quản lý phát hành (mint, ISSUER_ROLE), VVB chỉ thẩm định, phê duyệt.
- 9–10/11/2026: slide bảo vệ 16 trang và tài liệu giải thích từng slide (artifact trên claude.ai).
- 17/11/2026: đổi Chương 2 thành "Phân tích hệ thống" và Chương 3 thành "Thiết kế hệ thống".
  Bản trước: `backup/2026-11-17_truoc-phantich-thietke/` (Chap1–5, main, figures_chap1–5,
  hust-datn.sty, References.bib). Chi tiết:
  - Chuyển phần tổng quan chức năng, đặc tả (đang để chú thích) và yêu cầu phi chức năng từ Chương 1
    sang Chương 2; Chương 1 kết thúc bằng câu dẫn sang Chương 2.
  - Vẽ mới: use case tổng quát có mã UC01–UC11 và tác nhân Người xem công khai, hai biểu đồ use case
    phân rã, biểu đồ hoạt động có chia làn, biểu đồ gói. Sửa hình on/off-chain theo mã thật (kho tệp
    là thư mục của backend, tên sự kiện CreditMinted/Transfer/CreditRetired).
  - Viết nháp đặc tả 5 use case, mục thiết kế gói, giao diện, API, CSDL dựa trên mã nguồn thật (tên
    lỗi revert, route, bảng CSDL).
  - Chương Công nghệ cũ và các mục Xây dựng/Kiểm thử/Triển khai gom vào `Chap4.tex` mới; Giải pháp
    thành `Chap5.tex`, Kết luận thành `Chap6.tex`.
  - `main.tex`: bật `\input{Chap2}`, `\input{Chap3}`; thêm viết tắt ERD, JWT, PCC, RPC, UML, CSDL,
    IPFS; thêm thuật ngữ Redeem, Reorg, Revert.
  - Kiểm tra bằng ảnh kết xuất và sửa chồng lấn ở hình 2.1, 2.2, 2.4 và 3.2.
- 25/11/2026: bổ sung use case và các phần còn thiếu theo mẫu SoICT. Bản trước:
  `backup/2026-11-25_truoc-bo-sung-uc/` (Chap2, Chap3, figures_chap2, figures_chap3, main, CLAUDE.md).
  - Chương 2: thêm UC12 (đăng nhập bằng chữ ký ví) vào hình và bảng use case tổng quát; vẽ bốn use
    case phân rã mới (UC05, UC10, UC11, UC03); thêm đặc tả UC12 và UC07; đoạn về tạm dừng hợp đồng
    (chuyển PCC không bị dừng).
  - Chương 3: biểu đồ gói chi tiết frontend, backend (vẽ trong 15 cm); đặc tả màn hình (≥1280px,
    MetaMask, cột 1100px, màu #1f7a4d/#b3261e, chế độ tối); ba mockup; tuần tự đăng nhập; ERD thêm
    auth_nonces, sync_state; bảng chi tiết issuance_requests, units. Mọi chi tiết đối chiếu với mã
    (nhãn nút, trường chứng nhận, route approve, indexer khớp theo verification_doc_hash, test dùng
    pg-mem + applyEvent).
- 29/11/2026: sửa mã theo thiết kế. Bản trước của báo cáo: `backup/2026-11-29_truoc-issuer-role/`.
  - Contract: `VERIFIER_ROLE` -> `ISSUER_ROLE` (VVB không còn vai trò on-chain), `CreditBatch.issuer`,
    sự kiện `CreditMinted(..., issuer, ...)`; deploy.js cấp ISSUER_ROLE cho `ISSUER_ADDRESS` hoặc ví deploy.
  - Backend: cột `issuances.issuer_address` (đổi tên từ verifier_address, CSDL cũ phải tạo lại);
    danh sách/chi tiết yêu cầu kèm `verification_body`; route mới `POST /api/projects/:id/validations`
    (gắn PDD, ghi bảng validations); chi tiết dự án và bản xuất CAD Trust có `validations`.
  - Frontend: `/admin` có mục "Yêu cầu đã phê duyệt, chờ phát hành" + nút "Phát hành lô (ký bằng
    MetaMask)" theo mockup, đổi vai trò ADMIN thì grant/revoke ISSUER_ROLE; `/verifier` chỉ duyệt/từ
    chối; `/owner` có biểu mẫu sửa dự án và gắn PDD; trang dự án hiện bảng PDD.
  - Kiểm thử: 26/26 Hardhat (TC-02 thêm thu hồi quyền), 18/18 backend (thêm API-17, API-18), E2E-01
    và smoke-api (E2E-02, ví VVB mint bị từ chối) đạt; độ phủ không đổi (100% / 88,46%); gas mintBatch
    trung bình 288.127. Đã cập nhật `figures_chap5.tex`, bảng API, xóa mọi `[CẦN SỬA MÃ]`.
  - Slide bảo vệ: sửa slide 9, 12, 13, 14, 15 (ISSUER_ROLE, 18/18, gas, 28 endpoint, 44 ca).
  - Thêm `LINKS.md` (liên kết nhanh tới báo cáo, slide, hệ thống, Sepolia).
  - Slide bảo vệ: thêm slide 2 "Vì sao cần xây dựng hệ thống này?" (thị trường, niềm tin, thời điểm ở
    Việt Nam, lợi ích cho từng bên; số liệu theo mục Đặt vấn đề Chương 1), deck thành 17 trang; sửa
    27 -> 28 endpoint ở slide kiến trúc và backend. Slide "Đặt vấn đề" mở rộng thành bốn vấn đề theo
    Chương 1 (tính toán kép, nguồn gốc, dữ liệu phân mảnh, hủy khó kiểm tra) và đưa lên trang 3,
    slide Khái niệm thành trang 4.
- 30/11/2026: cập nhật tài liệu giải thích slide theo deck 17 trang (thêm mục slide 2, 3; đánh lại số
  và thời lượng các slide 4–17; sửa hỏi đáp ISSUER_ROLE, 18/18, 28 endpoint, gas 288.127; bảng thuật
  ngữ theo số slide mới).
- 30/11/2026: triển khai lên Sepolia (chainId 11155111) bằng ví 0x0AD34A1BDd421F316f6Db16aD87469AB47635Cd7
  (giữ DEFAULT_ADMIN_ROLE và ISSUER_ROLE). CarbonCreditNFT 0xe334873023AEd8E84E725Db27B0eEf1b928b617C,
  CarbonPool 0x5867bcdb5f2593c529910C992636167A08162D70, khối bắt đầu 12.242.540; cả hai đã verify trên
  Etherscan; mã giao dịch ghi trong `LINKS.md` mục 5. RPC là publicnode (không cần tài khoản).
  - Sinh viên điền khóa vào `contracts/.env.example` (tệp được git theo dõi); Claude chuyển sang
    `contracts/.env` và trả `.env.example` về bản mẫu. Tạo `backend/.env` (CSDL riêng `carbon_sepolia`,
    `INDEXER_INTERVAL_MS=12000`) và `frontend/.env.local` (explorer Sepolia); cả ba đều bị git bỏ qua.
  - `export-abi.js sepolia` đã ghi đè `backend/src/contracts.json`, `frontend/lib/contracts.json`; muốn
    chạy mạng cục bộ thì chạy lại `npm run export`.
  - Backend chạy thử với Sepolia (DATABASE_URL=memory) không có lỗi đồng bộ. Gas đo trên Sepolia cao hơn
    nhiều so với Hardhat cục bộ (tạo NFT 16.928.999 so với 2.431.505; grantRole 133.519), giá gas 10 wei
    nên phí không đáng kể; khi viết Chương 4 ghi rõ số liệu nào đo ở mạng nào.
  - Script `npm run db:init` trỏ tới `src/scripts/init-db.js` không tồn tại; lược đồ tự tạo khi `npm start`.
  - Luồng mẫu trên Sepolia (script mới `contracts/scripts/sample-sepolia.js`, ví VVB/chủ dự án/Công ty B
    tạo ngẫu nhiên, khóa trong `deployments/sample-wallets.sepolia.json` đã gitignore): dự án VN-SOLAR-0007,
    yêu cầu #1, lô #1 (1000 tCO2e, sê-ri 1–1000), Công ty B hủy sê-ri 1–300, chứng nhận #0; backend với
    PostgreSQL `carbon_sepolia` đồng bộ đúng (stats 1 dự án, 1 lô, 1000 phát hành, 300 hủy). Gas trên
    Sepolia: mintBatch 1.484.784, nạp pool 712.187, chuyển PCC 140.815, retire 1.164.597, chuyển ETH
    204.600 (Hardhat cục bộ: mintBatch trung bình 288.127). Mã giao dịch trong `LINKS.md` mục 5.

## 6. Việc còn mở

### Trong báo cáo (`[VIẾT SAU]`)
- Sinh viên đọc và viết lại các phần `[BẢN NHÁP]` của Chương 2, 3.
- Chương 3: mockup TikZ đã có (25/11); sinh viên có thể thay bằng Figma. Ảnh chụp màn hình thật đưa
  vào Chương 4.
- Khi `\input` Chương 4, 5: đổi các chỗ viết chữ thành `\ref` (Chap1.tex dòng ~84, ~89; Chap3.tex
  "Chương Giải pháp và đóng góp", "Chương tiếp theo"); bật lại CBAM, dApp, DeFi, PoS, PoW trong
  danh mục viết tắt.
- Viết nội dung Chương 4 (công nghệ ≤ 10 trang: yêu cầu phục vụ, phương án thay thế, lý do chọn;
  kết quả cài đặt, kiểm thử, triển khai), Chương 5, Chương 6, lời cảm ơn, tóm tắt, phụ lục; chèn
  bản scan nhận xét GVHD và phiếu báo cáo tiến độ.
- Phỏng vấn chuyên gia cho phần khảo sát (sinh viên tự làm).

### Lệch giữa thiết kế và mã nguồn (`[CẦN SỬA MÃ]`)
- Không còn (đã sửa 29/11/2026). Tài liệu giải thích slide (artifact FcVevjJyqZ9bk8AEq38mxK) đã cập
  nhật theo deck 17 trang ngày 30/11/2026.

### Kế hoạch tiếp theo (đề xuất)
1. Sinh viên duyệt Chương 2, 3 (nội dung và hình).
2. (Xong 29/11) Sửa mã theo ISSUER_ROLE và chạy lại toàn bộ kiểm thử.
3. (Xong 30/11) Deploy và luồng mẫu trên Sepolia. Còn lại: đưa địa chỉ, mã giao dịch vào Chương 4 và
   slide 15; chụp màn hình giao diện chạy với Sepolia cho Chương 4.
4. Viết nháp Chương 4, rồi Chương 5, 6 khi sinh viên yêu cầu.
