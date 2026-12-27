import Link from "next/link";
import { Notice } from "@/components/ui";
import { SITE_INFO } from "@/components/siteInfo";

export const metadata = {
  title: "Giới thiệu hệ thống",
  description: "Mục đích, phạm vi đồ án tốt nghiệp, các bên tham gia, công nghệ và nguồn ảnh của Carbon Registry.",
};

const ROLES = [
  ["Chủ dự án", "PROJECT_OWNER", "Không (chủ sở hữu NFT)", "Đăng ký dự án, gắn PDD, gửi yêu cầu cấp tín chỉ kèm báo cáo giám sát, nhận lô NFT, nạp pool hoặc chuyển nhượng."],
  ["Tổ chức thẩm định độc lập (VVB)", "VERIFIER", "Không", "Xem hồ sơ yêu cầu cấp, tải báo cáo thẩm định, phê duyệt hoặc từ chối kèm ghi chú."],
  ["Cơ quan quản lý", "ADMIN", "DEFAULT_ADMIN_ROLE, ISSUER_ROLE, PAUSER_ROLE (khởi tạo)", "Kiểm tra tham số, ký phát hành lô NFT (mintBatch), phân quyền tài khoản, đổi trạng thái dự án và tạm dừng hợp đồng khi có sự cố."],
  ["Doanh nghiệp mua", "BUYER", "Không (chủ sở hữu NFT hoặc PCC)", "Nhận và chuyển token PCC, hủy tín chỉ để bù trừ phát thải, theo dõi dashboard phát thải và hạn ngạch."],
  ["Người xem công khai", "Không đăng nhập", "Không", "Xem danh sách dự án, chi tiết dự án, tra cứu số sê-ri, xem chứng nhận hủy và tải hồ sơ đối chiếu mã băm."],
];

const TECH = [
  ["Hợp đồng thông minh", "Solidity ^0.8.24, OpenZeppelin (ERC-721 URIStorage, ERC-20, AccessControlDefaultAdminRules, Pausable, ReentrancyGuard), Hardhat."],
  ["Backend & CSDL", "Node.js, Express REST API, PostgreSQL (lược đồ tham chiếu CAD Trust V2.0), tiến trình đồng bộ sự kiện từ blockchain."],
  ["Frontend", "Next.js 16 (App Router, JavaScript), React 19, ethers.js 6, CSS thuần, phông Be Vietnam Pro tự lưu trữ qua next/font/google."],
  ["Xác thực", "Đăng nhập bằng chữ ký ví MetaMask theo chuẩn EIP-4361; phiên giữ trong cookie HttpOnly."],
];

export default function AboutPage() {
  return (
    <div className="info-page">
      <header className="info-hero">
        <div className="container">
          <div className="eyebrow">Giới thiệu</div>
          <h1>Giới thiệu hệ thống</h1>
          <p>
            Carbon Registry là nguyên mẫu sổ đăng ký và quản lý vòng đời tín chỉ các-bon trên blockchain, được thực
            hiện trong khuôn khổ đồ án tốt nghiệp 2026.1.
          </p>
        </div>
      </header>

      <div className="info-body">
        <div className="container">
          <div className="mb-4">
            <Notice tone="warn">{SITE_INFO.trialNotice}</Notice>
          </div>

          <section className="info-section">
            <h2>1. Mục đích xây dựng</h2>
            <div className="prose-block">
              <p>
                Một tín chỉ các-bon đại diện cho một tấn khí CO₂ tương đương (1 tCO₂e) đã được giảm phát thải hoặc loại
                bỏ khỏi khí quyển. Trong thực tế, việc kiểm tra một số sê-ri tín chỉ có bị phát hành trùng, bán trùng
                hay đã bị hủy hay chưa thường khó khăn với bên mua và công chúng khi dữ liệu chỉ nằm trong hệ thống tập
                trung.
              </p>
              <p>
                Đồ án xây dựng một nguyên mẫu kết hợp cơ sở dữ liệu quan hệ (lưu hồ sơ dự án, quy trình thẩm định theo
                mô hình CAD Trust V2.0) và hợp đồng thông minh trên Ethereum (ghi phát hành, chuyển nhượng và hủy tín
                chỉ). Nhờ đó, ràng buộc về số sê-ri duy nhất và việc hủy vĩnh viễn được hợp đồng thông minh tự động kiểm
                tra, còn bất kỳ ai cũng tra cứu và tự đối chiếu được.
              </p>
            </div>
          </section>

          <section className="info-section">
            <h2>2. Phạm vi đồ án</h2>
            <div className="prose-block">
              <p>Phạm vi nghiên cứu và cài đặt có bốn giới hạn rõ ràng:</p>
              <ul>
                <li>
                  Hệ thống là nguyên mẫu thử nghiệm (chạy trên mạng Hardhat cục bộ hoặc testnet Sepolia); dữ liệu dự án,
                  báo cáo và số liệu phát thải là dữ liệu mô phỏng, tín chỉ không có giá trị giao dịch hay giá trị pháp
                  lý.
                </li>
                <li>
                  Đồ án không xây dựng lớp thu thập dữ liệu MRV tự động (như cảm biến IoT hay ảnh viễn thám), không kết
                  nối với Hệ thống đăng ký quốc gia về hạn ngạch và tín chỉ các-bon hay Verra Registry, và không thay
                  thế hoạt động thẩm định thực tế của VVB.
                </li>
                <li>
                  Cơ chế chống tính toán kép chỉ có hiệu lực bên trong phạm vi Carbon Registry; hệ thống không tự phát
                  hiện việc một dự án đăng ký trùng ở một sổ đăng ký bên ngoài.
                </li>
                <li>
                  Đồ án không cài đặt các nghiệp vụ riêng của thị trường tuân thủ như phân bổ, vay mượn và chuyển giao
                  hạn ngạch nhà nước.
                </li>
              </ul>
            </div>
          </section>

          <section className="info-section">
            <h2>3. Các bên tham gia</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="col-text">Vai trò</th>
                    <th>Mã off-chain</th>
                    <th className="col-text">Quyền trên hợp đồng</th>
                    <th className="col-text">Nhiệm vụ chính</th>
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map(([name, off, on, desc]) => (
                    <tr key={name}>
                      <td className="strong col-text">{name}</td>
                      <td className="mono">{off}</td>
                      <td className="col-text">{on}</td>
                      <td className="col-text">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="info-section">
            <h2>4. Công nghệ sử dụng</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="col-text">Thành phần</th>
                    <th className="col-text">Công nghệ chính</th>
                  </tr>
                </thead>
                <tbody>
                  {TECH.map(([part, detail]) => (
                    <tr key={part}>
                      <td className="strong col-text">{part}</td>
                      <td className="col-text">{detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="info-section">
            <h2>5. Nguồn video và ảnh nền trang chủ</h2>
            <div className="prose-block">
              <p>
                Trang chủ sử dụng video nền thiên nhiên <em>Aerial View of Verdant Vietnamese Jungle</em> (tệp{" "}
                <code>hero.mp4</code>) và ảnh chờ lấy từ khung hình đầu (<code>hero-1.jpg</code>), tác giả{" "}
                <strong>Sergey Guk</strong> trên Pexels, theo giấy phép{" "}
                <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">
                  Pexels License
                </a>
                . Nguồn gốc:{" "}
                <a
                  href="https://www.pexels.com/video/aerial-view-of-verdant-vietnamese-jungle-30575025/"
                  target="_blank"
                  rel="noreferrer"
                >
                  pexels.com/video/aerial-view-of-verdant-vietnamese-jungle-30575025
                </a>
                . Bản dùng trên trang đã được cắt còn 12 giây, bỏ tiếng và nén lại để lặp liền mạch.
              </p>
              <p>
                Bạn có thể xem tiếp <Link href="/process">Quy trình và tiêu chuẩn</Link> hoặc{" "}
                <Link href="/policies/terms">Điều khoản sử dụng</Link>.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
