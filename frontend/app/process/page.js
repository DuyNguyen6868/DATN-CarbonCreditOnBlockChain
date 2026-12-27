import Link from "next/link";
import { FlowSteps } from "@/components/RoleGuide";

export const metadata = {
  title: "Quy trình và tiêu chuẩn",
  description: "Sáu bước vòng đời tín chỉ các-bon, trách nhiệm từng bên và phân bổ dữ liệu giữa CSDL và blockchain.",
};

const STEP_DETAILS = [
  ["1. Đăng ký dự án", "Off-chain", "Chủ dự án", "Khai báo thông tin dự án theo CAD Trust V2.0 và có thể gắn hồ sơ PDD. Chủ dự án tự nhập tên tổ chức thẩm định và ngày thẩm định của PDD; hệ thống chỉ kiểm tra tệp đã được tải lên, không xác nhận PDD đã thật sự được thẩm định. Backend giữ mã dự án duy nhất và ngăn chủ dự án tự đổi trạng thái dự án."],
  ["2. Gửi yêu cầu cấp", "Off-chain", "Chủ dự án", "Tải báo cáo giám sát lên máy chủ (tính mã băm keccak256) và gửi yêu cầu cấp ở trạng thái SUBMITTED với vintage và số lượng nguyên dương."],
  ["3. Thẩm định hồ sơ", "Off-chain", "VVB", "VVB kiểm tra báo cáo ngoài hệ thống, sau đó từ chối (REJECTED) kèm lý do hoặc tải báo cáo thẩm định lên và phê duyệt (APPROVED). Backend kiểm tra mã băm báo cáo chưa từng dùng và đề xuất sê-ri đầu."],
  ["4. Phát hành lô NFT", "On-chain", "Cơ quan quản lý", "Cơ quan quản lý kiểm tra tham số rồi ký hàm mintBatch bằng MetaMask. Hợp đồng CarbonCreditNFT kiểm tra ISSUER_ROLE, hạn mức ngày, mã băm chưa dùng và dãy sê-ri không chồng lấn rồi tạo NFT ERC-721."],
  ["5. Lưu thông qua pool", "On-chain", "Chủ sở hữu tín chỉ", "Hợp đồng cho phép chuyển nguyên lô NFT (nhưng giao diện web hiện chưa có biểu mẫu cho thao tác này) hoặc nạp lô vào CarbonPool để nhận token PCC (1 PCC = 1 tCO₂e). NFT bị khóa trong pool; người giữ đủ PCC có thể đổi lại cả lô (redeem)."],
  ["6. Hủy và tra cứu", "On-chain & công khai", "Doanh nghiệp / công chúng", "Người giữ NFT hoặc PCC gọi retire để hủy vĩnh viễn và tạo chứng nhận công khai ghi rõ dãy sê-ri, người thụ hưởng và lý do. Bộ đồng bộ sự kiện cập nhật CSDL; mọi người đều tra cứu công khai."],
];

const DATA_MAP = [
  ["Quyền sở hữu lô NFT, số dư token PCC", "Blockchain", "Là dữ liệu gốc khi hai phía lệch nhau; bên thứ ba kiểm tra trực tiếp được."],
  ["Thông tin lô: mã dự án, vintage, dãy sê-ri, số lượng, số đã hủy, mã băm báo cáo thẩm định", "Blockchain", "Hợp đồng cần các giá trị này để tự chặn phát hành kép và gắn lô với báo cáo."],
  ["Chứng nhận hủy (dãy sê-ri, người thụ hưởng, lý do, ví hủy, thời điểm)", "Blockchain", "Bằng chứng hủy công khai, không ai sửa hay xóa được."],
  ["Thông tin dự án, vị trí, các bên liên quan", "CSDL off-chain", "Nhiều trường mô tả, cần sửa khi thông tin dự án thay đổi, phục vụ xuất dữ liệu CAD Trust V2.0."],
  ["Tệp PDD, báo cáo giám sát, báo cáo thẩm định", "Kho tệp off-chain", "Dung lượng lớn; chỉ lưu mã băm keccak256 trên chuỗi để đối chiếu."],
  ["Tài khoản, vai trò off-chain, yêu cầu cấp, kết quả thẩm định", "CSDL off-chain", "Thuộc quy trình tiền phát hành, còn có thể từ chối hoặc gửi lại."],
  ["Khai báo phát thải và hạn ngạch của doanh nghiệp", "CSDL off-chain", "Dữ liệu mô phỏng riêng phục vụ dashboard so sánh bù trừ."],
  ["Bản sao đợt cấp, khối tín chỉ (units) và chứng nhận hủy", "CSDL off-chain (đồng bộ)", "Do tiến trình đồng bộ sự kiện ghi từ sự kiện CreditMinted, Transfer, CreditRetired để truy vấn nhanh."],
];

export default function ProcessPage() {
  return (
    <div className="info-page">
      <header className="info-hero">
        <div className="container">
          <div className="eyebrow">Quy trình và tiêu chuẩn</div>
          <h1>Quy trình và tiêu chuẩn</h1>
          <p>
            Vòng đời tín chỉ các-bon gồm sáu bước tách bạch phần xử lý off-chain và phần ghi nhận on-chain, tham chiếu
            mô hình dữ liệu CAD Trust V2.0 và các nguyên tắc định danh bằng dãy sê-ri.
          </p>
        </div>
      </header>

      <div className="info-body">
        <div className="container">
          <section className="info-section">
            <h2>1. Tổng quan sáu bước</h2>
            <p className="prose-block">
              Điểm chuyển giao giữa cơ sở dữ liệu off-chain và blockchain nằm ở bước 4 (phát hành lô NFT bằng{" "}
              <code>mintBatch</code>). Trước bước này, dữ liệu chỉ nằm trong cơ sở dữ liệu của backend; từ bước 4 trở
              đi, quyền sở hữu và trạng thái hủy lấy dữ liệu on-chain làm gốc.
            </p>
            <div className="mt-4">
              <FlowSteps />
            </div>
          </section>

          <section className="info-section">
            <h2>2. Trách nhiệm từng bên theo từng bước</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="col-text">Bước</th>
                    <th>Môi trường</th>
                    <th className="col-text">Bên thực hiện</th>
                    <th className="col-text">Nội dung xử lý</th>
                  </tr>
                </thead>
                <tbody>
                  {STEP_DETAILS.map(([step, env, who, detail]) => (
                    <tr key={step}>
                      <td className="strong col-text">{step}</td>
                      <td className="nowrap">{env}</td>
                      <td className="col-text">{who}</td>
                      <td className="col-text">{detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="info-section">
            <h2>3. Phân bổ dữ liệu giữa CSDL và blockchain</h2>
            <p className="prose-block">
              Hệ thống không ghi toàn bộ dữ liệu lên blockchain mà phân bổ theo chi phí, khả năng kiểm chứng công khai
              và nhu cầu chỉnh sửa hồ sơ. Khi bản sao trong CSDL khác với dữ liệu trên chuỗi, trạng thái trên hợp đồng
              thông minh là căn cứ gốc.
            </p>
            <div className="table-wrap mt-3">
              <table>
                <thead>
                  <tr>
                    <th className="col-text">Loại dữ liệu</th>
                    <th className="col-text">Nơi lưu trữ</th>
                    <th className="col-text">Lý do phân bổ</th>
                  </tr>
                </thead>
                <tbody>
                  {DATA_MAP.map(([name, where, reason]) => (
                    <tr key={name}>
                      <td className="strong col-text">{name}</td>
                      <td className="col-text nowrap">{where}</td>
                      <td className="col-text">{reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="info-section">
            <h2>4. Tiêu chuẩn và khung quy định tham khảo</h2>
            <div className="prose-block">
              <p>
                Cấu trúc bảng dự án, vị trí, các bên liên quan, thẩm định thiết kế, thẩm định kết quả, đợt cấp và khối
                tín chỉ trong CSDL được rút gọn từ mô hình dữ liệu <strong>CAD Trust V2.0</strong>. Đồ án cũng tham
                khảo quy trình trong chương trình <strong>VCS (Verra)</strong>, bộ tiêu chuẩn{" "}
                <strong>ISO 14064-2 / 14064-3</strong> cho đo đạc và thẩm định, cùng các văn bản trong nước gồm{" "}
                <strong>Quyết định 232/QĐ-TTg</strong>, <strong>Nghị định 06/2022/NĐ-CP</strong> (sửa đổi bởi{" "}
                <strong>119/2025/NĐ-CP</strong>, <strong>83/2026/NĐ-CP</strong>, <strong>112/2026/NĐ-CP</strong> và{" "}
                <strong>396/2026/NĐ-CP</strong>), <strong>Nghị định 29/2026/NĐ-CP</strong> và{" "}
                <strong>Thông tư 11/2026/TT-BNNMT</strong>, và cơ chế <strong>Điều 6 Thỏa thuận Paris</strong>.
              </p>
              <p>
                Đây là tài liệu tham khảo học thuật để thiết kế nguyên mẫu. Hệ thống không khẳng định đạt chứng nhận hay
                tuân thủ chính thức các tiêu chuẩn và văn bản pháp luật nêu trên. Xem chi tiết tại{" "}
                <Link href="/policies/issuance">Chính sách phát hành tín chỉ</Link> và{" "}
                <Link href="/policies/retirement">Chính sách hủy tín chỉ</Link>.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
