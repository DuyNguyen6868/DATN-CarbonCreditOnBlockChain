# CLAUDE.md — Nhật ký và hướng dẫn làm việc cho ĐATN

Tệp này ghi lại những gì Claude đã làm, đang làm và sẽ làm trong repo, để mỗi phiên làm việc mới
(của sinh viên hoặc của Claude) nắm được trạng thái hiện tại. Cập nhật lần cuối: 28/12/2026.

## 1. Đề tài

- Đồ án tốt nghiệp "Xây dựng hệ thống quản lý tín chỉ các-bon trên blockchain", kỳ 2026.1,
  GVHD PGS.TS Lê Chí Ngọc, hạn nộp 18/1/2027.
- Phạm vi theo phiếu giao nhiệm vụ: smart contract (ERC-721 phát hành lô, ERC-20 pool, hủy/retire),
  CSDL off-chain theo CAD Trust V2.0, backend API, frontend Next.js.
  Ý tưởng dMRV bằng ảnh vệ tinh không nằm trong phiếu. Không sửa tệp phiếu giao nhiệm vụ (.xlsx).
- Mã nguồn: `contracts/` (Hardhat, Solidity), `backend/` (Node.js, Express, PostgreSQL),
  `frontend/` (Next.js 16, React 19), `deploy/` (Docker Compose, Nginx, Cloudflare).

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
- Viết hoa "Mục" khi đi kèm số ("Mục 1.1", trong mã là `Mục~\ref{...}`), giống "Chương 2"; "mục này", "ba mục đầu" vẫn viết thường.
- Ưu tiên câu dài có liên kết (trong đó, còn, vì, nên, nhờ đó), câu chủ động; thay cả "kiểm tra được" bằng "có thể kiểm tra", "X bị từ chối" bằng "hợp đồng từ chối X",
  tránh mẫu "X xảy ra khi..."; mỗi câu nêu chủ thể thật (chủ dự án, hai chương trình, backend, hợp đồng).
- Không dùng dấu chấm phẩy và số La Mã (i), (ii) trong phần người đọc thấy, kể cả bảng và hình (27/12/2026). Liệt kê bằng
  "thứ nhất là..., thứ hai là..., cuối cùng là..." trong một câu, hoặc "Một, ... Hai, ..." khi mỗi ý là một câu. Đoạn mã trong phụ lục giữ nguyên.
- Tài liệu tham khảo: ghi đủ tên tác giả (kể cả khi lặp lại) và địa chỉ truy cập.
- Viết tệp LaTeX bằng công cụ Write/Edit, không dùng heredoc của bash (heredoc làm mất dấu `\`).

## 3. Cấu trúc báo cáo hiện tại (từ 17/11/2026)

| Chương | Tệp | Hình vẽ | Trạng thái |
|---|---|---|---|
| 1. Giới thiệu và khảo sát bài toán | `Chap1.tex` | `figures_chap1.tex` | Đã có đủ nội dung (bản nháp 4/11 và 7/11/2026; 14/12 thêm luồng end-to-end, "Vì sao cần hệ thống mới", "Vì sao thế giới chưa làm"), đang `\input` |
| 2. Phân tích hệ thống (`chap:phantich`) | `Chap2.tex` | `figures_chap2.tex` | Bản nháp 17/11, bổ sung 25/11 và 15/12/2026 (sơ đồ phân cấp chức năng, luồng dữ liệu, thực thể liên kết, dữ liệu quan hệ), đang `\input` |
| 3. Thiết kế hệ thống (`chap:thietke`) | `Chap3.tex` | `figures_chap3.tex` | Bản nháp 17/11, bổ sung 25/11/2026, đang `\input` |
| 4. Công nghệ, xây dựng và kiểm thử (`chap:congnghe`, `chap:xaydung`) | `Chap4.tex` | `figures_chap4.tex`, `figures_chap5.tex` | Bản nháp 30/11/2026, đang `\input`; có 7 ảnh chụp giao diện (mạng cục bộ) |
| 5. Giải pháp và đóng góp (`chap:giaiphap`) | `Chap5.tex` | cuối `figures_chap5.tex` | Bản nháp 30/11/2026; ẩn 15/12, bật lại 21/12 |
| 6. Kết luận và hướng phát triển (`chap:ketluan`) | `Chap6.tex` | bảng viết trực tiếp trong chương | Bản nháp 30/11/2026; ẩn 15/12, bật lại 21/12 |
| Lời cảm ơn, tóm tắt | `main.tex` | — | Đã bỏ 15/12/2026 theo yêu cầu (`[VIẾT SAU]`, sinh viên tự viết; bản nháp cũ ở `backup/2026-12-15_truoc-rut-gon/main.tex`) |
| Phụ lục A, B | `PhuLuc.tex` | — | Bản nháp 30/11/2026 (đặc tả UC03, UC04, UC05, UC08, UC10; mã nguồn, cách chạy) |

Mỗi tệp `figures_chapN.tex` chỉ được `\input` đúng một lần (trong chương tương ứng) để không định nghĩa
trùng macro. Nội dung từng chương:

- Chương 2 (bổ sung 15/12): sơ đồ phân cấp chức năng `fig:phancap` (6 nhóm, số nhóm = số tiến trình DFD), sơ đồ luồng
  dữ liệu `fig:dfd-ngucanh`, `fig:dfd-muc0` (từ 28/12 là PDF sinh viên tự vẽ, `so_do/dfd_*.pdf`; kho D1–D7, D7 = sổ cái blockchain) cuối mục Tổng quan chức năng;
  mục mới `sec:phantichdulieu` (trước Yêu cầu phi chức năng): `fig:thucthe` (Chen, 12 thực thể) và `fig:dl-quanhe`
  (lược đồ 16 bảng, từ 28/12 là PDF sinh viên tự vẽ `so_do/quan_he.pdf`).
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
  on/off-chain `fig:onoffchain` + `tab:onoffchain`, CSDL dẫn tới `fig:dl-quanhe` ở Chương 2, chi tiết bảng
  `tab:csdl-yeucau` (issuance_requests) và `tab:csdl-units` (units)).
- Mockup dùng dữ liệu mẫu thống nhất (lô #2 VN-SOLAR-0007 đã hủy sê-ri 1–300 cho Công ty B, lô #3
  VN-REDD-0001, yêu cầu #12); vẽ màn hình Quản trị theo thiết kế ISSUER_ROLE.
- Chương 4 (30/11): 4.1 Nền tảng blockchain (`fig:chuoikhoi`, `tab:nentang` Ethereum/Fabric/Chia),
  4.2 Solidity, OpenZeppelin, Hardhat (Slither chưa chạy), 4.3 chuẩn token (`tab:chuantoken`),
  4.4 dApp (`fig:luongdapp`), 4.5 Xây dựng (`tab:congnghe`, `fig:cautrucma`, `tab:thongkema` 45 tệp
  4.609 dòng; mục "Minh họa" có ảnh `fig:ui-verifier`, `fig:ui-admin`, `fig:ui-wallet`, `fig:ui-tracuu`
  (= `fig:ui-lookup` + `fig:ui-certificate`), `fig:ui-project`, `fig:ui-dashboard`, tệp `image/ui_*.png`,
  macro `\HinhUI`, `\HinhUITraCuu` cuối `figures_chap4.tex`), 4.6 Kiểm thử (bảng test, độ phủ, gas trong `figures_chap5.tex`, cột "Use case" thay
  YC-??), 4.7 Triển khai (`fig:trienkhai` theo triển khai thật, `tab:sepolia` địa chỉ + giao dịch + gas).
- Chương 5 (30/11): bốn giải pháp, mỗi mục Vấn đề/Giải pháp/Kết quả: chống tính toán kép
  (`tab:tinhtoankep`, kết quả demo.js), NFT + pool (`fig:tachkhoi`, `tab:sosanhpool`), CAD Trust +
  đồng bộ sự kiện (`tab:anhxacad`), phân quyền (`tab:phanquyen`).
- Chương 6 (30/11): kết quả so với mục tiêu, `tab:sosanh-ketluan` (Verra, UNDP, CAD Trust, Toucan),
  hạn chế, bài học kinh nghiệm (sinh viên nên viết lại theo trải nghiệm thật), hướng phát triển.

## 4. Biên dịch

- MiKTeX, `latexmk -pdf main.tex`. Nên biên dịch trong một bản sao (thư mục tạm) rồi chép `main.pdf`
  về thư mục gốc repo.
- Bản dựng mới nhất 28/12/2026 (lượt 5): 128 trang, 0 lỗi (Chương 1: 1, 2: 22, 3: 45, 4: 64, 5: 88, 6: 99, tài liệu tham khảo 104,
  phụ lục 111, chỉ mục 117).
- Bản dựng 27/12/2026 (sau khi cập nhật theo giao diện mới): 121 trang, 0 lỗi, không còn tham chiếu treo (Chương 1: 1,
  2: 21, 3: 42, 4: 61, 5: 84, 6: 95, tài liệu tham khảo 99, phụ lục 105, chỉ mục 111).
- Bản dựng 15/12/2026 (sau khi thêm 4 sơ đồ Chương 2 và ẩn Chương 5, 6): 111 trang, 0 lỗi, không còn tham
  chiếu treo (Chương 2 từ trang 27, 2.3 Phân tích dữ liệu 44, Chương 3: 48, Chương 4: 67, tài liệu tham khảo 90, phụ lục 95,
  chỉ mục 101). Khi bật lại Chương 5, 6 ước khoảng 125 trang (Chương 2 dài thêm khoảng 4 trang).
- Bản dựng 15/12/2026 trước khi thêm sơ đồ: 121 trang, 0 lỗi (Chương 2 từ trang 27, 3: 44, 4: 63, 5: 86, 6: 96, tài liệu
  tham khảo 100, phụ lục 105, chỉ mục 111). Sinh viên yêu cầu giữ tổng khoảng 120 trang: khi thêm nội dung thì
  cắt chỗ khác tương ứng.
- Bản dựng 14/12/2026: 133 trang (Chương 2 từ trang 31, 3: 49, 4: 71, 5: 95, 6: 106).
- Bản dựng 30/11/2026 (sau khi chèn ảnh chụp): 126 trang, 0 lỗi, không còn tham chiếu/trích dẫn chưa
  định nghĩa. Chương 2 bắt đầu ở trang 25, Chương 3 ở 43, Chương 4 ở 65, Chương 5 ở 89, Chương 6 ở 100,
  tài liệu tham khảo 104, phụ lục 110 (số trang Ả Rập; trang vật lý = số Ả Rập + 11).
- Bản sao biên dịch cần `*.tex *.sty *.bib *.bst`, thư mục `image/` và `so_do/*.pdf`.
- listings với pdfLaTeX không nhận ký tự tiếng Việt: đoạn mã trong phụ lục chép tay, bỏ chú thích tiếng Việt.
- Khi chạy lệnh qua Bash, không để lệnh nào đọc stdin (ví dụ `cat` không đối số), lệnh sẽ treo.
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
- 30/11/2026: thêm `On_tap_phan_bien.md` (câu hỏi ôn phản biện vòng 1–5, đáp án vòng 1–4, bảng theo dõi kết
  quả). Sau mỗi vòng, cập nhật đáp án và bảng theo dõi trong tệp này.
- 30/11/2026: viết nháp các phần còn lại của báo cáo theo yêu cầu "hoàn thành nốt các phần còn lại"
  (sinh viên sẽ đọc và viết lại). Bản trước: `backup/2026-11-30_truoc-chuong-4-6/` (Chap1, Chap3–6,
  main, figures_chap4–5, References.bib, CLAUDE.md).
  - Chương 4, 5, 6, lời cảm ơn + tóm tắt (một trang), phụ lục (`PhuLuc.tex`) như mục 3; bật `\input`
    Chap4–6 và phụ lục.
  - References.bib: thêm `urldate` cho tài liệu web; thêm androulaki2018hyperledger, eip1155, eip4361,
    ethereum2024networks, hardhat2024docs, nextjs2024docs, postgresql2024docs.
  - Đổi tham chiếu chữ thành `\ref` ở Chap1 (chap:congnghe, chap:giaiphap) và Chap3 (chap:giaiphap,
    chap:xaydung). Danh mục ký hiệu thêm ABI, EVM, URI; CBAM, dApp, DeFi, PoS, PoW không dùng nên vẫn tắt.
  - Sửa chồng nhãn ở `fig:trienkhai`, tràn lề ở `tab:sepolia` (tách mã giao dịch hai dòng), `tab:phanquyen`.
  - Số liệu đối chiếu mã: Hardhat mintBatch 260.505–294.705 gas (trung bình 288.127); độ phủ nhánh
    CarbonCreditNFT 94,44%, CarbonPool 75% (nhánh nonReentrant, EmptyBatch không tới được). Sepolia dùng
    biểu phí gas mới (chuyển ETH thường 15.000 gas, tới ví mới 204.600; Geth v1.17.9) — tên bản nâng cấp
    hoặc EIP cụ thể chưa xác minh, để `[VIẾT SAU]` trong Chương 4.
  - Phát hiện khi viết phụ lục: giao diện /wallet chưa có biểu mẫu chuyển nguyên lô NFT tới ví khác
    (hợp đồng hỗ trợ); đặc tả UC08 ghi rõ điều này.
- 30/11/2026: chụp ảnh giao diện cho Chương 4 (sinh viên yêu cầu "chụp ảnh ngay"). Docker không chạy nên
  chụp trên mạng Hardhat cục bộ: `.claude/launch.json` (hardhat-node; backend DATABASE_URL=memory,
  RPC_URL cục bộ, INDEXER_INTERVAL_MS=1000; frontend NEXT_PUBLIC_EXPLORER rỗng), deploy cục bộ, script
  nạp dữ liệu mẫu (lặp lại luồng Sepolia: VN-SOLAR-0007 lô #1 1000 tCO2e, Công ty B mua 500 PCC, hủy
  sê-ri 1–300, chứng nhận #0; thêm VN-REDD-0001 lô #2, yêu cầu #3 đã duyệt chờ phát hành, #4 chờ VVB,
  khai báo phát thải 2025/2026). Chụp bằng Edge headless qua CDP (rộng 1150 px, tỉ lệ 1,5), đăng nhập
  bằng personal_sign của tài khoản Hardhat (#0 quản lý, #1 VVB, #3 Công ty B) rồi đặt JWT `carbon.jwt`
  vào localStorage. Script nạp dữ liệu và chụp ảnh nằm trong scratchpad của phiên (không lưu vào repo).
  Sau khi chụp đã trả `backend/src/contracts.json`, `frontend/lib/contracts.json` về bản Sepolia.
  Chương 4 ghi rõ ảnh chụp trên mạng cục bộ, mã giao dịch hiện dạng văn bản (không có Etherscan).
- 1/12/2026: chấm vòng 5 ôn phản biện (câu 14–17, câu 9); thêm đáp án vòng 5 và câu hỏi vòng 6 (câu 18–21, nói lại
  câu 16 và 9) vào `On_tap_phan_bien.md`.
- 1/12/2026: slide báo cáo tiến độ đến Chương 3 (sinh viên chưa bảo vệ): artifact mới
  https://claude.ai/artifact/HdYCh4o4nD1b5SWy5QxsdT, 14 trang (bìa, đặt vấn đề, vì sao cần hệ thống, khái niệm,
  thuật ngữ, khảo sát, tác nhân + 12 use case, quy trình 6 bước, kiến trúc, NFT + pool, chống tính toán kép,
  dữ liệu/API, giao diện có 3 ảnh chụp, tiến độ + kế hoạch dự kiến). Đặt vấn đề đứng trước "Vì sao cần hệ thống"
  theo yêu cầu. Lý do tạo mới: slide bảo vệ cũ C87FL… không đọc được từ tài khoản claude.ai hiện tại; nội dung
  cũ lấy từ bản sao cục bộ của phiên 29/11. Giải thích từng slide: `Giai_thich_slide_tien_do.md` (tệp trong repo).
  `LINKS.md` sắp xếp lại: mục "Mở nhanh" ở đầu (slide, giải thích, PDF, ôn phản biện, Sepolia); bỏ các dòng
  Chap*.tex, References.bib, mục tài liệu tham chiếu; ghi cách mở PDF (VS Code không hiển thị PDF).
- 1/12/2026: thêm slide 13 "Các bảng chính trong cơ sở dữ liệu" (9 bảng chính chia nhóm API ghi / indexer ghi,
  6 bảng phụ) vào slide tiến độ, deck thành 15 trang; cập nhật `Giai_thich_slide_tien_do.md` và `LINKS.md`.
- 1/12/2026: thêm slide cuối "Thank you for listening!" (nền tối như bìa, không số trang), deck thành 16 trang.
  Slide 15 (tiendo) đã được sửa trực tiếp trên trang artifact (dải "Xin ý kiến thầy"); giữ nguyên bản đó.
  Sau đó theo yêu cầu: bỏ dải "Xin ý kiến thầy" và dòng cảm ơn ở slide 15, thay bằng dải "Hạn nộp 18/1/2027,
  còn khoảng 7 tuần, ưu tiên Chương 4".
- 14/12/2026: commit toàn bộ thay đổi 29/11–1/12 trên nhánh `bao-cao-chuong-2-3-2026-11-25` (commit 4701ed2,
  không gồm `.claude/launch.json`; các tệp khóa đều bị gitignore) và hợp nhất fast-forward vào `main` (chưa push).
  Kiểm tra tiến độ: cả 6 chương, phụ lục đã `\input`, PDF 126 trang (bản dựng 30/11); mọi chương vẫn `[BẢN NHÁP]`,
  còn `[VIẾT SAU]` ở Chương 1 (phỏng vấn, số liệu Verra, ảnh CAD Trust Việt Nam), Chương 4 (Slither, quy đổi USD,
  tên EIP Sepolia), phụ lục B (kho GitHub công khai), main.tex (scan nhận xét GVHD, phiếu tiến độ).
- 14/12/2026: Chương 1, mục Khảo sát hiện trạng (yêu cầu của sinh viên: thêm luồng end-to-end của các hệ thống
  hiện tại, rút ra điểm mạnh/hạn chế, trả lời "vì sao cần hệ thống, giúp gì, vì sao thế giới chưa làm").
  Bản trước: `backup/2026-12-14_truoc-luong-e2e/` (Chap1, figures_chap1, References.bib, CLAUDE.md).
  - Mục con mới "Luồng end-to-end của các hệ thống hiện tại" (`subsec:ks-luong`) đặt trước "Đánh giá hiện trạng":
    hình `fig:ks-luong` (macro `\HinhLuongEndToEnd`, ba làn trong nước / Verra / Toucan, mỗi làn 6 bước, màu theo
    mức bên ngoài kiểm tra được, viền đỏ = một tín chỉ ghi ở hai nơi); văn bản đánh số bước khớp với hình; đoạn
    UNDP, CAD Trust. Đoạn đầu "Đánh giá hiện trạng" viết lại để chỉ điểm mạnh/hạn chế theo vị trí trong luồng.
  - Sau danh sách VĐ-1..VĐ-5: "Vì sao cần một hệ thống mới" (`subsec:ks-visao`, `tab:ks-sosanhluong` so sánh luồng
    4 hệ thống, `tab:ks-loiich` lợi ích theo bên liên quan) và "Vì sao các hệ thống trên thế giới chưa làm theo
    hướng này" (`subsec:ks-chualam`: thẩm quyền dữ liệu gốc, quyền riêng tư, khung pháp lý). Thêm một câu ở
    kết chương.
  - References.bib thêm badgley2022zombies (CarbonPlan), verra2022tokenconsultation, vietnam2025nghiquyet05.
  - `[VIẾT SAU]` mới: nguồn cho "thanh toán ngoài Verra Registry"; chính sách cuối của Verra sau tham vấn 2022;
    thêm hạn chế quyền riêng tư địa chỉ ví và mất khóa riêng vào mục Hạn chế Chương 6.
  - Bản dựng: 133 trang, 0 lỗi. Chương 2 bắt đầu trang 31, Chương 3: 49, Chương 4: 71, Chương 5: 95, Chương 6: 106.
- 15/12/2026: thiết kế lại giao diện frontend (yêu cầu: dễ nhìn, dễ thao tác, thấy đủ thông tin quan trọng) và
  viết hướng dẫn chụp lại ảnh. Chưa commit. Không sửa tệp .tex nào; ảnh trong `image/` vẫn là bản 30/11.
  - Viết lại `globals.css` và `components/ui.js` (PageHeader, Section, Stat có viền màu theo trạng thái, Badge in
    nhãn tiếng Việt kèm mã gốc trong CSDL, RequestSteps Gửi → VVB duyệt → Phát hành, Meter, Addr có nút sao chép,
    Hash, Notice, Tabs, ActionButton hiện mã giao dịch); Nav đánh dấu trang đang mở, chip mạng, user chip
    (vai trò / tổ chức · địa chỉ), Footer có địa chỉ hai hợp đồng; RoleGuide thêm `FlowSteps` (6 bước).
  - Sửa cả mười trang: trang chủ (ô thống kê, vòng đời 6 bước, lọc dự án, cột tỷ lệ đã hủy), /verifier (thẻ yêu
    cầu đủ thông tin, khung kết luận), /admin (ô trạng thái hợp đồng có nút Tạm dừng/Tiếp tục ở đầu trang, bảng
    tham số mintBatch có tên tham số), /wallet (khung riêng nạp pool/hủy trực tiếp, giải thích khi không đủ PCC
    để đổi lô), /dashboard (cột mức bù trừ), /lookup (dải kết luận ĐÃ HỦY/CÒN HIỆU LỰC, thanh vị trí sê-ri trong
    lô), /projects/[id], /certificates/[id] (bố cục tờ chứng nhận, nút In), /owner (biểu mẫu gom vào thẻ).
    Giữ nguyên mọi nhãn nút và tiêu đề mục mà Chương 3, 4 trích dẫn.
  - `lib/chain.js`: bỏ trình duyệt khối khi chainId 31337.
  - Script mới `contracts/scripts/seed-ui.js` (chỉ chạy `--network localhost`): nạp dữ liệu mẫu đúng như các
    hình Chương 4 (tài khoản Hardhat #0 quản lý, #1 VVB, #2 chủ dự án, #3 Công ty B; yêu cầu #1–#4, lô #1–#2,
    chứng nhận #0, khai báo phát thải 2025/2026).
  - Kiểm tra: `next build` thành công; chụp thử cả 10 trang bằng Edge headless (rộng 1280 px), số liệu đúng;
    chuyển 1 PCC qua giao diện hiện mã giao dịch. Đã trả hai tệp contracts.json về bản Sepolia.
  - Hướng dẫn chụp ảnh cho sinh viên: `Huong_dan_chup_anh_giao_dien.md` (MetaMask, thứ tự chạy, danh sách 7 ảnh
    + 2 ảnh tùy chọn, các đoạn Chap3/Chap4 cần sửa theo giao diện mới).
- 15/12/2026: theo yêu cầu "chụp các ảnh như trong file hướng dẫn và thay thế, làm ngắn báo cáo khoảng 120 trang,
  bỏ lời cảm ơn và tóm tắt để tự viết lại". Bản trước: `backup/2026-12-15_truoc-rut-gon/` (mọi *.tex, References.bib,
  CLAUDE.md, main.pdf, `image/ui_*.png` cũ).
  - Thay 7 ảnh `image/ui_*.png` bằng ảnh chụp giao diện mới (Edge headless, rộng 1280 px, seed-ui.js); macro
    `\HinhUI`/`\HinhUITraCuu` ghi `Updated: 15/12/2026`; sửa câu mô tả Quản trị, Ví (nút đổi lại cả lô bị khóa khi
    thiếu PCC) ở Chap4, câu về nhãn trạng thái tiếng Việt kèm mã gốc ở Chap3.
  - main.tex: bỏ lời cảm ơn và tóm tắt, để lại khung mẫu trong chú thích kèm `[VIẾT SAU]`.
  - Rút gọn 133 -> 121 trang. Chương 1: bỏ hình `fig:verra`, gộp 7 hình quan sát thành 4 (bỏ ảnh dvc hồ sơ, thời hạn,
    danh mục hạn ngạch HNX, trang chủ Verra Registry; nhãn cũ giữ làm nhãn phụ), bỏ bảng `tab:iso14064` và
    `tab:ks-tieukhoan` (thay bằng câu), rút gọn các đoạn luồng end-to-end, "Vì sao cần", "Vì sao chưa làm" và
    khung pháp lý. Chương 2: rút gọn đoạn tác nhân, use case tổng quát, các use case phân rã, quy trình nghiệp vụ.
    Chương 3: rút gọn kiến trúc bốn lớp, thiết kế gói, giao diện, mockup, lớp hợp đồng, trình tự; gộp đoạn xác thực
    vào đoạn trình tự đăng nhập; gộp hai đoạn dẫn bảng issuance_requests/units. Chương 4: rút gọn nền tảng,
    công cụ, lỗ hổng, minh họa, kiểm thử, triển khai; thu nhỏ ảnh (0,68–0,75). Chương 5, 6: rút gọn các đoạn
    vấn đề và hướng khắc phục. Không bỏ use case, đặc tả, bảng kiểm thử hay phụ lục.
- 15/12/2026: theo yêu cầu "thêm sơ đồ phân cấp chức năng, sơ đồ luồng dữ liệu, sơ đồ thực thể liên kết, sơ đồ dữ liệu
  quan hệ cho Chương 2" và "tạm ẩn Chương 5, 6 vì báo cáo tiến độ đợt 2 chỉ cần đến Chương 4". Không có bản sao lưu riêng
  cho lần sửa này (so với HEAD bằng git diff; các phần thêm nằm gọn trong các mục mới).
  - `figures_chap2.tex` thêm `\HinhPhanCap`, `\HinhDFDNguCanh`, `\HinhDFDMucDinh`, `\HinhThucThe`, `\HinhQuanHe` (vẽ theo
    schema.sql, routes, indexer.js). `\HinhERD` bỏ khỏi `figures_chap3.tex`, chuyển thành `\HinhQuanHe`; sửa theo schema
    (documents có khóa chính id, thêm email, block_number, cột phát thải).
  - `Chap2.tex`: mục con "Sơ đồ phân cấp chức năng" sau bảng tác nhân; "Sơ đồ luồng dữ liệu" sau Quy trình nghiệp vụ; mục
    2.3 "Phân tích dữ liệu" (thực thể liên kết, dữ liệu quan hệ); sửa đoạn mở đầu và kết chương. `[BẢN NHÁP]`.
  - `Chap3.tex`: đoạn thiết kế CSDL dẫn tới `fig:dl-quanhe` ở Chương 2, bỏ `\HinhERD`. `Chap4.tex`: câu về màn hình
    Thẩm định trỏ `tab:tacnhan` thay cho `tab:phanquyen` (Chương 5).
  - `main.tex`: `\input{Chap5}`, `\input{Chap6}` để trong chú thích `[TẠM ẨN 15/12/2026]`; hai nhãn tạm `chap:giaiphap`,
    `chap:ketluan` (`\newlabel` ngay trước `\begin{document}`) để các chỗ nhắc Chương 5, 6 ở Chương 1, 3, 4, phụ lục vẫn
    in số 5, 6. Khi bật lại hai chương: bỏ dấu % và xóa hai nhãn tạm.

- 15/12/2026: theo yêu cầu "thu gọn còn khoảng 80 trang cho 4 chương" (làm trực tiếp trên `main`). Bản trước:
  `backup/2026-12-15_truoc-rut-gon-80-trang/` (Chap1–4, figures_chap1–5, main.tex, CLAUDE.md, main.pdf).
  Kết quả: 4 chương từ 89 xuống 80 trang (Chương 1: 1–20, Chương 2: 21–41, Chương 3: 42–60, Chương 4: 61–80), PDF 102 trang,
  0 lỗi, không còn tham chiếu treo. Biên dịch trên Linux (TeX Live 2023, latexmk) trong bản sao ở thư mục tạm.
  - Chương 1 (26 -> 20 trang): bỏ bảng `tab:ks-khathi`, `tab:dieu6`, `tab:ks-loiich`, hình `fig:dieu6`, `fig:ks-hnx`,
    `fig:ks-cadtrust` (nhãn phụ `fig:ks-toucan`); rút gọn khung nghiệp vụ (Điều 6, ISO 14064, VCS), hệ thống trong nước
    (tiểu khoản, công bố thông tin), UNDP, nghiên cứu liên quan, kết quả quan sát, luồng end-to-end, "Vì sao cần",
    "Vì sao chưa làm" (gộp ba yếu tố vào một đoạn). Các chỗ bỏ có chú thích `% [RÚT GỌN 15/12/2026]`.
    Chương 6 (đang ẩn) còn nhắc `tab:ks-khathi`: khi bật lại Chương 6 phải sửa câu đó.
  - Chương 4 (23 -> 20 trang): macro mới `\HinhUIDoi` (hai ảnh cạnh nhau, subfigure) trong `figures_chap4.tex`; ghép
    `fig:ui-verifier` + `fig:ui-admin` (hình chung `fig:ui-thamdinh-quantri`), `fig:ui-wallet` + `fig:ui-project`
    (`fig:ui-vi-duan`), `fig:ui-lookup` + `fig:ui-certificate` (`fig:ui-tracuu`); dashboard thu còn 0,6. Rút gọn các đoạn
    tài khoản/gas, Sepolia, Solidity, OpenZeppelin, Hardhat, ERC-20/721 và đoạn so sánh mã với thiết kế.
  - Chương 2, 3 không đổi.
- 21/12/2026: theo yêu cầu "hoàn tác tất cả các chương đã ẩn" (sinh viên bắt đầu đọc và viết lại bằng lời của mình).
  `main.tex`: bỏ dấu % ở `\input{Chap5}`, `\input{Chap6}`, xóa hai nhãn tạm `chap:giaiphap`, `chap:ketluan`. `Chap6.tex`:
  câu cuối đoạn kiểm thử không còn `\autoref{tab:ks-khathi}` (bảng đã bỏ), thêm `[VIẾT SAU]`. Lời cảm ơn và tóm tắt vẫn
  để sinh viên tự viết (không khôi phục bản nháp). Bản dựng MiKTeX: 116 trang, 0 lỗi, không còn tham chiếu treo
  (Chương 1: 1, 2: 21, 3: 42, 4: 61, 5: 81, 6: 91, tài liệu tham khảo 95, phụ lục 100, chỉ mục 106).

- 26/12/2026: tài liệu [1] (`lseg2024yir`): link vẫn mở được (PDF 5 trang, số liệu 881 tỷ EUR, 12,5 tỷ tấn khớp), nhưng địa
  chỉ bị ngắt hai dòng trong PDF. Thêm trường `.bib` `urldongrieng = {yes}` (`IEEEtran-hust.bst`) và macro
  `\urldongrieng` (`main.tex`) để URL bắt đầu ở đầu dòng riêng. Giữ cỡ chữ 12 pt theo yêu cầu của sinh viên (không thu
  nhỏ còn 9,5 pt), nên URL này vẫn ngắt một lần sau `reports/`; cả hai dòng đều bấm được tới link đầy đủ. Dựng lại:
  102 trang, 0 lỗi, số trang các chương không đổi.
- 26/12/2026: đối chiếu trích dẫn ISO 14064-2, 14064-3 ở Chương 1 với bản xem trước và sửa theo yêu cầu của sinh viên.
  `Chap1.tex`: phần 3 "quy định yêu cầu cho việc thẩm định, xác minh của bên thẩm định độc lập (VVB)" thay cho "đặt tiêu chí
  cho VVB" (yêu cầu đối với tổ chức thẩm định thuộc ISO 14065, năng lực thuộc ISO 14066). `figures_chap1.tex`: bước 3 "Giám
  sát" của `fig:mrv` ghi "theo ISO 14064-2" (mục 6.10). Dựng lại: 116 trang, 0 lỗi, số trang các chương như bản 21/12.
  PDF tài liệu tham khảo lưu ở `D:\52, ĐATN\TLTK`, đánh số `[n]` theo danh mục trong `main.pdf`; còn thiếu [20], [43].
  Mục [2] (`foresttrends2024sovcm`): sửa tác giả, tên báo cáo, đơn vị xuất bản theo hướng dẫn trích dẫn in trong báo cáo.

- 26/12/2026: đối chiếu 15 bảng của `schema.sql` với báo cáo và sửa Chương 2. `fig:dl-quanhe`: bản số units (1) – retirements (0..1)
  trước đây ghi ngược, auth_nonces – app_users thành 0..1 – 0..1 (nonce có thể có trước tài khoản), chú thích thêm "chỉ thể hiện
  các cột chính". `Chap2.tex`: nêu năm bảng không dùng khóa chính id SERIAL. Dựng lại: 116 trang, 0 lỗi, số trang các chương không đổi.
  Còn mở: 13/15 bảng chưa có mô tả từng cột (có thể đưa vào phụ lục); tên cột chưa đối chiếu với từ điển dữ liệu CAD Trust V2.0.

- 26/12/2026: thêm `Prompt_Antigravity_giao_dien.md`: prompt để Antigravity thiết kế lại phần nhìn của `frontend/` (chỉ sửa
  `frontend/app`, `frontend/components`; giữ nhãn, màu, phông đã ghi trong Chương 3, 4). Chưa sửa mã giao diện. Lệch đã phát hiện:
  Chương 3 ghi cột nội dung 1100px, `globals.css` đang để 1180px (prompt yêu cầu sửa mã về 1100px). Sau khi giao diện đổi phải
  chụp lại 7 ảnh `image/ui_*.png` và đọc lại đoạn mô tả ở Chương 4.

- 26/12/2026: thêm `Prompt_Antigravity_trang_chu_chinh_sach.md`: prompt vòng 2 cho Antigravity theo bố cục verra.org (ảnh nền
  chuyển động ở trang chủ, thanh điều hướng hai tầng, phông Be Vietnam Pro, cột 1200px, trang giới thiệu, quy trình, hỏi đáp và
  bốn trang chính sách). Ảnh nền đặt ở `frontend/assets/hero/`. Khi làm xong phải sửa Chương 3 (phông hệ điều hành, cột 1100px,
  "chín màn hình", `tab:manhinh`) và chụp lại ảnh Chương 4. Phát hiện: bản sửa giao diện lúc 22:56 ghi đè mất mã bảo mật ở
  `/admin` (verifyDocument, safeHref, chặn tự hạ vai trò) và `/projects/[id]` (safeHref); mục 0 của prompt yêu cầu khôi phục.

- 26/12/2026: đợt bảo mật (yêu cầu: kịch bản chống injection, DDoS và các tấn công khác, sẵn sàng triển khai thật). Bản trước của
  báo cáo: `backup/2026-12-26_truoc-bao-mat/`. Tài liệu chính: `Kich_ban_bao_mat.md` (26 kịch bản KB-01..KB-26). Chưa commit.
  - Hợp đồng: `AccessControlDefaultAdminRules` (constructor `(adminDelay, admin)`, Sepolia chờ 1 ngày), `PAUSER_ROLE`,
    `dailyMintLimit` (1.000.000 tCO2e/ngày/ví), giới hạn độ dài chuỗi, phát `CreditMinted` trước `_safeMint`; `CarbonPool` chặn
    chuyển PCC khi tạm dừng. Test mới `Security.test.js`, script `transfer-admin.js` (chỉ thử cục bộ).
  - Backend: phiên bằng cookie HttpOnly 2 giờ + kiểm Origin, vai trò đọc từ CSDL mỗi yêu cầu, nonce theo EIP-4361 dùng một lần,
    rate limit, kiểm magic byte tệp, cấm tự duyệt, bộ đồng bộ không kẹt vì sự kiện hỏng, bảng `audit_logs`, `db/hardening.sql`.
    Lược đồ cũ không nâng cấp tại chỗ: phải dùng CSDL mới (Sepolia: `carbon_sepolia_v2`).
  - Frontend: Next.js 16, React 19, CSP nonce (`proxy.js`), `lib/safety.js` (`safeHref`, `verifyDocument`): /admin băm lại báo cáo
    thẩm định trước khi cho ký. JWT không còn ở localStorage nên cách chụp ảnh bằng `carbon.jwt` không dùng được nữa; phải ký đăng
    nhập trong trình duyệt. Mã này từng bị bản sửa giao diện 22:56 ghi đè; đã khôi phục trên bố cục mới ở `/admin` và
    `/projects/[id]` (mục 0 của prompt vòng 2 nay chỉ cần kiểm tra lại).
  - Hạ tầng: `deploy/`, Dockerfile, `.github/workflows/security.yml` (chưa chạy trên GitHub), `dependabot.yml`, `.gitleaksignore`.
  - Kiểm chứng: Hardhat 38/38; backend 45/45 trên pg-mem và trên PostgreSQL 16; độ phủ 100% câu lệnh, 96,88% nhánh; Slither
    không có cảnh báo mức cao; `npm audit --omit=dev` 0; gitleaks không thấy khóa thật; tải thử 28 giây qua Nginx: 177.049/177.349 yêu
    cầu nhận 429, người dùng ở IP khác vẫn truy cập được. Chưa thử với Cloudflare thật, chưa có kiểm toán độc lập.
  - Báo cáo: mục 4.7 "Bảo mật hệ thống" (`sec:baomat`, `tab:baomat`, `[BẢN NHÁP]`), 10 tài liệu tham khảo mới, sửa các chỗ mô tả
    khác mã ở Chương 2–6, phụ lục (16 bảng, 29 endpoint, 61 tệp 9.106 dòng). `tab:sepolia` ghi hợp đồng ngày 26/12/2026.
  - Deploy lại Sepolia (sinh viên đồng ý, 26/12/2026): CarbonCreditNFT 0x28a4834F30D7D8aF69b8D2F9070F5f18164264c8, CarbonPool
    0x33FdB90538A69cf21707a7A04A2B86c9fFdA82D4, khối 12.417.484, `adminDelay` 86400, cả hai đã verify. Luồng mẫu lặp lại lô #1 (1000 tCO2e,
    hủy 1–300, chứng nhận #0) với CSDL `carbon_sepolia_v2`; gas: tạo NFT 21.879.740, tạo pool 8.307.916, mintBatch 1.598.177, nạp pool
    712.987, chuyển PCC 146.513, retire 1.165.571; tổng phí của ví quản lý khoảng 0,0024 SepETH. `backend/.env` đổi sang CSDL mới và thêm
    `INDEXER_CONFIRMATIONS=5`. Hồ sơ bản v1 giữ ở `contracts/deployments/*-v1.json`. Đã cập nhật mục 4.8, `tab:sepolia`, `fig:trienkhai`.
  - `LINKS.md`, `README.md` cập nhật theo đợt này. Slide và ảnh giao diện chưa đổi.

- 26/12/2026: thêm video nền trang chủ `frontend/assets/hero/hero.mp4` (12 giây, 1920×1080, 4,2 MB, Pexels, tác giả Sergey Guk),
  ảnh chờ `hero-1.jpg`, nguồn ghi ở `NGUON_ANH.md` cùng thư mục. Mục 0 của `Prompt_Antigravity_trang_chu_chinh_sach.md` viết lại
  thành quy tắc không làm mất mã bảo mật, kèm lệnh PowerShell kiểm tra 10 dấu hiệu (chạy lúc 23:15: đủ 10 `True`).

- 27/12/2026: Antigravity xong bước 1, 2 của `Prompt_Antigravity_trang_chu_chinh_sach.md` (Be Vietnam Pro, thanh điều hướng hai tầng,
  trang chủ có video, cột 1200px; tệp mới `HeroBackdrop.js`, `siteInfo.js`). Kiểm tra lại: đủ 10 `True`, 15 lượt chụp trang chủ/tra cứu và 14
  lượt chụp bảy trang khác không tràn ngang, không lỗi JavaScript. Lỗi tìm thấy: thanh điều hướng chồng chữ khi đã đăng nhập, menu xổ
  đóng khi bấm sau di chuột, vài lỗi ở 390px. Yêu cầu sửa và làm bước 3 nằm trong `Prompt_Antigravity_buoc_3.md`.
  - Hai tệp `contracts.json` đang trỏ mạng cục bộ (31337) để làm giao diện. Xong thì chạy `node scripts/export-abi.js sepolia` trong
    `contracts/`. `.claude/launch.json` thêm `INDEXER_CONFIRMATIONS=0` cho backend mẫu (`backend/.env` đặt 5 cho Sepolia).

- 27/12/2026: Antigravity xong bước 3 (bảy trang thông tin và chính sách, `policyContent.js`, `not-found.js`, `error.js`, `icon.svg`,
  `metadata` từng trang). Kiểm tra lại: đủ 10 `True`; thanh điều hướng không còn chồng chữ (15 tổ hợp vai trò và độ rộng); tương phản chữ
  trên video thấp nhất 6,8:1; `next build` thành công, chạy được song song với `next dev`. Còn hai lỗi hiển thị (menu "Khu vực làm việc" tràn
  mép phải, `/projects/[id]` ở 390px bị cắt) và một số câu ở trang chính sách chưa khớp backend: xem `Prompt_Antigravity_buoc_4.md`.
  - Phát hiện: `GET /api/dashboard/:address` công khai số liệu phát thải tự khai (đúng bảng API và đặc tả UC10), nhưng `tab:onoffchain` ở
    Chương 3 (`Chap3.tex`, dòng "Khai báo phát thải, hạn ngạch") ghi "Dữ liệu riêng của doanh nghiệp". Báo cáo chưa sửa.

- 27/12/2026: Antigravity xong bước 4, giao diện vòng 2 hoàn tất. Kiểm tra lại 16 trang: 390px không trang nào tràn, nút từ 44px, chế độ tối
  không có chữ dưới 4,5:1, chứng nhận in vừa một trang A4. Thử qua giao diện bằng ví giả lập (EIP-1193 nối node Hardhat, script ngoài
  repo): đăng nhập, chuyển PCC, từ chối ký, hủy qua pool, VVB duyệt kèm tệp, phát hành, tạm dừng, mở lại đều đúng. Chưa thử MetaMask thật.
  - Claude sửa: `frontend/lib/chain.js` giải mã custom error khi gửi giao dịch (trước đó chỉ hiện "unknown custom error"); nhãn "SHA-3"
    thành "keccak256" ở `/verifier`, `/owner`; thêm câu về metadata công khai ở `/policies/privacy`.
  - Đã trả hai tệp `contracts.json` về Sepolia, tắt môi trường mẫu, `next build` đạt.
  - Ảnh mới cho Chương 4 (1280px, tỉ lệ 1,5) để ở `image/ui_moi_2026-12-27/`; `ui_home.png` có khung hình từ video Pexels.
- 27/12/2026: cập nhật báo cáo theo giao diện mới (sinh viên đồng ý). Bản trước: `backup/2026-12-27_truoc-giao-dien-moi/`.
  - Thay bảy ảnh `image/ui_*.png`; chú thích ghi `Updated: 27/12/2026`.
  - Chương 3: cột 1200px, phông Be Vietnam Pro, bố cục 390px (chỉ giả lập, chưa ký trên điện thoại), chín màn hình chức năng và bảy trang
    thông tin (`tab:manhinh` thêm một dòng), menu "Khu vực làm việc"; `tab:onoffchain` ghi khai báo phát thải đọc được công khai;
    `fig:goi-frontend` chuyển VerifierPage sang nhóm off-chain (VVB không ký giao dịch từ 29/11), thêm MintRow.
  - Chương 4: mười ba tệp page.js, `tab:thongkema` 78 tệp 12.475 dòng (frontend 38 tệp, 7.516 dòng), câu về băm lại báo cáo ở /admin, dải sê-ri
    ở /lookup; rút câu cuối kết chương và đặt `\enlargethispage{2\baselineskip}` trước kết chương để không thừa một trang.
  - Ba mockup giữ nguyên bản 25/11 (thanh điều hướng một hàng). Bản dựng: 121 trang, 0 lỗi, không còn tham chiếu treo, số trang các chương như 26/12.

- 27/12/2026: sửa văn phong theo yêu cầu của sinh viên. Bản trước: `backup/2026-12-27_truoc-sua-van-phong/`.
  - "mục 1.1" thành "Mục 1.1" ở mọi chương (cả `\sectionautorefname` trong `hust-datn.sty`); quy tắc ghi ở mục 2.
  - Khoảng 100 chỗ ở Chương 1–6: gộp câu ngắn (chủ yếu Chương 1), đổi câu bị động sang chủ động. Phụ lục và chú thích hình, bảng chưa rà.
  - Chương 1, "Các hệ thống và nghiên cứu tương tự": thêm một đoạn về hai bài báo tiếng Việt, `nguyen2022chuoikhoi` [27] và `phan2024rec` [28].
  - Sepolia: bytecode hai hợp đồng trên chuỗi trùng từng byte với bản biên dịch hiện tại, Etherscan ghi đã verify, nên không deploy lại.
- 27/12/2026 (lượt 2): sinh viên xác nhận đoạn ba dạng tính toán kép ở Mục 1.1 là ví dụ câu bị động cần sửa, không phải văn mẫu. Đã viết lại
  đoạn đó và khoảng 160 chỗ khác ở Chương 1–6, phụ lục; bảng ca kiểm thử giữ "bị từ chối" cho ngắn.
  - `D:\52, ĐATN\TLTK`: đánh số lại theo `main.pdf` (31→33, 35→37, 41→44, 42→45, 45→48, 46→49, 47→50, 53→56, 59→61), thêm [27] và [28]
    ([28] là bản in trang web vì tạp chí chỉ đăng HTML).
  - Bản dựng: 122 trang, 0 lỗi, không còn tham chiếu treo (Chương 1: 1, 2: 22, 3: 43, 4: 62, 5: 85, 6: 96, tài liệu tham khảo 100, phụ lục 106, chỉ mục 112).
  - Việc tiếp theo: sinh viên tự commit và push, sau đó deploy hệ thống lên máy chủ thật và gắn tên miền (`deploy/README.md`).

- 27/12/2026 (lượt 3): bỏ dấu chấm phẩy và số La Mã ở Chương 1–6, phụ lục, bảng và hình theo hai đoạn sinh viên tự sửa ở Chương 1.
  Bản trước: `backup/2026-12-27_truoc-bo-cham-phay/`. Chú thích hình ghi `ngày, Updated: ngày`. Bản dựng: 123 trang, 0 lỗi.
  - Thêm `Huong_dan_ve_so_do.md` và `so_do/mau_so_do.drawio` (ký hiệu và 16 bảng sinh từ schema.sql, chưa mở thử trong draw.io). Sinh viên tự vẽ
    sơ đồ mức ngữ cảnh, mức 0, mức 1 (tiến trình 2, 3), thực thể liên kết, dữ liệu quan hệ theo mẫu đồ án Phạm Thị Thùy Giang (ERP, 06/2025), lưu
    vào `so_do/`, Claude đối chiếu rồi chèn vào Chương 2.
  - Lỗi của hình hiện tại, chờ hình mới: `fig:thucthe` ghi ngược bản số Yêu cầu cấp – Hồ sơ, `fig:dfd-mucdinh` thiếu luồng 2–D1, 2–D2, 6–D1.

- 28/12/2026: thay hai sơ đồ luồng dữ liệu ở Chương 2 bằng hình sinh viên tự vẽ trong draw.io (`so_do/mau_so_do.drawio`, trang "Muc-0" và
  "Ngu-canh"). Bản trước: `backup/2026-12-28_truoc-so-do-dfd/`. "Mức đỉnh" đổi thành "mức 0", nhãn `fig:dfd-muc0`, macro `\HinhDFDMucKhong`,
  bỏ mã TikZ cũ và ghi chú `\hinhtao` ở hai hình này, viết lại phần lời (15 cặp luồng, hai chiều đọc và ghi kho).
  - Đối chiếu: đủ 15 cặp luồng ở cả hai mức, luồng với kho khớp `Huong_dan_ve_so_do.md`. Nhãn từ tiến trình 2 về VVB ở mức 0 ghi nhầm "Kết quả
    đăng ký dự án": đã sửa trên `so_do/dfd_muc_0.pdf` thành "Yêu cầu chờ duyệt, báo cáo giám sát", tệp .drawio chưa sửa (sinh viên tự sửa).
  - `so_do/dfd_*.pdf` là bản cắt lề từ PDF khổ A4 mà draw.io xuất ra. Thêm `so_do/ky_hieu_v2.drawio` (ký hiệu kéo được nguyên khối).
  - Bản dựng: 125 trang, 0 lỗi, không còn tham chiếu treo (Chương 1: 1, 2: 22, 3: 45, 4: 64, 5: 88, 6: 99, tài liệu tham khảo 103, phụ lục 109).
- 28/12/2026: sinh từ `schema.sql` các tệp để vẽ sơ đồ dữ liệu quan hệ: `so_do/quan_he_dbdiagram.txt` (bản gọn), `quan_he_dbdiagram_day_du.txt`
  (130 cột), `quan_he_mysql.sql` (MySQL 8). Chưa chạy thử trên dbdiagram.io và MySQL (máy không có máy chủ MySQL đang chạy).

- 28/12/2026 (lượt 2): thêm hai sơ đồ mức 1 (`fig:dfd-muc1-cap`, `fig:dfd-muc1-giaodich`) và thay `fig:thucthe` bằng hình sinh viên tự vẽ
  (`so_do/dfd_muc_1_cap.pdf`, `dfd_muc_1_giao_dich.pdf`, `thuc_the.pdf`). Bản trước: `backup/2026-12-28_truoc-so-do-muc-1/`.
  - Phần lời: thêm hai đoạn về mức 1, thực thể liên kết ghi mười ba liên kết, bỏ câu về thuộc tính khóa vì hình mới chỉ ghi tên.
  - Lỗi đã sửa trên PDF trong `so_do/` nhưng tệp .drawio chưa sửa: tiến trình 2 đảo hai nhãn của VVB, thiếu luồng "Dự án, vintage" 2.3 sang 2.4.
    Tiến trình 3 ghi "Giao dịch nạp pool" ở hai luồng của 3.3 (đúng là "Giao dịch chuyển PCC"), thiếu mũi tên D4 sang 3.2, 3.4. Thực thể liên kết
    ghi "Đặt lại" (đúng là "Đặt tại"), thiếu số 1 ở Tài khoản với Khai báo.
  - Bản dựng: 125 trang, 0 lỗi, không còn tham chiếu treo, số trang các chương như lượt trước. Còn chờ hình dữ liệu quan hệ (`fig:dl-quanhe`).

- 28/12/2026 (lượt 3): thay `fig:dl-quanhe` bằng hình sinh viên vẽ trên dbdiagram.io (trang 2 của `so_do/So do du lieu quan he.pdf`, cắt lề thành
  `so_do/quan_he.pdf`; đủ 16 bảng, 10 khóa ngoại, 3 liên kết theo giá trị) và rà mâu thuẫn toàn báo cáo. Bản trước: `backup/2026-12-28_truoc-ra-soat/`.
  - Sửa theo mã: gas mintBatch ở Chương 5 (268.766–320.090, đã đo lô 1.000 và 5.000 tốn như nhau), hàm mintBatch ở phụ lục B, PAUSER_ROLE ở
    `tab:tacnhan`, hạn mức ngày ở UC02 và `fig:tuantu-mint`, ba tệp thiếu ở `fig:goi-backend`.
  - Sửa giữa các chương: hệ thống không lưu giá giao dịch, tệp hồ sơ tải công khai theo mã băm, chứng nhận hủy ghi tên người thụ hưởng on-chain,
    Chương 4 có bốn mục cuối, hàm tốn gas nhất, `fig:uc-giaodich` khớp UC07 và UC08, "biểu đồ trình tự", tên hệ thống của UNDP.
  - Danh mục ký hiệu, thuật ngữ: ẩn A6.4ER, CDM, ERD, Reversal vì báo cáo không dùng. Kiểm thử không chạy lại trong lượt này.

- 28/12/2026 (lượt 4): Chương 6 thêm hai đoạn hạn chế `[BẢN NHÁP]` về quyền riêng tư của địa chỉ ví và mất khóa riêng, một câu về ví đa chữ ký ở
  Hướng phát triển. Bỏ dòng `[VIẾT SAU]` tương ứng ở Chương 1. Bản trước: `backup/2026-12-28_truoc-han-che-ch6/`.

- 28/12/2026 (lượt 5): `main.tex` mở lại khung lời cảm ơn và tóm tắt (bỏ dấu %), sinh viên đang tự viết vào hai chỗ trong ngoặc vuông.

- 28/12/2026 (lượt 6): **hệ thống đã lên mạng tại <https://carbonchainvn.me>** (hợp đồng Sepolia).
  - Máy chủ: AWS EC2 `t3.small`, Ubuntu 24.04, vùng Mumbai (gói miễn phí không cho dùng Singapore). IP không ghi ở đây vì kho công khai (xem trang EC2), đăng nhập
    `ssh -i ~/.ssh/carbon_server ubuntu@<IP>` (cổng 22 chỉ mở cho IP lúc tạo máy). Mã ở `~/carbon`, bí mật ở `~/carbon/deploy/.env`.
  - Tên miền từ GitHub Student Pack (Namecheap), DNS và HTTPS qua Cloudflare, chứng chỉ Origin CA hết hạn 24/12/2041.
  - RPC đổi sang `https://rpc.sepolia.ethpandaops.io` vì publicnode không còn trả sự kiện ngày 26/12 ("pruned history unavailable").
    `backend/.env` ở máy cục bộ vẫn ghi publicnode: dựng lại CSDL từ đầu thì phải đổi.
  - Dữ liệu mẫu (4 tài khoản, dự án VN-SOLAR-0007, yêu cầu #1, 2 tệp) chép từ `carbon_sepolia_v2`, phần on-chain do bộ đồng bộ đọc lại.
    Phải nạp dữ liệu off-chain trước khi đồng bộ, nếu không lô #1 bị ghi thành sự kiện lỗi.
  - Thêm `deploy/cloudflare-firewall.sh` và dịch vụ systemd `cloudflare-firewall` trên máy chủ: chỉ Cloudflare vào được cổng 80, 443.
    Trên máy chủ, tệp này được chép tay: xóa nó và `git checkout nginx/cloudflare.conf` trước khi `git pull`, rồi chạy lại hai script.
  - Đã kiểm tra: mọi trang trả 200, tra cứu sê-ri 150 và chứng nhận #0 đúng, Origin lạ nhận 403, khởi động lại máy thì tự chạy lại.
    MetaMask thật trên tên miền: đăng nhập ADMIN, tạm dừng (`0xfc73eca7…`) và mở lại hợp đồng (`0x00c2770f…`) đều thành công, đã ghi vào Mục 4.8.
    Chưa thử phát hành, chuyển, hủy qua giao diện trên tên miền. Chưa có sao lưu định kỳ.

- 28/12/2026 (lượt 7): viết nháp phần cập nhật Mục 4.8 "Triển khai" theo máy chủ thật (`[BẢN NHÁP]`). Bản trước: `backup/2026-12-28_truoc-muc-trien-khai/`.
  - Chương 4: ba đoạn mới (máy chủ, Cloudflare và tường lửa, nút RPC), một đoạn ba giới hạn, vẽ lại `fig:trienkhai`, sửa câu về Cloudflare ở Mục 4.7.
  - Sửa theo: Chương 5 (điều kiện dựng lại CSDL từ blockchain), Chương 6 (địa chỉ web, hạn chế một máy chủ), phụ lục B, `Kich_ban_bao_mat.md`.
  - `tokenURI` của lô #1 trên chuỗi là `http://localhost:4000/api/metadata/requests/1`, không sửa được; lô mới dùng tên miền.
  - Bản dựng: 129 trang, 0 lỗi (Chương 1: 1, 2: 22, 3: 45, 4: 64, 5: 89, 6: 100, phụ lục 112). Tóm tắt trong main.tex do sinh viên viết, chưa nhắc tới địa chỉ web.

## 6. Việc còn mở

### Trong báo cáo (`[VIẾT SAU]`)
- Sinh viên đọc và viết lại các phần `[BẢN NHÁP]` của Chương 2–6, phụ lục (đặc biệt các đoạn đã rút gọn 15/12).
- Sinh viên tự viết lời cảm ơn và tóm tắt nội dung đồ án (khung mẫu trong chú thích của main.tex).
- Chương 4 mục "Minh họa": (tùy chọn) thay ảnh chụp cục bộ bằng ảnh trên Sepolia kèm hộp thoại MetaMask
  và trang giao dịch Etherscan (cần Docker cho CSDL carbon_sepolia).
- Chương 4: ghi tên bản nâng cấp/EIP làm Sepolia đổi biểu phí gas (đang `[VIẾT SAU]`); có thể chạy Slither.
- Phụ lục B: kiểm tra kho GitHub để công khai trước khi nộp.
- Chèn bản scan nhận xét GVHD và phiếu báo cáo tiến độ; phỏng vấn chuyên gia cho phần khảo sát (sinh viên tự làm).
- Chương 1 (14/12): tìm nguồn cho bước thanh toán ngoài Verra Registry và chính sách token hóa cuối cùng của Verra.
  (Xong 28/12) Chương 6 thêm hạn chế quyền riêng tư địa chỉ ví và mất khóa riêng của người dùng.
- Mã (tùy chọn): biểu mẫu chuyển nguyên lô NFT ở /wallet; hàm cứu NFT gửi vào pool bằng transferFrom.
- (Xong 21/12) Đã bật lại Chương 5, 6; tổng 116 trang nên chưa cần cắt thêm.
- Sinh viên đọc lại các đoạn và bốn sơ đồ mới của Chương 2 (15/12).
- (15/12) Đã commit 05e92e2 trên nhánh `bao-cao-tien-do-dot-2-2026-12-15` và push lên origin (không gồm `.claude/`).
  Sau đó hợp nhất (fast-forward) vào `main` và push `main` lên origin; nhánh cũ `bao-cao-chuong-2-3-2026-11-25` đã nằm
  trong `main` từ trước. `origin/main` nay khớp `main` cục bộ.

- (Xong 26/12) Deploy lại hợp đồng phiên bản mới lên Sepolia.
- (26/12) Các cột `TIMESTAMP` (không múi giờ) dùng `DEFAULT NOW()` hiển thị lệch 7 giờ khi backend chạy trên máy giờ Việt Nam còn
  PostgreSQL chạy giờ UTC (Docker); hạn mức tải tệp 24 giờ vì vậy chỉ tính 17 giờ gần nhất. Cách sửa: đổi sang `TIMESTAMPTZ`.
  `audit_logs` và `auth_nonces` đã dùng `TIMESTAMPTZ` nên không bị.
- (26/12) Sinh viên đọc và viết lại mục 4.7; slide bảo vệ còn ghi 26 + 18 ca kiểm thử và 28 endpoint.
- (26/12) Hai tệp `contracts.json` (backend, frontend) đang trỏ hợp đồng Sepolia mới. Làm giao diện trên mạng cục bộ thì chạy
  `npm run export` trong `contracts/`; xong thì `node scripts/export-abi.js sepolia`.

### Lệch giữa thiết kế và mã nguồn (`[CẦN SỬA MÃ]`)
- Không còn (đã sửa 29/11/2026). Tài liệu giải thích slide (artifact FcVevjJyqZ9bk8AEq38mxK) đã cập
  nhật theo deck 17 trang ngày 30/11/2026.

### Kế hoạch tiếp theo (đề xuất)
1. Sinh viên duyệt và viết lại Chương 2–6 (nội dung và hình).
2. (Xong 29/11) Sửa mã theo ISSUER_ROLE và chạy lại toàn bộ kiểm thử.
3. (Xong 30/11) Deploy và luồng mẫu trên Sepolia; địa chỉ, mã giao dịch đã vào Chương 4 (`tab:sepolia`).
   Còn lại: slide 15. (Xong 30/11) Ảnh chụp giao diện cho Chương 4 (mạng cục bộ).
4. (Xong 30/11) Viết nháp Chương 4, 5, 6, lời cảm ơn, tóm tắt, phụ lục.
