"use client";
import Link from "next/link";

// Quy trình sáu bước của tín chỉ, từ đăng ký dự án tới hủy và tra cứu; nhãn on-chain/off-chain cho biết
// bước nào ghi lên hợp đồng (cần ký trong MetaMask) và bước nào chỉ ghi vào CSDL.
const FLOW = [
  ["Đăng ký dự án", "Chủ dự án", "Khai báo dự án, gắn PDD", false],
  ["Gửi yêu cầu cấp", "Chủ dự án", "Kèm báo cáo giám sát", false],
  ["Thẩm định", "VVB", "Phê duyệt hoặc từ chối", false],
  ["Phát hành lô NFT", "Cơ quan quản lý", "mintBatch, cấp dãy sê-ri", true],
  ["Giao dịch", "Chủ sở hữu", "Nạp pool nhận PCC, chuyển", true],
  ["Hủy tín chỉ", "Doanh nghiệp", "Nhận chứng nhận, tra cứu", true],
];

export function FlowSteps() {
  return (
    <div className="flow">
      {FLOW.map(([t, who, what, onchain], i) => (
        <div key={t} className="flow-step">
          <div className="n">{i + 1}</div>
          <b>{t}</b>
          <div className="who">
            {who} · {what}
          </div>
          <span className={`tag ${onchain ? "onchain" : ""}`}>{onchain ? "ON-CHAIN" : "OFF-CHAIN"}</span>
        </div>
      ))}
    </div>
  );
}

// Hướng dẫn vai trò cho khách chưa đăng nhập: mỗi vai trò làm được gì, ở trang nào, và cách có vai trò đó.
const ROLES = [
  {
    name: "Chủ dự án",
    page: "Dự án của tôi",
    does: ["Đăng ký, sửa dự án", "Gắn hồ sơ thiết kế dự án (PDD)", "Gửi yêu cầu cấp tín chỉ kèm báo cáo giám sát"],
    how: "Chọn \"Tôi là chủ dự án\" khi kết nối ví lần đầu",
  },
  {
    name: "VVB (tổ chức thẩm định)",
    page: "Thẩm định",
    does: ["Xem hồ sơ yêu cầu cấp", "Phê duyệt hoặc từ chối kèm ghi chú"],
    how: "Cơ quan quản lý cấp vai trò ở trang Quản trị",
  },
  {
    name: "Cơ quan quản lý",
    page: "Quản trị",
    does: ["Phát hành lô tín chỉ (ký bằng MetaMask)", "Phân quyền tài khoản", "Tạm dừng, tiếp tục hợp đồng"],
    how: "Ví được khai báo trong cấu hình hệ thống",
  },
  {
    name: "Doanh nghiệp mua",
    page: "Ví tín chỉ, Dashboard",
    does: ["Nhận, chuyển token PCC", "Hủy tín chỉ để bù trừ, nhận chứng nhận", "Theo dõi phát thải và hạn ngạch"],
    how: "Chọn \"Tôi là doanh nghiệp mua\" khi kết nối ví lần đầu",
  },
];

export default function RoleGuide() {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>Bắt đầu sử dụng</h2>
          <p className="desc">
            Không cần đăng nhập để xem dự án, <Link href="/lookup">tra cứu số sê-ri</Link> và chứng nhận hủy. Các chức năng
            còn lại cần bấm "Kết nối MetaMask"; menu sẽ hiện thêm trang tương ứng với vai trò của tài khoản.
          </p>
        </div>
      </div>
      <div className="roles">
        {ROLES.map((r) => (
          <div key={r.name} className="role">
            <b>{r.name}</b>
            <span className="muted">Trang: {r.page}</span>
            <ul>
              {r.does.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <span className="muted role-how">{r.how}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
