# Hướng dẫn chụp lại ảnh giao diện cho Chương 4

Cập nhật 15/12/2026, sau khi thiết kế lại giao diện frontend. Ảnh chụp trên mạng Hardhat cục bộ với bộ
dữ liệu mẫu cố định (script `contracts/scripts/seed-ui.js`), nên mỗi lần chạy lại đều ra đúng các con số
mà Chương 4 đang mô tả.

Ngày 15/12/2026 Claude đã chụp lại cả 7 ảnh theo đúng danh sách ở mục 4 (Edge headless, rộng 1280 px) và
thay vào `image/ui_*.png`; các đoạn văn ở Chap3, Chap4 nêu ở mục 5 cũng đã sửa theo ảnh mới. Ảnh cũ (30/11)
nằm ở `backup/2026-12-15_truoc-rut-gon/image/`. Chỉ cần làm theo hướng dẫn này khi muốn tự chụp lại, ví dụ
để có ảnh kèm hộp thoại MetaMask.

---

## 1. Chuẩn bị (làm một lần)

1. Cài tiện ích MetaMask cho Edge hoặc Chrome.
2. Thêm mạng Hardhat vào MetaMask (Settings → Networks → Add network → Add a network manually):
   - Network name: `Hardhat cục bộ`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency symbol: `ETH`

   (Khi bấm "Kết nối MetaMask", trang web cũng tự đề nghị thêm hoặc chuyển sang mạng này.)
3. Nhập bốn tài khoản thử nghiệm của Hardhat (Import account → dán khóa riêng). Khóa riêng của chúng được
   in ra ngay khi chạy `npx hardhat node` ở bước 2.1 (Account #0 đến #3). Đây là khóa công khai dùng để thử
   nghiệm: chỉ dùng trên mạng cục bộ, không bao giờ gửi tiền thật hay ETH Sepolia vào các địa chỉ này.

   | Tài khoản | Địa chỉ | Vai trò trong dữ liệu mẫu | Nên đặt tên trong MetaMask |
   |---|---|---|---|
   | #0 | `0xf39F…2266` | Cơ quan quản lý (ADMIN, ISSUER_ROLE) | `HH0 Quản lý` |
   | #1 | `0x7099…79C8` | VVB (VERIFIER) | `HH1 VVB` |
   | #2 | `0x3C44…93BC` | Chủ dự án (PROJECT_OWNER) | `HH2 Chủ dự án` |
   | #3 | `0x90F7…b906` | Công ty B (BUYER) | `HH3 Công ty B` |

---

## 2. Chạy hệ thống với dữ liệu mẫu

Mở bốn cửa sổ PowerShell, mỗi cửa sổ bắt đầu ở thư mục repo `D:\52, ĐATN\DATN-CarbonCreditOnBlockChain`.
Làm đúng thứ tự. Nếu tắt bất kỳ cửa sổ nào thì tắt cả bốn và làm lại từ đầu (CSDL đang chạy trong bộ nhớ,
chuỗi khối cục bộ cũng mất khi tắt node).

2.1. Cửa sổ 1, chuỗi khối cục bộ (để chạy suốt):

```powershell
cd contracts
npx hardhat node
```

2.2. Cửa sổ 2, triển khai hợp đồng và xuất ABI cho mạng cục bộ:

```powershell
cd contracts
npm run deploy:local
npm run export
```

Lệnh `npm run export` ghi đè `backend/src/contracts.json` và `frontend/lib/contracts.json` bằng địa chỉ
cục bộ. Nhớ khôi phục ở bước 5.

2.3. Cửa sổ 3, backend (để chạy suốt). Các biến môi trường dưới đây ghi đè cấu hình Sepolia trong
`backend/.env` chỉ cho cửa sổ này:

```powershell
cd backend
$env:PORT="4000"
$env:DATABASE_URL="memory"
$env:RPC_URL="http://127.0.0.1:8545"
$env:INDEXER_INTERVAL_MS="1000"
$env:ADMIN_ADDRESSES="0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
npm start
```

2.4. Quay lại cửa sổ 2, nạp dữ liệu mẫu (khoảng một phút):

```powershell
npx hardhat run scripts/seed-ui.js --network localhost
```

Dòng cuối phải là `{ projects: 2, batches: 2, issued_tco2e: 3000, retired_tco2e: 300 }`.

2.5. Cửa sổ 4, frontend (để chạy suốt):

```powershell
cd frontend
npm run dev
```

Mở `http://localhost:3000`.

2.6. Mỗi lần khởi động lại node, vào MetaMask → Settings → Advanced → "Clear activity tab data" (bản mới
gọi là "Clear activity and nonce data") cho từng tài khoản. Nếu không, MetaMask giữ nonce cũ và giao dịch bị
từ chối.

---

## 3. Cài đặt trình duyệt để ảnh đồng đều

- Chế độ sáng: nếu Windows đang để giao diện tối thì trang web cũng tự chuyển tối. Đặt lại một trong hai cách:
  Edge → Settings → Appearance → Overall appearance: Light; hoặc DevTools (F12) → Ctrl+Shift+P → gõ
  `Rendering` → mục "Emulate CSS media feature prefers-color-scheme" chọn `light`.
- Zoom trình duyệt 100% (Ctrl+0).
- Độ rộng 1280 px và chụp cả trang: mở DevTools (F12) → bật thanh thiết bị (Ctrl+Shift+M) → chọn
  `Responsive`, nhập rộng `1280`; ở menu ba chấm của thanh thiết bị bật "Add device pixel ratio" rồi chọn
  `2` cho ảnh nét khi in. Khi trang đã hiện đủ dữ liệu, mở lại menu ba chấm → "Capture full size screenshot".
  Ảnh tải về thư mục Downloads.
- Cách nhanh hơn (không cố định được độ rộng): Edge → Ctrl+Shift+S → "Capture full page" → Save.
- Đổi tài khoản trong MetaMask thì trang tự đăng xuất; bấm "Kết nối MetaMask" và ký thông điệp đăng nhập
  (không tốn phí). Các tài khoản #0–#3 đã có vai trò từ dữ liệu mẫu nên không cần chọn vai trò.
- Chờ khoảng 2 giây sau khi trang mở để các bảng tải xong (không còn chữ "Đang tải dữ liệu…").

---

## 4. Danh sách ảnh cần chụp

Lưu đè vào thư mục `image/` của báo cáo với đúng tên tệp ở cột đầu, khi đó không cần sửa LaTeX.

| Tệp | Tài khoản MetaMask | Địa chỉ | Thao tác | Kiểm tra trên ảnh | Hình trong báo cáo |
|---|---|---|---|---|---|
| `ui_verifier.png` | #1 VVB | `/verifier` | Không | Bốn ô số liệu; yêu cầu #4 có biểu mẫu "Kết luận thẩm định" với nút Phê duyệt, Từ chối; yêu cầu #3 hiện "Đã duyệt, chờ phát hành"; bảng "Đã xử lý" có lô #1, #2 | `fig:ui-verifier` |
| `ui_admin.png` | #0 Quản lý | `/admin` | Không | Ô trạng thái hợp đồng "Đang hoạt động" kèm nút Tạm dừng; yêu cầu #3 với bảng tham số mintBatch (sê-ri 1–800) và nút "Phát hành lô (ký bằng MetaMask)"; bảng tài khoản; bảng trạng thái dự án | `fig:ui-admin` |
| `ui_wallet.png` | #3 Công ty B | `/wallet` | Không | 200 PCC, 0 lô, đã hủy 300; lô #1 trong pool còn 700 (sê-ri 301–1.000); chứng nhận #0 sê-ri 1–300 | `fig:ui-wallet` |
| `ui_lookup.png` | Bất kỳ, hoặc chưa kết nối | `/lookup` | Bấm liên kết ví dụ "VN-SOLAR-0007 · 2025 · sê-ri 150" rồi bấm "Tra cứu" | Dải kết luận "ĐÃ HỦY"; thanh dãy sê-ri của lô #1 có ghim ở vị trí 150; người thụ hưởng Công ty B, liên kết chứng nhận #0 | `fig:ui-lookup` |
| `ui_certificate.png` | Bất kỳ | `/certificates/0` | Không | Tờ chứng nhận số #0, 300 tCO2e, người thụ hưởng Công ty B, đủ các trường, khung hướng dẫn đối chiếu bằng getCertificate | `fig:ui-certificate` |
| `ui_project.png` | Bất kỳ | `/projects/1` | Không | Dự án VN-SOLAR-0007; khối 1–300 "Đã hủy" và khối 301–1.000 "Trong pool"; bảng PDD, đợt thẩm định, đợt cấp | `fig:ui-project` |
| `ui_dashboard.png` | #3 Công ty B | `/dashboard` | Không | Năm 2025 "Chưa đủ" (thiếu 200), năm 2026 "Đã bù đủ"; thanh mức bù trừ | `fig:ui-dashboard` |
| `ui_home.png` (tùy chọn) | Chưa kết nối | `/` | Không | Bốn ô thống kê, sơ đồ vòng đời 6 bước, bảng dự án | chưa có hình |
| `ui_owner.png` (tùy chọn) | #2 Chủ dự án | `/owner` | Không | Bảng dự án, bảng yêu cầu #1–#4 với các bước tiến độ, ba thẻ biểu mẫu | chưa có hình |

Ảnh hộp thoại MetaMask (tùy chọn, chụp sau cùng vì thao tác này thay đổi dữ liệu): đăng nhập #0, vào
`/admin`, bấm "Phát hành lô (ký bằng MetaMask)" ở yêu cầu #3, chụp cửa sổ MetaMask bằng Win+Shift+S rồi
bấm Confirm. Sau khi giao dịch xong, trang hiện dòng "Mã giao dịch 0x…" (mạng cục bộ không có Etherscan).
Muốn chụp lại các ảnh khác sau bước này thì phải chạy lại toàn bộ mục 2.

---

## 5. Sau khi chụp xong

1. Tắt bốn cửa sổ PowerShell (Ctrl+C).
2. Trả cấu hình về Sepolia (bắt buộc, nếu không frontend và backend sẽ trỏ tới địa chỉ cục bộ):

   ```powershell
   cd contracts
   node scripts/export-abi.js sepolia
   ```

   Script này ghi tệp với kiểu xuống dòng LF, nên `git status` có thể vẫn báo hai tệp
   `backend/src/contracts.json`, `frontend/lib/contracts.json` thay đổi dù nội dung đã đúng. Khi đó chạy
   thêm (ở thư mục gốc repo):

   ```powershell
   git checkout -- backend/src/contracts.json frontend/lib/contracts.json
   ```

   rồi kiểm tra lại: hai tệp không còn nằm trong danh sách thay đổi.
3. Biên dịch lại báo cáo (`latexmk -pdf main.tex`) và xem các trang của mục "Minh họa các chức năng chính".
4. Những chỗ trong `Chap4.tex` cần khớp với ảnh mới (Claude đã sửa ngày 15/12/2026; nếu tự chụp lại thì đọc lại):
   - Dòng chú thích `% [BẢN NHÁP] Ảnh chụp ngày 30/11/2026 bằng Edge headless (rộng 1150 px)`: đổi ngày và
     cách chụp.
   - Đoạn mô tả màn hình Quản trị: hai nút tạm dừng, tiếp tục hợp đồng nay nằm trong ô số liệu đầu trang
     (không còn ở cuối trang); bảng tham số mintBatch ghi cả tên tham số.
   - Đoạn mô tả Ví tín chỉ: mỗi lô có hai khung riêng "Nạp vào pool" và "Hủy tín chỉ trực tiếp"; nút
     "Đổi lại cả lô" bị khóa kèm dòng giải thích khi ví không đủ PCC.
   - Đoạn mô tả Tra cứu: kết quả có dải kết luận ĐÃ HỦY / CÒN HIỆU LỰC và thanh minh họa vị trí sê-ri trong lô.
   - Ảnh mới cao hơn ảnh cũ: nếu một hình bị đẩy sang trang sau và để lại khoảng trắng lớn, giảm hệ số độ
     rộng trong `\HinhUI{...}{0.85}` (ví dụ xuống 0.75).
   - `Chap3.tex`, đoạn đặc tả màn hình: nhãn trạng thái nay hiện chữ tiếng Việt kèm mã gốc trong CSDL
     (ví dụ chữ "Đã hủy" kèm mã nhỏ "Retired"), không còn chỉ hiện mã.

---

## 6. Gặp lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `seed-ui.js` báo `fetch failed` | Backend (cửa sổ 3) chưa chạy hoặc chưa in dòng lắng nghe cổng 4000 |
| `seed-ui.js` báo trùng dự án hoặc trùng yêu cầu | Backend còn dữ liệu của lần chạy trước: tắt cả bốn cửa sổ, làm lại mục 2 |
| MetaMask báo `nonce too high` hoặc giao dịch treo | Làm bước 2.6 (xóa dữ liệu hoạt động của tài khoản) |
| Trang hiện "Sepolia" ở chip mạng hoặc không thấy dữ liệu | Chưa chạy `npm run export` ở bước 2.2, hoặc frontend được bật trước khi export: tắt cửa sổ 4 và chạy lại `npm run dev` |
| Trang tối màu | Xem mục 3, đặt chế độ sáng |
| Menu thiếu trang Quản trị/Thẩm định | Đang đăng nhập sai tài khoản; xem tên tài khoản ở góc phải thanh menu |
