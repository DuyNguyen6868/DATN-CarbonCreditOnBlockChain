# Kịch bản bảo mật của hệ thống quản lý tín chỉ các-bon

Cập nhật: 26/12/2026. Mỗi kịch bản ghi cách tấn công, cách hệ thống chặn, ca kiểm thử chứng minh và phần rủi ro còn lại.

## 1. Cần bảo vệ gì, trước ai

| Tài sản | Mất thì sao |
|---|---|
| Quyền phát hành và quyền quản trị hợp đồng | Tín chỉ khống xuất hiện trên chuỗi và không xóa được |
| Token PCC, NFT lô tín chỉ trong ví người dùng | Mất tài sản, không đảo được giao dịch |
| Hồ sơ dự án, báo cáo thẩm định, kết quả duyệt | Tín chỉ được cấp dựa trên hồ sơ giả |
| Phiên đăng nhập | Kẻ tấn công duyệt, từ chối hoặc sửa dữ liệu dưới tên người khác |
| CSDL và bộ đồng bộ sự kiện | Trang tra cứu hiển thị sai so với blockchain |
| Tính sẵn sàng của website | Không nộp, duyệt hay tra cứu được trong thời gian bị nghẽn |

Kẻ tấn công được xét gồm người lạ trên Internet, người dùng đã đăng ký có ý xấu, nhân viên lạm quyền (VVB, quản trị viên) và
kẻ đã lấy được một khóa riêng hoặc chèn được mã vào một thư viện.

Nguyên tắc chung: blockchain quyết định ai sở hữu và ai đã hủy tín chỉ. Backend không giữ khóa riêng nào, nên chiếm được backend
thì phá được phần hiển thị và hồ sơ nhưng không tự phát hành hay chuyển được tín chỉ. Đường còn lại là lừa người ký, xử lý ở KB-19.

## 2. Các lớp phòng thủ

| Lớp | Chặn gì | Nằm ở đâu |
|---|---|---|
| Cloudflare | DDoS lưu lượng lớn, bot, mẫu tấn công web phổ biến | [deploy/CLOUDFLARE.md](deploy/CLOUDFLARE.md) (chạy thật tại carbonchainvn.me từ 28/12/2026) |
| Nginx | Gửi dồn dập, giữ kết nối chậm, thân yêu cầu lớn, TLS cũ | [deploy/nginx/](deploy/nginx/templates/default.conf.template) |
| Express | Injection, giả phiên, CSRF, vượt quyền, lạm dụng theo ví | [backend/src/](backend/src/) |
| Trình duyệt | XSS, nhúng trang, ký nhầm nội dung | [frontend/proxy.js](frontend/proxy.js), [frontend/app/admin/page.js](frontend/app/admin/page.js) |
| PostgreSQL | Hạn chế thiệt hại khi backend bị chiếm | [backend/db/hardening.sql](backend/db/hardening.sql) |
| Smart contract | Phát hành khống, tính toán kép, reentrancy, lộ khóa | [contracts/contracts/](contracts/contracts/) |

## 3. Kịch bản

### 3.1. Injection và dữ liệu đầu vào

| Mã | Tấn công và hậu quả | Cách chặn | Kiểm thử | Còn lại |
|---|---|---|---|---|
| KB-01 | **SQL injection**: gửi `' OR 1=1 --` vào mã dự án, bộ lọc hoặc ID để đọc hay xóa dữ liệu | Mọi truy vấn dùng tham số `$1`; đầu vào phải đúng kiểu và độ dài ([validate.js](backend/src/validate.js)); tài khoản `carbon_app` không có quyền xóa bảng | SEC-01, SEC-02 | Mã mới viết sau này phải giữ quy tắc dùng tham số |
| KB-02 | **Stored XSS**: chủ dự án nhập liên kết `javascript:...`, người khác bấm vào thì mã chạy dưới phiên của họ | Backend chỉ nhận `http`, `https`; giao diện lọc lại bằng `safeHref`; CSP dùng nonce nên script chèn vào trang không chạy | SEC-03, kiểm trên trình duyệt | CSP vẫn cho phép style inline |
| KB-03 | **Tệp độc hại**: đổi đuôi HTML hay EXE thành `.pdf`, đặt tên `../../server.js`, gửi tệp Office có macro | Kiểm magic byte; chỉ nhận PDF, PNG, JPG, DOCX, XLSX; tên tệp lưu là mã băm; tải về luôn ở dạng đính kèm | SEC-16, SEC-17 | Chưa quét virus: PDF hợp lệ vẫn có thể chứa mã khai thác trình đọc PDF |
| KB-04 | **Injection qua blockchain**: ai có 1 PCC cũng gọi được `retire` với chuỗi UTF-8 hỏng, ký tự NUL hoặc rất dài. Ở bản cũ, một giao dịch như vậy làm bộ đồng bộ kẹt vĩnh viễn | Hợp đồng giới hạn độ dài chuỗi; bộ đồng bộ làm sạch chuỗi, ghi sự kiện lỗi vào `chain_events.error` rồi đi tiếp | SEC-25, SC-10 | Sự kiện lỗi cần người xem lại qua `failed_events` |

### 3.2. Đăng nhập, phiên và phân quyền

| Mã | Tấn công và hậu quả | Cách chặn | Kiểm thử | Còn lại |
|---|---|---|---|---|
| KB-05 | **Giả token ADMIN**: bản cũ dùng khóa JWT mặc định có sẵn trong repo khi quên cấu hình | Production không khởi động nếu khóa thiếu, ngắn hơn 32 ký tự hoặc là chuỗi mẫu; chỉ nhận HS256 | SEC-04, SEC-05 | Lộ `.env` thì phải đổi khóa ngay |
| KB-06 | **Dùng lại chữ ký** hoặc lừa ký ở trang giả rồi gửi sang trang thật | Thông điệp theo EIP-4361 có tên miền, chainId, hạn 5 phút; nonce dùng một lần, xóa bằng một lệnh nguyên tử | SEC-08, SEC-09 | Trang giả vẫn hiển thị được thông điệp của trang thật; người dùng cần đọc cảnh báo tên miền của ví |
| KB-07 | **Khóa đăng nhập nạn nhân**: liên tục xin nonce bằng địa chỉ của người khác để xóa nonce của họ | Mỗi lần xin là một nonce riêng | SEC-07 | |
| KB-08 | **Đánh cắp phiên** bằng XSS đọc localStorage | Phiên nằm trong cookie HttpOnly, SameSite=Strict, Secure, hạn 2 giờ; đăng xuất làm mọi token cũ mất hiệu lực | SEC-10 | Mã độc trên máy người dùng vẫn lấy được cookie |
| KB-09 | **CSRF**: trang lạ gửi yêu cầu kèm cookie của người đang đăng nhập | SameSite=Strict và kiểm tra `Origin` với mọi yêu cầu ghi | SEC-11 | |
| KB-10 | **Giữ quyền sau khi bị thu hồi**: bản cũ ghi vai trò trong token 8 giờ | Vai trò đọc từ CSDL ở mỗi yêu cầu | SEC-06 | |
| KB-11 | **IDOR**: đổi ID trên đường dẫn để đọc hoặc sửa hồ sơ của người khác | Mỗi route kiểm tra chủ sở hữu; không trả đường dẫn lưu tệp | SEC-19 | |
| KB-12 | **Lạm quyền nội bộ**: VVB tự duyệt hồ sơ mình gửi, hoặc hai VVB duyệt cùng lúc | Cấm tự duyệt; chuyển trạng thái bằng một lệnh UPDATE có điều kiện; `audit_logs` chỉ thêm, không sửa | SEC-20, SEC-21, SEC-23 | Hai người thông đồng thì chỉ phát hiện được khi hậu kiểm |

### 3.3. DoS và DDoS

| Mã | Tấn công và hậu quả | Cách chặn | Kiểm thử | Còn lại |
|---|---|---|---|---|
| KB-13 | **Gửi dồn dập từ ít máy** | Nginx giới hạn theo IP (API 20 yêu cầu/giây, đăng nhập 30/phút, tối đa 40 kết nối); Express giới hạn thêm theo IP và theo ví; giả `X-Forwarded-For` không có tác dụng | SEC-12, SEC-13, tải thử mục 4 | Bộ đếm nằm trong RAM: chạy nhiều máy chủ thì chuyển sang Redis |
| KB-14 | **DDoS từ hàng nghìn máy** làm nghẽn đường truyền | Cloudflare chặn ở biên; máy chủ chỉ nhận kết nối từ Cloudflare | Gọi thẳng IP máy chủ thì hết giờ (28/12/2026), chưa thử tấn công phân tán | Không có Cloudflare hoặc dịch vụ tương đương thì không chặn được |
| KB-15 | **Slowloris**: mở nhiều kết nối rồi gửi nhỏ giọt | Nginx ngắt sau 10 giây | Tải thử mục 4 | |
| KB-16 | **Yêu cầu nhỏ nhưng tốn tài nguyên**: tải tệp 20 MB liên tục, xin danh sách rất dài, JSON khổng lồ | JSON tối đa 100 KB; danh sách tối đa 200 dòng; 30 tệp mỗi ngày mỗi ví, 5 lượt tải cùng lúc; truy vấn có timeout; container có trần RAM | SEC-14, SEC-15, SEC-18 | Tạo nhiều ví thì né được hạn mức theo ví, chỉ còn hạn mức theo IP |

### 3.4. Smart contract và khóa riêng

| Mã | Tấn công và hậu quả | Cách chặn | Kiểm thử | Còn lại |
|---|---|---|---|---|
| KB-17 | **Reentrancy**: ví nhận là hợp đồng, gọi ngược lại khi đang mint hoặc redeem | `ReentrancyGuard` ở pool; `mintBatch` phát sự kiện trước khi gọi ra ngoài | SC-01, SC-02, SC-03, SC-12 | |
| KB-18 | **Lộ khóa phát hành** rồi mint không giới hạn | Mỗi ví phát hành có hạn mức 1.000.000 tCO₂e/ngày; `PAUSER_ROLE` dừng hợp đồng ngay | SC-04, SC-05, SC-08 | Kẻ tấn công vẫn mint tới hạn mức, và vẫn đặt được sê-ri rất lớn làm hỏng dãy sê-ri của một dự án |
| KB-19 | **Ký mù**: màn hình hiển thị một nội dung, ví ký một nội dung khác | Trước khi cho ký, trình duyệt tải lại báo cáo thẩm định, băm và so với mã băm sắp ghi lên chuỗi; lệch thì khóa nút ký | Kiểm trên trình duyệt | Không chặn được khi chính mã giao diện bị thay; người ký cần đối chiếu tham số trên ví cứng |
| KB-20 | **Lộ khóa quản trị** rồi chiếm quyền vĩnh viễn | Chuyển quyền hai bước có thời gian chờ (Sepolia 1 ngày), chủ thật hủy được trong thời gian chờ; có script chuyển quyền sang ví đa chữ ký | SC-06, SC-07 | Trong thời gian chờ, kẻ tấn công vẫn dùng được quyền quản trị; vận hành thật bắt buộc dùng ví đa chữ ký |
| KB-21 | **Rút tài sản khi đang có sự cố** | Tạm dừng chặn mint, chuyển NFT, hủy và cả chuyển PCC | SC-09 | Ví quản trị phải online để mở lại |

### 3.5. Hạ tầng và chuỗi cung ứng

| Mã | Tấn công và hậu quả | Cách chặn | Kiểm thử | Còn lại |
|---|---|---|---|---|
| KB-22 | **Thư viện có lỗ hổng**: trước đợt này `npm audit` báo 7 ở backend và 4 ở frontend | Nâng phiên bản, `npm ci` theo lock file, Dependabot, CI chạy hằng tuần, GitHub Actions ghim theo mã commit | `npm audit --omit=dev`: 0 | Mã độc mới chèn thường chưa có trong CSDL của npm audit |
| KB-23 | **Lộ bí mật qua Git** | `.env` và khóa ví bị Git bỏ qua; gitleaks quét toàn bộ lịch sử | Quét 18 commit: không có khóa thật | |
| KB-24 | **Đi sâu sau khi chiếm một dịch vụ** | CSDL không mở cổng; container không chạy root, chỉ đọc, mạng nội bộ; `carbon_app` có quyền tối thiểu | Thử DROP, sửa `audit_logs`: bị từ chối | |
| KB-25 | **RPC trả sai, mất kết nối, chuỗi tổ chức lại (reorg)** | Chỉ ghi khối đã đủ 5 xác nhận; mất kết nối thì giữ vị trí và đọc lại; `/api/health` báo độ trễ | SEC-26, SEC-27 | Chỉ dùng một nút RPC; reorg sâu hơn 5 khối chưa xử lý được |
| KB-26 | **Giả header Host** để ghi `tokenURI` sai lên chuỗi | Địa chỉ lấy từ `PUBLIC_BASE_URL`; Nginx đóng kết nối có tên miền lạ | SEC-22 | |

## 4. Kết quả kiểm chứng

| Kiểm tra (26/12/2026) | Kết quả |
|---|---|
| Hợp đồng: 26 ca cũ và 12 ca bảo mật SC-01 đến SC-12 | 38/38 đạt; độ phủ 100% câu lệnh, 96,88% nhánh |
| Backend: 18 ca API và 27 ca SEC-01 đến SEC-27, trên pg-mem và trên PostgreSQL 16 | 45/45 đạt ở cả hai |
| Chạy 27 ca SEC trên mã trước khi sửa | 26/27 không đạt |
| Slither (102 bộ phát hiện) | Không có cảnh báo mức cao; 5 cảnh báo giải thích bên dưới |
| `npm audit --omit=dev` | Backend từ 7 xuống 0, frontend từ 4 xuống 0 |
| Tải thử vào Nginx cục bộ: 100 kết nối trong 28 giây | 177.349 yêu cầu, 177.049 bị trả 429; backend dùng khoảng 4% CPU; người dùng khác gửi 58 yêu cầu, thành công cả 58, chậm nhất 161 ms |
| Slowloris: 300 kết nối gửi nhỏ giọt | Tất cả bị ngắt trong 10,3 giây; người dùng khác thành công 29/29 |
| Triển khai bản mới lên Sepolia | Hai hợp đồng đã verify trên Etherscan; hợp đồng từ chối khi mô phỏng ví VVB tự phát hành và phát hành lại bằng báo cáo đã dùng; luồng phát hành, nạp pool, hủy khớp giữa chuỗi và CSDL ([LINKS.md](LINKS.md)) |

Đọc các con số này cho đúng:

- 26/27 ca không đạt trên mã cũ **không** có nghĩa mã cũ có 26 lỗ hổng. SEC-01 không đạt vì máy chủ trả 500 thay vì 400, còn SQL injection
  thì mã cũ đã chặn bằng truy vấn tham số. SEC-05, 08, 11 và 23 không đạt vì tính năng tương ứng chưa tồn tại.
- Tải thử chạy trong một máy, kẻ tấn công chỉ có một IP. Kết quả chứng minh rate limit hoạt động, không chứng minh hệ thống chịu được DDoS thật.
- 5 cảnh báo của Slither: ba cảnh báo `unused-return` ở lệnh thêm, xóa trong `EnumerableSet` (NFT chỉ vào pool một lần nên giá trị trả về
  luôn đúng); hai cảnh báo ở phép so sánh `quantity == 0` trong `getBatch`, vốn chỉ dùng để biết lô có tồn tại hay không.

Chạy lại:

```sh
cd contracts && npx hardhat test && npx hardhat coverage
cd backend   && npm test                                   # thêm TEST_DATABASE_URL=postgres://... để chạy với PostgreSQL thật
cd contracts && slither .                                  # pipx install slither-analyzer
```

## 5. Các hệ thống lớn làm thế nào

| Nguồn | Họ làm gì | Áp dụng ở đây |
|---|---|---|
| [OWASP Top 10:2025](https://top10.owasp.org/2025/0x00_2025-Introduction) | Xếp hạng rủi ro web; Broken Access Control đứng đầu, Injection thứ năm, Software Supply Chain Failures thứ ba | Khung để rà soát mục 3.1, 3.2, 3.5 |
| [OWASP API Security 2023](https://api-security.owasp.org/editions/2023/en/0x11-t10) | API1 là truy cập đối tượng của người khác, API4 là tiêu thụ tài nguyên không giới hạn | KB-11, KB-16 |
| [OWASP Smart Contract Top 10:2026](https://scs.owasp.org/sctop10/) | SC01 là kiểm soát truy cập, SC05 là thiếu kiểm tra đầu vào, SC08 là reentrancy | KB-17 đến KB-21 |
| [Stripe](https://stripe.com/blog/rate-limiters) (2017) | Dùng bốn loại giới hạn, gồm giới hạn tần suất và giới hạn số yêu cầu đồng thời | Rate limit theo tầng và trần số lượt tải cùng lúc |
| [Cloudflare](https://developers.cloudflare.com/ddos-protection/best-practices/proactive-defense/) | Khuyên máy chủ gốc chỉ nhận kết nối từ Cloudflare | `deploy/CLOUDFLARE.md` |
| [Circle, hợp đồng USDC](https://github.com/circlefin/stablecoin-evm/blob/master/doc/tokendesign.md) | Mỗi minter có hạn mức để giới hạn thiệt hại khi bị chiếm; vai trò pauser riêng | `dailyMintLimit`, `PAUSER_ROLE` |
| [OpenZeppelin](https://docs.openzeppelin.com/contracts/5.x/api/access) | Chuyển quyền quản trị hai bước, có thời gian chờ và hủy được | `AccessControlDefaultAdminRules` |
| [Hệ thống đăng ký EU ETS](https://climate.ec.europa.eu/news-other-reads/news/announcement-transitional-measure-eu-ets-registry-system-2011-01-19_en) (19/1/2011) | Ủy ban châu Âu tạm dừng giao dịch ở mọi hệ thống đăng ký phát thải sau nhiều vụ xâm phạm trong hai tháng | Lý do phải có nút tạm dừng chặn được cả PCC |
| Vụ Bybit, 21/2/2025 | Mất khoảng 1,5 tỷ USD ([FBI](https://www.ic3.gov/PSA/2025/psa250226)); mã JavaScript bị chèn vào giao diện Safe{Wallet} đã sửa nội dung giao dịch ([Sygnia](https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/)). Cũng theo Sygnia, vụ Radiant năm 2024 hiển thị giao dịch hợp lệ trong khi giao dịch khác được ký | KB-19 |

## 6. Khi có sự cố

| Dấu hiệu | Trong 15 phút đầu | Sau đó |
|---|---|---|
| Có lô lạ được phát hành | Ví `PAUSER_ROLE` gọi `pause()`; ví quản trị thu hồi `ISSUER_ROLE` của ví đã mint | Đối chiếu sự kiện `CreditMinted` với yêu cầu đã duyệt, công bố danh sách lô bị ảnh hưởng, rồi mới `unpause()` |
| Có lệnh chuyển quyền quản trị lạ (`DefaultAdminTransferScheduled`) | Ví quản trị gọi `cancelDefaultAdminTransfer()` và `pause()` | Coi như khóa đã lộ: chuyển quyền sang ví đa chữ ký mới. Kẻ tấn công cũng hủy được lệnh này, nên cần dùng ví đa chữ ký ngay từ đầu |
| Tài khoản ADMIN hoặc VERIFIER bị chiếm | Đổi vai trò về BUYER ở màn hình Quản trị; hiệu lực ngay | Đọc `audit_logs` của địa chỉ đó và rà lại các yêu cầu đã duyệt |
| Nghi lộ `.env` | Đổi `JWT_SECRET` và mật khẩu CSDL, khởi động lại | Tìm đường lộ, chạy gitleaks |
| Website bị nghẽn | Bật Under Attack mode | Theo `deploy/CLOUDFLARE.md` |
| Dữ liệu tra cứu lệch với chuỗi | Thông báo dùng Etherscan làm nguồn đúng | Khôi phục bản sao lưu CSDL và cho bộ đồng bộ đọc lại |

Lô phát hành trái phép không xóa được khỏi blockchain. Hợp đồng hiện chưa có hàm vô hiệu hóa một lô riêng lẻ, nên cách xử lý là tạm dừng
toàn bộ, công bố, và triển khai hợp đồng mới nếu cần.

## 7. Trước khi vận hành thật

- [ ] Quyền quản trị nằm ở ví đa chữ ký; ví phát hành và ví tạm dừng là ba ví khác nhau, dùng ví cứng
- [ ] Thời gian chờ chuyển quyền quản trị ít nhất 1 ngày; hạn mức phát hành đặt theo sản lượng thật
- [ ] Đơn vị độc lập kiểm toán hợp đồng và kiểm thử xâm nhập website
- [ ] Bí mật sinh ngẫu nhiên trên máy chủ, không dùng lại bí mật của môi trường phát triển
- [ ] Cloudflare đang bật, và gọi thẳng IP máy chủ thì không kết nối được
- [ ] Sao lưu CSDL và hồ sơ hằng ngày sang máy khác, đã khôi phục thử
- [ ] Có cảnh báo tự động khi `/api/health` xấu, có `CreditMinted` lạ hoặc `DefaultAdminTransferScheduled`
- [ ] Tệp tải lên được quét virus (ví dụ ClamAV)
- [ ] CI xanh, `npm audit` và Slither không có mức cao

## 8. Câu trả lời ngắn khi bảo vệ

- **Hệ thống có chống được DDoS không?** Chống được gửi dồn dập từ ít máy, đã đo. DDoS phân tán dựa vào Cloudflare: hệ thống đã chạy sau Cloudflare và máy chủ từ chối kết nối đi vòng, nhưng chưa thử tấn công phân tán.
- **Đã an toàn để chạy thật chưa?** Các lỗ hổng tự tìm thấy đã sửa và có ca kiểm thử. Trước mainnet vẫn cần kiểm toán độc lập và kiểm thử xâm nhập.
- **Hacker chiếm backend thì sao?** Sửa được dữ liệu hiển thị nhưng không phát hành hay chuyển được tín chỉ, vì backend không giữ khóa riêng.
- **Mất khóa quản trị thì sao?** Đây là rủi ro lớn nhất. Thời gian chờ làm chậm việc chiếm quyền, còn ví đa chữ ký mới loại bỏ điểm hỏng duy nhất.
