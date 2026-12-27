import Link from "next/link";

export const metadata = {
  title: "Câu hỏi thường gặp",
  description: "Giải đáp các câu hỏi thường gặp về tra cứu sê-ri, ví MetaMask, pool PCC, hủy tín chỉ và phạm vi thử nghiệm.",
};

const FAQS = [
  {
    q: "Tôi có cần cài MetaMask hay đăng nhập để tra cứu tín chỉ không?",
    a: [
      "Không. Người xem công khai có thể xem danh sách dự án, chi tiết từng dự án, tra cứu trạng thái theo số sê-ri, xem chứng nhận hủy và tải hồ sơ đối chiếu mã băm mà không cần ví hay tài khoản.",
      <>
        Bạn chỉ cần cài MetaMask (từ{" "}
        <a href="https://metamask.io/download" target="_blank" rel="noreferrer">
          https://metamask.io/download
        </a>
        ) và đăng nhập khi muốn thực hiện thao tác nghiệp vụ hoặc ký giao dịch trên blockchain.
      </>,
    ],
  },
  {
    q: "Tín chỉ và token PCC trên hệ thống này có giá trị giao dịch thật không?",
    a: [
      "Không. Carbon Registry là nguyên mẫu thử nghiệm của đồ án tốt nghiệp 2026.1. Dữ liệu dự án, hồ sơ và số liệu phát thải đều là dữ liệu mô phỏng; lô NFT, token PCC và chứng nhận hủy không có giá trị thương mại hay giá trị pháp lý.",
    ],
  },
  {
    q: "Mỗi số sê-ri đại diện cho gì và tại sao không dùng lại được sau khi hủy?",
    a: [
      "Mỗi số sê-ri tương ứng đúng 1 tCO₂e của một dự án trong một năm giảm phát thải (vintage). Hợp đồng CarbonCreditNFT lưu mốc nextAvailableSerial để chặn phát hành chồng lấn dãy sê-ri và cộng dồn trường retired mỗi khi hủy.",
      "Khi hủy, hợp đồng ghi lại chính xác dãy [serialFrom, serialTo] đã hủy và tạo chứng nhận công khai; nếu hủy hết toàn bộ lô thì NFT bị đốt nên không thể chuyển nhượng hay hủy lần nữa.",
    ],
  },
  {
    q: "Lô NFT (ERC-721) và token PCC (ERC-20) khác nhau thế nào?",
    a: [
      "Mỗi lô NFT đại diện cho một dãy sê-ri cụ thể của một dự án và một năm vintage. Hợp đồng cho phép chuyển nguyên lô NFT, nhưng giao diện web hiện chưa có biểu mẫu cho thao tác này. Khi muốn giao dịch từng phần thay vì chuyển nguyên cả lô, người giữ NFT nạp lô vào hợp đồng CarbonPool để nhận token PCC với tỷ lệ 1 PCC = 1 tCO₂e (không chia số thập phân).",
      "Trong khi nằm trong pool, NFT bị khóa để tránh bán kép. Người giữ đủ PCC có thể đổi lại cả lô về ví (redeem) hoặc đốt một phần PCC để hủy tín chỉ trực tiếp từ một lô đang có trong pool.",
    ],
  },
  {
    q: "VVB có thể tự phát hành tín chỉ lên blockchain không?",
    a: [
      "Không. Trong hệ thống này, VVB chỉ có vai trò off-chain (VERIFIER) để xem hồ sơ, từ chối hoặc phê duyệt yêu cầu cấp kèm báo cáo thẩm định. Chỉ ví của Cơ quan quản lý được cấp ISSUER_ROLE trên hợp đồng CarbonCreditNFT mới gọi được hàm mintBatch để phát hành lô.",
    ],
  },
  {
    q: "Đăng nhập bằng chữ ký ví MetaMask có tốn phí gas không?",
    a: [
      "Không. Đăng nhập chỉ yêu cầu ví ký một thông điệp văn bản theo chuẩn EIP-4361 chứa tên miền, mã mạng và mã dùng một lần (nonce) có thời hạn ngắn. Thao tác này không gửi giao dịch lên blockchain nên không tốn phí gas.",
    ],
  },
  {
    q: "Tôi lỡ hủy tín chỉ nhầm người thụ hưởng hoặc sai số lượng thì có hoàn tác được không?",
    a: [
      "Không. Hủy tín chỉ là giao dịch vĩnh viễn trên blockchain. Hợp đồng không có hàm hoàn tác chứng nhận hủy hay phục hồi số sê-ri đã hủy. Bạn cần kiểm tra kỹ tóm tắt số lượng, lô NFT, người thụ hưởng và lý do trước khi ký trong MetaMask.",
    ],
  },
  {
    q: "Làm thế nào để tự kiểm chứng chứng nhận hủy không phụ thuộc vào máy chủ web?",
    a: [
      "Mỗi chứng nhận hủy trên trang web tương ứng với sự kiện CreditRetired trên hợp đồng CarbonCreditNFT. Bạn có thể gọi hàm getCertificate(certificateId) trực tiếp trên hợp đồng để đối chiếu mã lô, dãy sê-ri, số lượng, ví hủy, người thụ hưởng, lý do và thời điểm.",
      "Với báo cáo thẩm định, bạn có thể tải tệp về và tự tính mã băm keccak256 để so với trường documentHash của lô.",
    ],
  },
  {
    q: "Dữ liệu trên Dashboard bù trừ phát thải có được ghi lên blockchain không?",
    a: [
      "Không. Phần phát thải và hạn ngạch do doanh nghiệp tự khai báo trên trang Dashboard chỉ được lưu trong cơ sở dữ liệu của backend để phục vụ so sánh mô phỏng. Người biết địa chỉ ví vẫn đọc được số liệu tự khai này qua API công khai mà không cần đăng nhập; phần tín chỉ đã hủy lấy từ chứng nhận trên blockchain.",
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="info-page">
      <header className="info-hero">
        <div className="container">
          <div className="eyebrow">Hỗ trợ tra cứu</div>
          <h1>Câu hỏi thường gặp</h1>
          <p>
            Tổng hợp câu hỏi phổ biến về cách sử dụng Carbon Registry, tra cứu số sê-ri, ví MetaMask, pool PCC và
            chứng nhận hủy.
          </p>
        </div>
      </header>

      <div className="info-body">
        <div className="container">
          <div className="faq-list">
            {FAQS.map((item, idx) => (
              <details key={idx} className="faq-item" open={idx === 0}>
                <summary>{item.q}</summary>
                <div className="faq-answer">
                  {item.a.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>

          <div className="prose-block mt-5">
            <p className="muted small">
              Cần tìm hiểu sâu hơn? Xem <Link href="/process">Quy trình và tiêu chuẩn</Link>,{" "}
              <Link href="/policies/issuance">Chính sách phát hành tín chỉ</Link>,{" "}
              <Link href="/policies/retirement">Chính sách hủy tín chỉ</Link>,{" "}
              <Link href="/policies/privacy">Chính sách quyền riêng tư</Link> hoặc{" "}
              <Link href="/policies/terms">Điều khoản sử dụng</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
