# Ôn tập phản biện: chống tính toán kép

Cập nhật: 1/12/2026. Phần A chỉ có câu hỏi để tự kiểm tra, phần B là đáp án (đã đối chiếu với
`CarbonCreditNFT.sol`, `CarbonPool.sol` và bộ kiểm thử). Nên trả lời xong phần A rồi mới xem phần B.

Ví dụ dùng chung: dự án `VN-SOLAR-0007`, vintage 2024, một lô sê-ri 1–1000. A là chủ dự án, B và C là
hai công ty mua.

## Phần A. Câu hỏi

### Vòng 1

**Câu 1 (bản chất).** Một người không biết gì về công nghệ hỏi: "Tính toán kép là gì, và nó gây hại cho
ai?" Trả lời trong 3–4 câu, kèm một ví dụ cụ thể.

**Câu 2 (phát hành).** Cơ quan quản lý lỡ tay (hoặc cố ý) phát hành thêm một lô nữa cho cùng dự án, cùng
vintage 2024, sê-ri 501–1500.

- a) Giao dịch có thành công không, và hợp đồng dựa vào thông tin nào để quyết định?
- b) Nếu đổi sang sê-ri 1001–2000 nhưng vẫn dùng báo cáo thẩm định cũ thì sao?

**Câu 3 (mua bán).** Chủ dự án nạp lô vào pool, nhận 1000 PCC rồi bán 400 PCC cho công ty B. Sau đó người
này định bán luôn NFT của lô cho công ty C. Điều gì xảy ra, và vì sao?

**Câu 4 (hủy).** Công ty B dùng 300 PCC để hủy (retire).

- a) Những gì thay đổi trên blockchain sau giao dịch đó? Kể được bao nhiêu thì kể.
- b) Sê-ri nào bị hủy, ai chọn các sê-ri đó?
- c) NFT của lô lúc này còn hay đã bị đốt?

**Câu 5 (phản biện).** Thầy hỏi: "Em dùng PostgreSQL với ràng buộc UNIQUE cũng chặn được trùng sê-ri, vậy
cần gì blockchain?" Bạn trả lời thế nào?

### Vòng 2

**Câu 2c.** Cơ quan quản lý lấy báo cáo cũ, sửa đúng một dấu cách rồi tải lên lại, và phát hành sê-ri
1001–2000. Giao dịch có thành công không? Từ đó rút ra giới hạn gì của hệ thống?

**Câu 3b.** Chủ dự án chưa bán gì, còn đủ 1000 PCC, rồi redeem. Ai giữ NFT, tổng cung PCC còn bao nhiêu,
và lúc này có bán được NFT cho C không?

**Câu 3c.** Nói lại câu 3 bằng 3–4 câu như đang trình bày trước thầy. Phải có đủ ba từ nạp, chuyển, hủy
và dùng đúng nghĩa.

**Bảng câu 3.** Viết tiếp dòng thứ năm "B hủy 300": bốn cột (chủ NFT, PCC của chủ dự án, PCC của B, đã
hủy) thay đổi thế nào?

Câu 4 và câu 5 giữ nguyên như vòng 1.

### Vòng 3

**Câu 6.** Giải thích mỗi khái niệm bằng đúng một câu: PCC, redeem, retire. Điểm khác nhau quan trọng nhất
giữa redeem và retire là gì?

**Câu 7.** Tiếp sau khi B đã hủy 300: B chuyển nốt 100 PCC cho A, rồi A redeem lô.

- a) Giao dịch có thành công không, A phải đốt bao nhiêu PCC?
- b) NFT A nhận về còn những sê-ri nào? Tổng cung PCC lúc này là bao nhiêu?

**Câu 8.** Quay lại lúc A còn 600 PCC, B còn 100 PCC (B đã hủy 300).

- a) B hủy tiếp 100. Sê-ri nào bị hủy?
- b) Sau đó A hủy nốt 600. NFT ra sao? Người khác có còn tra cứu được lô và chứng nhận không?

**Câu 9 (phản biện).** Thầy hỏi tiếp câu 5: "Ví cơ quan quản lý vừa có quyền quản trị vừa có quyền phát
hành, vậy người ta vẫn phải tin cơ quan quản lý. Blockchain giúp được gì thêm?"

**Câu 5 (nói lại).** Trả lời lại câu 5 trong 4–5 câu, theo lời của mình.

### Vòng 4

**Câu 10.** Lô #2 có sê-ri 1001–1500, đã hủy 200. D hủy tiếp 50. Sê-ri nào bị hủy, lô còn lại bao nhiêu,
NFT còn hay bị đốt?

**Câu 11.** Cuối câu 7, A giữ NFT còn sê-ri 301–1000. A nạp lại NFT vào pool. A nhận bao nhiêu PCC, tổng cung
PCC là bao nhiêu (pool không có lô nào khác)?

**Câu 12.** Ba ví lần lượt gọi thẳng `mintBatch` trên Etherscan, không qua giao diện: ví người mua, ví VVB, ví
có ISSUER_ROLE. Kết quả từng trường hợp và lý do?

**Câu 13 (phản biện).** Thầy hỏi: "VVB phê duyệt off-chain, lưu trong PostgreSQL. Vậy người quản trị CSDL sửa
trạng thái SUBMITTED thành APPROVED thì blockchain của em có chặn được không?"

**Câu 9 (nói lại).** Trả lời lại câu 9 trong 4 câu, có đủ: làm được gì, không làm được gì, giới hạn.

### Vòng 5

**Câu 14.** Lô #5 có sê-ri 2001–2800, đã hủy 150. E hủy 50, sau đó F hủy 100. Viết dãy sê-ri của từng lần hủy,
kèm phép tính. Lô còn lại bao nhiêu?

**Câu 15.** Ví có ISSUER_ROLE gọi thẳng `mintBatch` nhưng dùng lại báo cáo thẩm định cũ, sê-ri mới hợp lệ. Kết
quả và lý do? Nếu ví đó vừa bị thu hồi ISSUER_ROLE thì sao?

**Câu 16.** Người mua không tin giao diện của hệ thống. Nêu các bước họ tự kiểm tra lô #1 đã hủy sê-ri nào, và
báo cáo thẩm định tải về có đúng là báo cáo đã neo trên chuỗi không.

**Câu 17 (phản biện).** Thầy hỏi: "Nếu trang Etherscan ngừng hoạt động thì dữ liệu của em có mất không?"

**Câu 9 (nói lại lần 2).** Dùng khung ba câu: không làm được..., vẫn làm được..., nên giới hạn là...

### Vòng 6 (chưa trả lời)

**Câu 18.** Cơ quan quản lý tạm dừng hợp đồng CarbonCreditNFT. Bốn việc sau, việc nào thành công, việc nào bị từ
chối, vì sao: (a) phát hành lô mới, (b) A chuyển 50 PCC cho B, (c) B hủy 10 tín chỉ qua pool, (d) ví quản trị cấp
ISSUER_ROLE cho một ví khác?

**Câu 19.** Ví có ISSUER_ROLE gọi `mintBatch` với một mã băm 32 byte bịa ra, không có tệp báo cáo nào. Giao dịch có
thành công không? Người ngoài phát hiện bằng cách nào?

**Câu 20.** Lô #5 ở câu 14 nằm trong pool. Kể đủ năm thay đổi trên blockchain sau khi E hủy 50, và hai thứ không đổi.

**Câu 21 (phản biện).** Thầy hỏi: "Máy chủ cháy, mất sạch PostgreSQL và thư mục `uploads/`. Khôi phục được gì, mất
hẳn cái gì?"

**Câu 16 (nói lại).** Viết thành các bước đánh số, ghi rõ tên hàm hoặc sự kiện, và nêu cả trường hợp mã băm không khớp.

**Câu 9 (nói lại lần 3).** Giữ khung ba câu, sửa hai chỗ: "duyệt báo cáo cũ" và "chữ ký của VVB từ nhiều bên".

## Phần B. Đáp án vòng 1 đến vòng 5

### Hai khái niệm cần nắm trước

| | Redeem | Retire (hủy) |
|---|---|---|
| Nghĩa | Đổi PCC lấy lại NFT của lô | Dùng tín chỉ để bù trừ phát thải |
| Số PCC phải đốt | Đúng bằng toàn bộ phần còn lại của lô | Tùy người hủy, không vượt quá phần còn lại |
| Tín chỉ sau đó | Vẫn còn giá trị, bán tiếp được | Mất vĩnh viễn, không hoàn tác được |
| Chứng nhận hủy | Không có | Có, ghi dãy sê-ri và người thụ hưởng |

PCC (Pooled Carbon Credit) là token ERC-20 của pool, 1 PCC = 1 tCO2e, không chia nhỏ hơn. Ở mọi thời điểm,
tổng cung PCC bằng tổng phần còn lại của các lô đang nằm trong pool (TC-21).

### Câu 1

Tính toán kép là khi một lượng giảm phát thải được tính nhiều hơn một lần, gồm ba dạng:

- Phát hành kép: cùng một lượng giảm phát thải được cấp tín chỉ nhiều lần.
- Sử dụng kép: một tín chỉ đã cấp bị bán hoặc dùng nhiều lần.
- Tuyên bố kép: hai bên cùng ghi nhận thành tích, ví dụ nước sở tại tính vào mục tiêu quốc gia trong khi
  một tổ chức nước ngoài dùng chính tín chỉ đó.

Bị hại gồm môi trường (phát thải được bù trừ trên giấy nhiều hơn lượng giảm thật), người mua (trả tiền cho
tín chỉ không có giá trị thật) và thị trường (mất niềm tin).

### Câu 2

- a) Bị từ chối. Với mỗi cặp (mã dự án, vintage), hợp đồng lưu sê-ri nhỏ nhất còn được cấp
  (`nextAvailableSerial`), ở đây là 1001. Vì 501 < 1001 nên báo lỗi `SerialOverlap(501, 1001)` (TC-03).
- b) Bị từ chối. Sê-ri hợp lệ, nhưng mã băm báo cáo đã dùng (`documentUsed`) nên báo lỗi
  `DocumentAlreadyUsed` (TC-05).
- c) Thành công. Sửa một dấu cách làm mã băm keccak256 khác hẳn nên qua được chốt báo cáo, và 1001 không
  nhỏ hơn 1001 nên qua được chốt sê-ri. Giới hạn: hợp đồng chỉ so hai tệp có giống nhau từng byte hay
  không, không hiểu nội dung báo cáo. Nó bảo vệ dữ liệu sau khi ghi, không bảo đảm dữ liệu đầu vào đúng.
  Bước VVB thẩm định off-chain lấp phần này, nhưng hợp đồng không bắt buộc: ví có ISSUER_ROLE gọi thẳng
  `mintBatch` vẫn được. Khi đó giao dịch để lại dấu vết (ví nào, lúc nào, mã băm nào), và đợt cấp trong
  CSDL không khớp với bản ghi thẩm định nào (`verification_id` để trống).

### Câu 3

| Bước | Chủ NFT | PCC của A | PCC của B | Đã hủy | Tổng cung PCC |
|---|---|---|---|---|---|
| Mới phát hành | A | 0 | 0 | 0 | 0 |
| A nạp vào pool | Pool | 1000 | 0 | 0 | 1000 |
| A chuyển 400 PCC cho B | Pool | 600 | 400 | 0 | 1000 |
| A bán NFT cho C | Pool (bị từ chối) | 600 | 400 | 0 | 1000 |
| B hủy 300 | Pool | 600 | 100 | 300 | 700 |

- Lệnh bán NFT thất bại vì chủ NFT là pool từ lúc nạp, lỗi `ERC721InsufficientApproval` (TC-24).
- A không redeem được vì phải đốt đủ phần còn lại của lô (TC-22).
- b) Redeem khi còn đủ 1000 PCC: 1000 PCC bị đốt, tổng cung về 0 (nếu pool chỉ có lô này), NFT về ví A, và
  A bán được cho C. NFT và PCC của cùng một lô không bao giờ lưu thông cùng lúc, nên không bán kép được.
- c) Câu nói mẫu: "Khi chủ dự án nạp lô vào pool, NFT chuyển sang thuộc sở hữu của pool và chủ dự án nhận
  1000 PCC. Chủ dự án chuyển 400 PCC cho công ty B thì chỉ số dư của hai bên thay đổi, còn lô vẫn nguyên
  trong pool. Vì không còn là chủ của NFT, chủ dự án không bán được lô cho công ty C, hợp đồng sẽ từ chối
  giao dịch. Đến đây chưa có tín chỉ nào bị hủy, vì chưa bên nào dùng tín chỉ để bù trừ phát thải."

### Câu 4

- a) Các thay đổi:
  1. Số dư PCC của B giảm từ 400 xuống 100.
  2. Tổng cung PCC giảm từ 1000 xuống 700.
  3. Trường `retired` của lô tăng từ 0 lên 300, phần còn lại là 700.
  4. Một chứng nhận hủy mới được ghi: lô, sê-ri 1–300, số lượng 300, người hủy là B, bên thụ hưởng, lý do,
     thời điểm.
  5. Ba sự kiện được phát: `Transfer` của PCC (từ B về địa chỉ 0), `CreditRetired`, `RetiredFromPool`.

  Không đổi: chủ NFT (vẫn là pool), PCC của A (600), `nextAvailableSerial` (1001), `documentUsed`.
- b) Sê-ri 1–300. Không ai chọn sê-ri: hợp đồng CarbonCreditNFT tính theo công thức sê-ri đầu của lô cộng
  số đã hủy, nên luôn hủy từ đầu phần còn lại. B chỉ chọn lô nào và số lượng bao nhiêu. Lô không có sê-ri 0
  vì hợp đồng từ chối sê-ri 0 (TC-06).
- c) NFT vẫn còn và thuộc về pool. NFT chỉ bị đốt khi lô đã hủy hết (`retired == quantity`, TC-09). Thứ bị
  đốt ở đây là 300 PCC.

### Câu 5

Các ý cần có:

1. Thừa nhận: về kỹ thuật, cơ sở dữ liệu chặn được trùng sê-ri. (Chính xác hơn, UNIQUE chỉ chặn hai giá trị
   bằng nhau, muốn chặn hai khoảng chồng lấn như 1–1000 và 501–1500 thì PostgreSQL phải dùng ràng buộc
   EXCLUDE.)
2. Vấn đề nằm ở niềm tin: ai quản trị cơ sở dữ liệu thì người đó có quyền bỏ ràng buộc hoặc sửa dữ liệu mà
   bên ngoài không biết. Không cần hacker, chính người quản trị làm được.
3. Trên blockchain, quy tắc nằm trong smart contract đã công khai mã nguồn và không nâng cấp được; nhiều nút
   độc lập cùng chạy quy tắc đó, và mỗi khối chứa mã băm của khối trước nên sửa dữ liệu cũ sẽ bị phát hiện.
   Bất kỳ ai cũng tự kiểm tra được trên Etherscan mà không phải xin dữ liệu của cơ quan quản lý.
4. Giới hạn: blockchain không bảo đảm dữ liệu đầu vào đúng (câu 2c). Hệ thống vẫn dùng PostgreSQL để tra
   cứu, nhưng dữ liệu gốc về phát hành và hủy nằm trên chuỗi.

Câu nói mẫu: "Thưa thầy, nếu chỉ một đơn vị quản lý và mọi bên đều tin đơn vị đó thì PostgreSQL là đủ. Nhưng
tín chỉ các-bon có nhiều bên tham gia, và người quản trị cơ sở dữ liệu có thể gỡ ràng buộc hoặc sửa bản ghi mà
người mua không biết. Với blockchain, quy tắc chống trùng nằm trong smart contract công khai, và bất kỳ ai cũng
kiểm tra lại được từng lần phát hành và hủy. Hệ thống của em vẫn dùng PostgreSQL để tra cứu nhanh, còn dữ liệu
gốc nằm trên chuỗi. Giới hạn là blockchain không biết báo cáo đầu vào có đúng thực tế hay không, phần đó vẫn
cần VVB thẩm định."

Không nói "10 phút" và "hệ thống reset": 10 phút là thời gian tạo khối trung bình của Bitcoin (Proof of Work).
Ethereum dùng Proof of Stake, 12 giây một khe (slot) và khoảng 13 phút để một khối được chốt (finalized).
Không có cơ chế reset nào; bản sửa không hợp lệ chỉ đơn giản bị các nút khác từ chối.

### ISSUER_ROLE, mintBatch và VVB

- ISSUER_ROLE là quyền on-chain để phát hành lô: hợp đồng lưu danh sách ví có quyền này. Ví giữ
  DEFAULT_ADMIN_ROLE cấp hoặc thu hồi quyền. Trên Sepolia, ví triển khai đang giữ cả hai quyền.
- Gọi thẳng `mintBatch` được vì hàm nằm trên blockchain, còn giao diện và backend chỉ là một trong nhiều cách
  gọi (cách khác: Etherscan, một script). Ai gửi giao dịch cũng được, nhưng hợp đồng chỉ chạy tiếp nếu ví có
  ISSUER_ROLE (TC-02). Hợp đồng không đọc được PostgreSQL nên không biết yêu cầu đã APPROVED hay chưa.
- VVB là tổ chức thẩm định độc lập, do chuyên gia (con người) làm theo ISO 14064-3, không phải máy. Trong hệ
  thống, VVB là ví có vai trò VERIFIER do ADMIN cấp, không có quyền on-chain. Ở luồng mẫu trên Sepolia, ví VVB
  là ví thử nghiệm, không phải tổ chức thật.
- Quy trình: chủ dự án gửi yêu cầu kèm báo cáo giám sát (SUBMITTED); VVB tải báo cáo về, đối chiếu mã băm;
  chuyên gia kiểm tra số liệu, phương pháp luận, hiện trường ở ngoài hệ thống; VVB tải báo cáo thẩm định lên và
  phê duyệt (APPROVED) hoặc từ chối (REJECTED); cơ quan quản lý ký `mintBatch`; indexer đọc sự kiện
  CreditMinted rồi chuyển yêu cầu sang MINTED.
- Giới hạn: phê duyệt chỉ nằm trong CSDL, hợp đồng không kiểm tra chữ ký của VVB; tên tổ chức VVB do người dùng
  gõ; ADMIN có thể gán vai trò VERIFIER cho bất kỳ ví nào. Hướng phát triển: VVB ký số lên mã băm báo cáo và
  `mintBatch` kiểm tra chữ ký đó.

### Câu 6

PCC là token ERC-20 của pool, mỗi PCC đại diện cho 1 tCO2e của một lô đang khóa trong pool. Redeem là đốt PCC
bằng toàn bộ phần còn lại của một lô để lấy lại NFT. Retire là dùng tín chỉ để bù trừ phát thải. Điểm khác
nhau: sau redeem tín chỉ vẫn lưu thông dưới dạng NFT, sau retire tín chỉ hết giá trị vĩnh viễn và có chứng nhận.

### Câu 7

- a) Thành công. Redeem đòi số PCC bằng phần còn lại của lô (`remainingOf` = 1000 - 300 = 700), không phải
  số lượng lúc phát hành. A có 600 + 100 = 700 nên đốt đủ 700 PCC (TC-22 là trường hợp tương tự với 900).
- b) NFT còn sê-ri 301–1000 chưa hủy. Tổng cung PCC về 0 vì 700 PCC đã đốt.

### Câu 8

- a) Sê-ri 301–400 (sê-ri đầu 1 + số đã hủy 300 = 301). Sê-ri đã hủy không bao giờ bị hủy lại.
- b) Lô đã hủy đủ 1000 (B hủy 400, A hủy 600) nên NFT bị đốt và rời pool, tổng cung PCC về 0. Lô và chứng nhận
  vẫn tra cứu được bằng `getBatch`, `getCertificate`, vì đốt NFT không xóa hai dữ liệu này (TC-09).

### Câu 9

- Không làm được: sửa hoặc xóa lô và chứng nhận đã ghi, hủy giao dịch cũ, dùng lại sê-ri hoặc báo cáo cũ, lấy
  NFT hay PCC trong ví người khác, đổi mã hợp đồng.
- Vẫn làm được: phát hành lô với báo cáo sai, cấp ISSUER_ROLE cho ví khác, tạm dừng hợp đồng (chặn phát hành,
  chuyển NFT và hủy, không chặn chuyển PCC).
- Kết luận: blockchain không loại bỏ niềm tin vào cơ quan quản lý mà thu hẹp nó. Phát hành sai không bị chặn
  trước, nhưng để lại bằng chứng công khai không xóa được. Hướng giảm rủi ro: tách ví quản trị với ví phát
  hành, dùng ví đa chữ ký.

### Etherscan

- Etherscan là trang web tra cứu (block explorer) đọc dữ liệu công khai của Ethereum rồi hiển thị cho dễ đọc.
  Etherscan không phải blockchain và không giữ dữ liệu gốc. Mạng thử nghiệm dùng sepolia.etherscan.io.
- Ai cũng kiểm tra được vì Ethereum là blockchain công khai: nhiều nút giữ bản sao dữ liệu, ai cũng đọc được mà
  không cần tài khoản hay xin phép. Mã nguồn hai hợp đồng đã được xác minh nên đọc được cả quy tắc.
- Kiểm tra báo cáo: tải tệp về, băm keccak256 rồi so với `documentHash` trên chuỗi. Khớp nghĩa là tệp không bị
  thay, không có nghĩa là nội dung đúng.

### Câu 10

Sê-ri đầu = sê-ri đầu của lô + số đã hủy = 1001 + 200 = 1201; sê-ri cuối = 1201 + 50 - 1 = 1250. D hủy
1201–1250. Lô còn 500 - 250 = 250, NFT không bị đốt.

### Câu 11

A nhận 700 PCC, tổng cung 700, vì pool đúc PCC theo phần còn lại của lô (TC-17 là trường hợp tương tự với 600).

### Câu 12

- Ví người mua và ví VVB: bị từ chối với lỗi `AccessControlUnauthorizedAccount`, vì không có ISSUER_ROLE (TC-02).
- Ví có ISSUER_ROLE: qua chốt quyền, nhưng còn phải qua các chốt khác là hợp đồng không tạm dừng, số lượng khác
  0, báo cáo chưa dùng, sê-ri không chồng lấn. Đạt hết thì thành công, kể cả khi VVB chưa phê duyệt.
- Gọi qua Etherscan hay qua giao diện cho cùng kết quả, vì chốt quyền nằm trong hợp đồng.

### Câu 13

- Blockchain không phát hiện được trạng thái bị sửa trong CSDL, vì hợp đồng không đọc CSDL.
- Sửa CSDL không tự phát hành được tín chỉ: người quản trị CSDL không có khóa của ví ISSUER_ROLE. Kẻ sửa phải
  lừa cơ quan quản lý ký, và phải làm giả thêm mã băm báo cáo, sê-ri (chỉ đổi trạng thái thì hai trường này trống).
- Lô đã phát hành, chứng nhận đã ghi trên chuỗi không bị ảnh hưởng; CSDL sai có thể đồng bộ lại từ chuỗi.
- Hướng khắc phục: VVB ký số lên mã băm báo cáo, `mintBatch` kiểm tra chữ ký.

### Câu 14

Sê-ri đầu = sê-ri đầu của lô + số đã hủy; sê-ri cuối = sê-ri đầu + số lượng - 1.

| Lần hủy | Đã hủy trước đó | Sê-ri đầu | Sê-ri cuối | Còn lại |
|---|---|---|---|---|
| Trước E (150) | 0 | 2001 + 0 = 2001 | 2001 + 150 - 1 = 2150 | 650 |
| E hủy 50 | 150 | 2001 + 150 = 2151 | 2151 + 50 - 1 = 2200 | 600 |
| F hủy 100 | 200 | 2001 + 200 = 2201 | 2201 + 100 - 1 = 2300 | 500 |

### Câu 15

- Ví còn ISSUER_ROLE, báo cáo cũ: bị từ chối với lỗi `DocumentAlreadyUsed`, dù sê-ri hợp lệ (TC-05).
- Ví đã bị thu hồi ISSUER_ROLE: bị từ chối với lỗi `AccessControlUnauthorizedAccount` (TC-02). Chốt quyền
  `onlyRole(ISSUER_ROLE)` chạy trước tất cả các chốt khác, nên hợp đồng báo lỗi quyền mà chưa xét tới báo cáo.
- Thứ tự các chốt: quyền, tạm dừng, số lượng khác 0, báo cáo chưa dùng, sê-ri không chồng lấn.
- Thu hồi chỉ có tác dụng với giao dịch xếp sau giao dịch thu hồi. Các lô ví đó đã phát hành vẫn còn hiệu lực.
- Trên Sepolia, một ví giữ cả DEFAULT_ADMIN_ROLE và ISSUER_ROLE, nên nếu chỉ thu hồi ISSUER_ROLE thì ví đó tự cấp
  lại được. Đây là lý do nên tách hai vai trò ra hai ví.

### Câu 16

1. Lấy địa chỉ hợp đồng từ nguồn công bố độc lập với giao diện (báo cáo, văn bản của cơ quan quản lý), mở trên
   Etherscan hoặc nối thẳng tới một nút, kiểm tra mã nguồn đã xác minh. Bước này bắt buộc, vì giao diện giả có thể
   trỏ sang hợp đồng giả.
2. Gọi `getBatch(1)`: đọc `serialFrom` = 1, `quantity` = 1000, `retired` = 300, suy ra đã hủy 1–300.
3. Lọc sự kiện `CreditRetired` theo `tokenId` = 1, rồi gọi `getCertificate(0)` để biết từng lần hủy: sê-ri 1–300,
   người hủy, bên thụ hưởng, thời điểm.
4. Tải báo cáo thẩm định (`GET /api/documents/<mã băm>?download`, công khai), tự băm keccak256 bằng công cụ của
   mình, không dùng giao diện của hệ thống.
5. So với `documentHash` ở bước 2. Khớp: tệp đúng từng byte là tệp có mã băm đã neo. Không khớp: tệp đã bị thay
   hoặc không phải báo cáo của lô này. Không tải được tệp: không kiểm tra được nội dung, vì chuỗi chỉ giữ mã băm.

Khớp không có nghĩa là nội dung báo cáo đúng thực tế. Lô #1 trên Sepolia (hợp đồng triển khai 26/12/2026) neo mã băm bắt đầu bằng `0x6a28ab7d`.

### Câu 17

- Không mất. Dữ liệu gốc (lô, chứng nhận, số dư) do các nút của mạng Ethereum giữ; Etherscan chỉ đọc rồi hiển thị.
- Hệ thống không phụ thuộc Etherscan: backend đọc chuỗi qua `RPC_URL`, giao diện chỉ dùng Etherscan làm liên kết xem
  giao dịch. Còn nhiều cách đọc khác: trình duyệt khối khác, RPC khác, tự chạy một nút.
- Điều bất tiện: liên kết giao dịch và trang đọc mã nguồn đã xác minh không mở được nữa.
- Giới hạn: tệp báo cáo và hồ sơ dự án nằm ngoài chuỗi (`uploads/`, PostgreSQL), không được các nút giữ; Sepolia là
  mạng thử nghiệm, có thể bị ngừng, nên khi dùng thật phải triển khai lên mạng chính.

### Câu 9 (khung ba câu)

"Cơ quan quản lý không sửa, không xóa được lô và chứng nhận đã ghi, cũng không dùng lại được sê-ri đã cấp hay đúng
tệp báo cáo đã dùng. Họ vẫn cấp hoặc thu hồi ISSUER_ROLE, tạm dừng hợp đồng, và phát hành được lô dựa trên báo cáo sai
hoặc báo cáo cũ đã sửa vài ký tự. Vì vậy giới hạn là dữ liệu đầu vào: phát hành sai không bị chặn trước, nhưng để lại
bằng chứng công khai; hướng giảm rủi ro là VVB ký số lên mã băm báo cáo để hợp đồng kiểm tra, và cơ quan quản lý dùng
ví đa chữ ký."

Báo cáo cũ để nguyên thì bị chặn (câu 15). Chữ ký số của VVB và ví đa chữ ký là hai biện pháp khác nhau: biện pháp
đầu bắt buộc có bước thẩm định, biện pháp sau bắt buộc nhiều người của cơ quan quản lý cùng ký.

## Phần C. Theo dõi kết quả

| Câu | Kết quả gần nhất | Điểm cần nhớ |
|---|---|---|
| 1 | Đúng khoảng 70% (vòng 1) | Tuyên bố kép; "phát thải" chỉ giảm một lượng |
| 2a | Đúng một nửa (vòng 1) | "Cùng dự án và vintage", `nextAvailableSerial` |
| 2b | Sai (vòng 1) | Chốt thứ hai là mã băm báo cáo |
| 2c | Sai (vòng 2) | Đổi một byte là mã băm khác; giới hạn dữ liệu đầu vào |
| 3 | Sai cơ chế (vòng 1) | Nạp, chuyển, hủy là ba việc khác nhau |
| 3b | Đúng hai trong ba ý (vòng 2) | Redeem đốt PCC, tổng cung về 0 |
| 3c | Đúng phần lớn (vòng 2) | Hủy là bù trừ phát thải, không phải giảm phát thải |
| Dòng thứ năm | Đúng ba trong bốn cột (vòng 2) | Cột chủ NFT vẫn là pool |
| 4a | Thiếu nhiều (vòng 2) | Năm thay đổi |
| 4b | Sai (vòng 2) | Sê-ri 1–300, hợp đồng tự tính |
| 4c | Sai (vòng 2) | Đốt PCC khác đốt NFT |
| 5 | Khá tốt (vòng 3) | Câu cuối: đã có bước VVB, thiếu việc hợp đồng bắt buộc bước đó |
| 6 | Đúng 3 khái niệm, thiếu điểm khác nhau (vòng 3) | Redeem: tín chỉ còn lưu thông; retire: hết |
| 7a | Sai (vòng 3) | Redeem cần phần còn lại (700), không phải 1000 |
| 7b | Đúng một nửa (vòng 3) | Sê-ri 301–1000 đúng; tổng cung về 0 |
| 8a | Sai (vòng 3) | 301–400; sê-ri đã hủy không hủy lại |
| 8b | Đúng (vòng 3) | Tra cứu ngay trên hợp đồng |
| 9 | Đúng phần lớn (vòng 5) | Báo cáo cũ để nguyên bị chặn; chữ ký số của VVB khác ví đa chữ ký |
| 10 | Đúng hai trong ba ý (vòng 4) | Sê-ri đầu = đầu lô + đã hủy: 1201–1250 |
| 11 | Đúng (vòng 4) | Đúc theo phần còn lại |
| 12 | Không biết (vòng 4) | Chốt quyền nằm trong hợp đồng |
| 13 | Đúng kết luận, thiếu ý (vòng 4) | Sửa CSDL không tự phát hành được |
| 14 | Đúng hoàn toàn (vòng 5) | Viết thêm phép tính |
| 15 | Đúng ý đầu, chưa biết ý sau (vòng 5) | Chốt quyền chạy trước; `AccessControlUnauthorizedAccount` |
| 16 | Đúng hướng, thiếu các bước (vòng 5) | `getBatch`, `getCertificate`; khớp hay không là kết quả phép so |
| 17 | Đúng kết luận (vòng 5) | Tệp báo cáo nằm ngoài chuỗi; backend dùng RPC |
| 18–21 | Chưa trả lời | |
