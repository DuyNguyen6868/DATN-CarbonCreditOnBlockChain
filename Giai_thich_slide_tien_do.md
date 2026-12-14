# Giải thích slide báo cáo tiến độ (đến Chương 3)

Slide: https://claude.ai/artifact/HdYCh4o4nD1b5SWy5QxsdT · 16 trang · cập nhật 1/12/2026.
Lời nói đầy đủ của từng slide nằm trong phần ghi chú (speaker notes) của slide; tệp này giải thích thêm
những chỗ khó và những câu thầy có thể hỏi. Tổng thời lượng khoảng 11–12 phút.

| # | Slide | Thuộc | Thời lượng |
|---|---|---|---|
| 1 | Bìa | – | 20 giây |
| 2 | Bốn vấn đề của cách quản lý tín chỉ hiện nay | Chương 1 | 45 giây |
| 3 | Vì sao cần xây dựng hệ thống này? | Chương 1 | 40 giây |
| 4 | Tín chỉ các-bon và blockchain là gì? | Chương 1 | 35 giây |
| 5 | Các thuật ngữ dùng trong hệ thống | Chương 1–3 | 50 giây |
| 6 | Khảo sát hiện trạng | Chương 1 | 45 giây |
| 7 | Năm tác nhân, mười hai use case | Chương 2 | 60 giây |
| 8 | Một tín chỉ đi qua sáu bước | Chương 2 | 55 giây |
| 9 | Kiến trúc lai on-chain và off-chain | Chương 3 | 45 giây |
| 10 | NFT theo lô, giao dịch từng phần qua pool | Chương 3 | 55 giây |
| 11 | Ràng buộc nghiệp vụ thành ràng buộc kỹ thuật | Chương 3 | 50 giây |
| 12 | Dữ liệu CAD Trust V2.0, đồng bộ từ blockchain | Chương 3 | 45 giây |
| 13 | Các bảng chính trong cơ sở dữ liệu | Chương 3 | 50 giây |
| 14 | Giao diện đã chạy được theo từng vai trò | Chương 3 | 40 giây |
| 15 | Đã làm đến đâu và kế hoạch đến 18/1/2027 | Tiến độ | 50 giây |
| 16 | Thank you for listening! | – | 10 giây |

Thứ tự mở đầu: Đặt vấn đề (slide 2) đi trước "Vì sao cần hệ thống" (slide 3). Slide 3 vì vậy mở bằng câu
"Từ bốn vấn đề đó…", và cột "Niềm tin" tóm bốn vấn đề về một điểm chung thay vì nhắc lại chúng.

---

## Slide 1 – Bìa

Mục đích: cho thầy biết đây là báo cáo tiến độ, không phải bảo vệ, và phạm vi là đến hết Chương 3.
Nói ngay cấu trúc ba phần (Chương 1, 2, 3) và phần cuối là tiến độ, để thầy biết khi nào sẽ nghe đến
"hệ thống đang ở đâu".

## Slide 2 – Đặt vấn đề

Ý chính: tín chỉ chỉ có giá trị khi mỗi tấn được tính đúng một lần, và có bốn vấn đề làm điều này khó
bảo đảm.

Chỗ dễ nhầm:
- Ba dạng tính toán kép khác nhau ở "cái gì bị tính hai lần": phát hành kép là cấp hai lần cho cùng một
  lượng giảm; sử dụng kép là cùng một số sê-ri bán hoặc dùng hai lần; tuyên bố kép là hai bên (quốc gia
  sở tại và bên mua nước ngoài) cùng ghi nhận một lượng giảm vào thành tích của mình.
- Đồ án không giải quyết tuyên bố kép, vì đó là việc kế toán ở cấp quốc gia (điều chỉnh tương ứng theo
  Điều 6 Thỏa thuận Paris), không phụ thuộc vào phần mềm đăng ký.

Câu thầy có thể hỏi:
- "Ở Việt Nam đã có trường hợp tính toán kép chưa?" → Không khẳng định có vụ cụ thể. Trả lời rằng thị
  trường trong nước mới thí điểm, chưa có tín chỉ nào giao dịch trên sàn HNX (quan sát ngày 04/11/2026),
  nên đồ án nhắm tới việc đưa cơ chế kiểm chứng vào từ đầu; các ví dụ tính toán kép lấy từ tài liệu quốc
  tế (Schneider và cộng sự, 2019).

## Slide 3 – Vì sao cần xây dựng hệ thống

Ý chính: ba lý do (thị trường có giá trị lớn, giá trị dựa trên niềm tin, Việt Nam đang bắt đầu) và ba
bên được lợi (bên mua, cơ quan quản lý, công chúng).

Chỗ dễ nhầm:
- 881 tỷ EUR là thị trường hạn ngạch (bắt buộc, chủ yếu EU ETS), còn 723 triệu USD là thị trường tín chỉ
  tự nguyện; hai con số khác thị trường nên không so sánh trực tiếp.
- "Ba hệ thống cùng ghi một tín chỉ" là Hệ thống đăng ký quốc gia, sàn giao dịch HNX và hệ thống lưu ký
  VSDC; chúng phải đối soát với nhau cuối ngày.

Câu thầy có thể hỏi:
- "Blockchain có thay thế hệ thống đăng ký quốc gia không?" → Không. Hệ thống bổ sung một lớp mà bên thứ
  ba tự kiểm tra được; pháp lý và thẩm quyền cấp vẫn thuộc cơ quan quản lý.

## Slide 4 – Khái niệm nền tảng

Ý chính: tín chỉ = 1 tấn CO₂e có sê-ri; blockchain = sổ cái chung chỉ ghi thêm; smart contract = quy tắc
tự thực thi.

Chỗ khó giải thích:
- "Chỉ ghi thêm" nghĩa là không sửa được dữ liệu cũ một cách âm thầm: mỗi khối chứa mã băm của khối
  trước, sửa một khối cũ làm mã băm của mọi khối sau không còn khớp, và các máy khác sẽ từ chối.
- MRV (Measurement, Reporting, Verification): đo đạc, báo cáo, thẩm định. Hệ thống không làm MRV, chỉ
  nhận kết quả MRV dưới dạng hồ sơ.

## Slide 5 – Thuật ngữ

Đây là slide để thầy (và người nghe không chuyên blockchain) theo kịp các slide sau. Có thể nói nhanh
hoặc bỏ qua nếu thầy đã quen thuật ngữ.

Ba cặp hay bị lẫn:
- NFT và token ERC-20: NFT là duy nhất (mỗi lô một NFT, không chia nhỏ); ERC-20 chia nhỏ được và các
  đơn vị giống hệt nhau (1 PCC nào cũng như 1 PCC khác).
- Pool và sàn giao dịch: pool không khớp lệnh mua bán, không có giá. Pool chỉ giữ NFT và phát số PCC
  tương ứng; mua bán là việc chuyển PCC giữa các ví.
- VVB và cơ quan quản lý: VVB thẩm định và phê duyệt ở backend; chỉ ví của cơ quan quản lý có ISSUER_ROLE
  mới phát hành được tín chỉ trên blockchain.

## Slide 6 – Khảo sát hiện trạng

Ý chính: mỗi hệ thống giải quyết một phần; đồ án kế thừa ba điểm mạnh (NFT + pool của Toucan, tách sê-ri
của UNDP, mô hình dữ liệu CAD Trust) và rút ra 10 nhu cầu chức năng NC-01 đến NC-10.

Câu thầy có thể hỏi:
- "Toucan đã làm rồi, đồ án khác gì?" → Pool BCT của Toucan trộn tín chỉ và khi hủy không ghi được dãy sê-ri
  cụ thể của người hủy; trong thiết kế của đồ án, người hủy từ pool phải chỉ định lô và hợp đồng NFT ghi
  đúng dãy sê-ri bị hủy (slide 10). Ngoài ra vai trò phát hành thuộc cơ quan quản lý, khớp quy trình
  trong nước.
- "Verra cấm token hóa thì sao?" → Verra cấm token hóa tín chỉ đã hủy trên Verra (2022). Đồ án không token
  hóa tín chỉ của Verra mà mô phỏng chính hệ thống đăng ký phát hành tín chỉ dưới dạng token.

## Slide 7 – Tác nhân và use case (Chương 2)

Ý chính: năm tác nhân, 12 use case; mỗi tác nhân có quyền off-chain (vai trò trong backend) và có thể có
quyền on-chain (vai trò smart contract kiểm tra).

Chỗ khó giải thích:
- Hai loại quyền tách nhau: PROJECT_OWNER, VERIFIER, ADMIN, BUYER là vai trò trong backend, gắn với địa chỉ
  ví khi đăng nhập. ISSUER_ROLE và DEFAULT_ADMIN_ROLE là vai trò trong smart contract. Chỉ cơ quan quản lý
  có cả hai loại.
- UC07, UC08 dùng chung cho chủ dự án và doanh nghiệp mua vì cả hai đều có thể nạp pool, chuyển tín chỉ.
- UC12 (đăng nhập bằng chữ ký ví) là bước chung trước các use case cần tài khoản; người xem công khai
  không cần đăng nhập.
- Chương 2 có 6 biểu đồ phân rã (UC05; nhóm phát hành UC06/01/02; nhóm giao dịch UC07/08/09; UC10;
  UC11; UC03) và 7 đặc tả chi tiết (UC12, UC06, UC01, UC02, UC07, UC09, UC11). UC03, UC04, UC05, UC08, UC10
  được đặc tả ở phụ lục.

Câu thầy có thể hỏi:
- "Sao VVB không phát hành?" → Theo quy trình trong nước, VVB thẩm định và đề xuất, cơ quan quản lý mới
  có thẩm quyền cấp tín chỉ (NĐ 396/2026 giao cho UBND cấp tỉnh). Vì vậy VVB chỉ có vai trò VERIFIER ở
  backend.
- "Ai cấp vai trò VVB?" → Cơ quan quản lý ở UC03; người dùng tự đăng ký chỉ được chọn chủ dự án hoặc
  doanh nghiệp mua.

## Slide 8 – Quy trình nghiệp vụ (Chương 2)

Ý chính: sáu bước nối các use case; bước 1–2 off-chain (hồ sơ, phê duyệt), từ bước 3 trở đi là giao dịch
on-chain.

Trạng thái của yêu cầu cấp: SUBMITTED (chủ dự án gửi) → APPROVED (VVB duyệt) hoặc REJECTED (VVB từ chối,
chủ dự án gửi yêu cầu mới) → MINTED (cơ quan quản lý đã phát hành).

Chỗ khó giải thích (bước 3): smart contract không tin tham số do backend đề xuất mà tự kiểm tra lại bốn
điều kiện: ví gọi hàm có ISSUER_ROLE; số lượng lớn hơn 0; mã băm báo cáo thẩm định chưa dùng; sê-ri đầu
không nhỏ hơn sê-ri tiếp theo được phép của cặp (dự án, vintage). Sai một điều kiện thì cả giao dịch bị
hủy, không có gì thay đổi.

Câu thầy có thể hỏi:
- "Nếu cơ quan quản lý không ký?" → Yêu cầu giữ trạng thái APPROVED, không có giao dịch nào.

## Slide 9 – Kiến trúc (Chương 3)

Ý chính: bốn lớp (giao diện, off-chain, on-chain, nguồn dữ liệu MRV); on-chain chỉ giữ phát hành, chuyển
nhượng, hủy.

Chỗ khó giải thích:
- Vì sao không đưa hết lên blockchain: ghi dữ liệu on-chain tốn phí gas và công khai vĩnh viễn; hồ sơ PDD,
  báo cáo là tệp lớn. Hệ thống lưu tệp off-chain, chỉ đưa mã băm keccak256 của tệp vào NFT. Ai muốn kiểm
  tra thì tải tệp về, tính lại mã băm và so với mã băm trong NFT.
- "Khi lệch nhau, on-chain là chuẩn": CSDL chỉ là bản sao để truy vấn nhanh; nếu CSDL hỏng hoặc bị sửa,
  indexer dựng lại được từ blockchain.
- Backend không giữ khóa riêng: mọi giao dịch on-chain do người dùng ký bằng MetaMask.

Câu thầy có thể hỏi:
- "Sao chọn Ethereum mà không phải Hyperledger Fabric?" → Mục tiêu là bên thứ ba tự kiểm tra được, nên cần
  chuỗi công khai; Fabric là chuỗi có cấp phép, chỉ thành viên mới đọc được. So sánh chi tiết ở bảng nền
  tảng của Chương 4.

## Slide 10 – NFT theo lô và pool (Chương 3) – slide khó nhất

Bài toán: muốn vừa truy vết tới từng số sê-ri (cần thông tin riêng của từng lô), vừa mua bán từng phần
(cần token chia nhỏ được). NFT làm được cái đầu, ERC-20 làm được cái sau; đồ án dùng cả hai.

Cách hiểu đơn giản: pool giống một "két giữ hộ". Chủ lô gửi NFT vào két, nhận lại số phiếu PCC bằng số tấn
còn lại. Phiếu chuyển được từng phần. Ai cầm phiếu thì có hai lựa chọn: đổi đủ phiếu lấy lại nguyên lô
(redeem) hoặc hủy một số tấn của một lô cụ thể trong két.

Ví dụ trên Sepolia (đã chạy thật ngày 30/11/2026): lô #1 VN-SOLAR-0007 có 1.000 tCO₂e, sê-ri 1–1.000. Chủ dự
án nạp lô vào pool, nhận 1.000 PCC, chuyển 300 PCC cho Công ty B. Công ty B hủy 300 tấn từ lô #1: pool đốt
300 PCC của Công ty B rồi gọi retireFor; hợp đồng NFT hủy từ đầu phần còn lại, nên chứng nhận #0 ghi sê-ri
1–300 cho Công ty B; lô còn 301–1.000.

Bất biến cần nhớ: tổng số PCC đang lưu hành luôn bằng tổng số tấn còn lại của các lô trong pool.

Câu thầy có thể hỏi:
- "Sao không mỗi tấn một NFT?" → 1.000 tấn thành 1.000 NFT, phí gas tăng gần theo số NFT; lô với dãy sê-ri
  liên tục vừa rẻ hơn vừa giống cách các hệ thống đăng ký ghi khối sê-ri.
- "Đốt token trước rồi mới gọi retireFor để làm gì?" → Để token không thể dùng lại trong cùng giao dịch
  (chống sử dụng kép), theo nguyên tắc cập nhật trạng thái trước khi gọi hợp đồng khác.

## Slide 11 – Chống tính toán kép (Chương 3)

Ý chính: mỗi kịch bản gian lận có một cơ chế chặn cụ thể trong hợp đồng, và có ca kiểm thử chứng minh.

Giải thích từng tên:
- nextAvailableSerial: với mỗi cặp (dự án, vintage), hợp đồng nhớ số sê-ri tiếp theo được phép; lô mới
  phải bắt đầu từ số đó trở đi, nên không chồng lên lô cũ (lỗi SerialOverlap).
- documentUsed[hash]: đánh dấu mã băm báo cáo thẩm định đã dùng; dùng lại sẽ bị từ chối. Backend cũng chặn
  sớm bằng ràng buộc unique trong CSDL.
- "Bán kép": khi NFT đã nằm trong pool, chủ cũ không còn sở hữu NFT nên không bán riêng được.
- Cột Kiểm thử: TC-xx là ca kiểm thử hợp đồng (Hardhat), API-xx là ca kiểm thử backend; chi tiết ở Chương 4.

Giới hạn phải nói rõ: cơ chế chỉ có hiệu lực bên trong hệ thống. Một dự án đăng ký ở hai hệ thống khác
nhau vẫn có thể được cấp hai lần; muốn chặn cần liên thông dữ liệu (CAD Trust).

## Slide 12 – Dữ liệu và API (Chương 3)

Ý chính: 15 bảng PostgreSQL (nhóm chính theo CAD Trust V2.0), 28 endpoint; đăng nhập không mật khẩu; indexer
đồng bộ từ blockchain.

Chỗ khó giải thích:
- Đăng nhập bằng chữ ký ví: backend gửi một chuỗi ngẫu nhiên (nonce); người dùng ký bằng MetaMask
  (personal_sign); backend dùng verifyMessage khôi phục địa chỉ từ chữ ký, khớp thì cấp JWT hạn 8 giờ.
  Nonce dùng một lần nên chữ ký cũ không dùng lại được.
- Indexer: smart contract phát sự kiện (CreditMinted, Transfer, CreditRetired…). Indexer đọc định kỳ, ghi
  vào bảng chain_events với khóa (tx_hash, log_index) nên đọc lại cũng không ghi trùng, rồi cập nhật
  issuances, units, retirements.

Câu thầy có thể hỏi:
- "Nếu chuỗi bị tổ chức lại (reorg)?" → Hiện indexer chưa xử lý reorg; đây là hạn chế và nằm trong hướng
  phát triển. Trên Sepolia có thể giảm rủi ro bằng cách chỉ đọc các khối đã đủ số xác nhận.

## Slide 13 – Các bảng chính trong cơ sở dữ liệu (Chương 3)

Ý chính: PostgreSQL có 15 bảng; slide nêu 9 bảng chính, chia hai nhóm theo nơi ghi dữ liệu.

| Nhóm | Bảng | Nội dung |
|---|---|---|
| API ghi (theo thao tác người dùng) | app_users | Tài khoản theo địa chỉ ví và vai trò (ADMIN, VERIFIER, PROJECT_OWNER, BUYER) |
| | projects | Dự án theo CAD Trust: mã dự án, phương pháp luận, trạng thái, ví chủ dự án |
| | validations | Hồ sơ thiết kế dự án (PDD) đã được VVB thẩm định |
| | documents | Tệp hồ sơ đã tải lên, kèm mã băm keccak256 (`sha3_hash`) |
| | issuance_requests | Yêu cầu cấp: số lượng, năm, trạng thái SUBMITTED/APPROVED/REJECTED/MINTED, mã băm báo cáo thẩm định |
| Indexer ghi (chép từ blockchain) | issuances | Đợt cấp, mỗi đợt ứng với một NFT lô (`token_id`) và dãy sê-ri đầu–cuối |
| | units | Khối sê-ri: ví nào đang giữ, Held hay Retired, có đang nằm trong pool không |
| | retirements | Chứng nhận hủy: dãy sê-ri, người thụ hưởng, lý do, mã giao dịch |
| | chain_events | Sự kiện thô, khóa chính (tx_hash, log_index) |

Sáu bảng phụ: project_locations (vị trí dự án), stakeholders (các bên liên quan), verifications (thẩm tra
kết quả từng kỳ, ghi khi VVB phê duyệt yêu cầu), auth_nonces (nonce đăng nhập), emission_declarations
(doanh nghiệp tự khai phát thải cho dashboard), sync_state (khối cuối cùng indexer đã đọc).

Chỗ khó giải thích:
- Vì sao chia hai nhóm: dữ liệu hồ sơ, phê duyệt nằm off-chain nên API ghi; còn quyền sở hữu và trạng thái
  hủy lấy blockchain làm gốc, CSDL chỉ là bản sao để tra cứu nhanh, không ai sửa tay.
- Bảng units tách dòng khi hủy một phần: ví dụ lô #1 sê-ri 1–1000, Công ty B hủy 1–300 thì có một dòng
  1–300 trạng thái Retired và một dòng 301–1000 vẫn Held. Cách này học theo UNDP Carbon Registry.
- validations và verifications khác nhau: validation là thẩm định thiết kế dự án (một lần, trước khi đăng
  ký); verification là thẩm tra kết quả giảm phát thải của từng kỳ, trước mỗi đợt cấp.

Câu thầy có thể hỏi:
- "Sao không lưu hết lên blockchain?" → Hồ sơ là tệp lớn, lưu on-chain rất tốn gas và lộ dữ liệu; hệ thống chỉ
  ghi mã băm lên blockchain, tệp gốc ở off-chain, ai cũng băm lại tệp để đối chiếu được.
- "Mất CSDL thì sao?" → Các bảng do indexer ghi dựng lại được bằng cách đọc lại sự kiện từ khối triển khai
  hợp đồng. Các bảng do API ghi (dự án, yêu cầu, hồ sơ) thì không có trên blockchain nên vẫn phải sao lưu
  như CSDL thông thường.
- "Vì sao đặt tên cột theo CAD Trust?" → Để xuất dữ liệu sang định dạng CAD Trust V2.0 (endpoint
  /api/cadtrust/projects/:id) mà không phải đổi tên trường.

## Slide 14 – Giao diện (Chương 3)

Ý chính: thiết kế màn hình ở Chương 3 đã thành giao diện chạy được; ba ảnh chụp tiêu biểu.

Lưu ý khi nói: ảnh chụp trên mạng Hardhat cục bộ với dữ liệu mẫu (cùng kịch bản với luồng mẫu trên
Sepolia), vì máy chưa chạy Docker cho CSDL của bản Sepolia. Nếu thầy muốn xem trực tiếp thì chạy theo
hướng dẫn trong [LINKS.md](LINKS.md) mục "Hệ thống chạy trên máy".

## Slide 15 – Tiến độ và kế hoạch

Ý chính: báo cáo đã xong Chương 1–3 (bản nháp), hệ thống đã chạy và đã triển khai Sepolia, còn lại là
hoàn thiện Chương 4–6.

Số liệu trên slide (đối chiếu với CLAUDE.md, mục 5):
- Kiểm thử: 26/26 ca hợp đồng (Hardhat), 18/18 ca API; độ phủ dòng 100%, độ phủ nhánh 88,46%.
- Sepolia: triển khai 30/11/2026, hai hợp đồng đã verify trên Etherscan; luồng mẫu phát hành → nạp pool →
  chuyển 300 PCC → hủy 300 tấn đã chạy (mã giao dịch trong LINKS.md).

Kế hoạch trên slide ghi "dự kiến"; nên chỉnh lại theo lịch thật của bản thân trước khi trình bày.

Dải tối cuối slide nhắc hạn nộp 18/1/2027 (còn khoảng 7 tuần tính từ 1/12/2026) và ưu tiên trước mắt là
Chương 4. Slide này không còn lời cảm ơn; lời cảm ơn để ở slide 16.

Câu thầy có thể hỏi:
- "Còn việc gì chưa làm?" → Chạy công cụ phân tích Slither; ảnh chụp giao diện trên Sepolia kèm MetaMask
  và Etherscan; công khai kho GitHub; phỏng vấn chuyên gia cho phần khảo sát; giao diện chuyển nguyên lô
  NFT ở trang ví (hợp đồng đã hỗ trợ, giao diện chưa có).

## Slide 16 – Thank you for listening!

Slide kết thúc, không đánh số trang (giống slide bìa). Lời nói: cảm ơn thầy đã lắng nghe và xin góp ý để
hoàn thiện các chương tiếp theo. Sau đó dừng ở slide này trong lúc thầy nhận xét.
