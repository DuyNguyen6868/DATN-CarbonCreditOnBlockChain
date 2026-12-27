"use client";
import Link from "next/link";
import { Icon } from "./ui";

// Quy trình sáu bước: tách rõ 3 bước off-chain (CSDL & thẩm định) và 3 bước on-chain (ghi trên hợp đồng).
const OFFCHAIN_STEPS = [
  [1, "Đăng ký dự án", "Chủ dự án · khai báo dự án, gắn PDD"],
  [2, "Gửi yêu cầu cấp", "Chủ dự án · kèm báo cáo giám sát"],
  [3, "Thẩm định", "VVB · phê duyệt hoặc từ chối"],
];

const ONCHAIN_STEPS = [
  [4, "Phát hành lô NFT", "Cơ quan quản lý · mintBatch, cấp sê-ri"],
  [5, "Giao dịch", "Chủ sở hữu · nạp pool nhận PCC, chuyển"],
  [6, "Hủy tín chỉ", "Doanh nghiệp · nhận chứng nhận, tra cứu"],
];

export function FlowSteps() {
  return (
    <div className="flow-groups">
      <div className="flow-group is-offchain">
        <div className="flow-group-head">
          <div>
            <b>Bước 1–3 · Hồ sơ & thẩm định</b>
            <span className="desc">Lưu trong CSDL backend</span>
          </div>
          <span className="tag">OFF-CHAIN</span>
        </div>
        <div className="flow-group-steps">
          {OFFCHAIN_STEPS.map(([n, title, who]) => (
            <div key={n} className="flow-step">
              <div className="n">{n}</div>
              <b>{title}</b>
              <div className="who">{who}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flow-bridge" aria-hidden="true">
        <Icon name="arrowRight" size={18} />
      </div>

      <div className="flow-group is-onchain">
        <div className="flow-group-head">
          <div>
            <b>Bước 4–6 · Phát hành, lưu thông & hủy</b>
            <span className="desc">Ghi lên blockchain, ký bằng MetaMask</span>
          </div>
          <span className="tag onchain">ON-CHAIN</span>
        </div>
        <div className="flow-group-steps">
          {ONCHAIN_STEPS.map(([n, title, who]) => (
            <div key={n} className="flow-step">
              <div className="n">{n}</div>
              <b>{title}</b>
              <div className="who">{who}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Hướng dẫn vai trò cho khách chưa đăng nhập: mỗi vai trò làm được gì, ở trang nào, và cách có vai trò đó.
const ROLES = [
  {
    name: "Chủ dự án",
    page: "Dự án của tôi",
    does: ["Đăng ký, sửa dự án", "Gắn hồ sơ thiết kế dự án (PDD)", "Gửi yêu cầu cấp tín chỉ kèm báo cáo giám sát"],
    how: 'Chọn "Chủ dự án" khi kết nối ví lần đầu',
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
    how: 'Chọn "Doanh nghiệp mua" khi kết nối ví lần đầu',
  },
];

export default function RoleGuide() {
  return (
    <>
      <div className="section-head">
        <div>
          <h2>Bắt đầu sử dụng</h2>
          <p className="desc">
            Không cần đăng nhập để xem dự án, <Link href="/lookup">tra cứu số sê-ri</Link> và chứng nhận hủy. Các chức năng
            còn lại cần bấm &ldquo;Kết nối MetaMask&rdquo;; menu sẽ hiện thêm trang tương ứng với vai trò của tài khoản.
          </p>
        </div>
      </div>
      <div className="roles">
        {ROLES.map((r) => (
          <div key={r.name} className="role">
            <b>{r.name}</b>
            <span className="role-page">Trang: {r.page}</span>
            <ul>
              {r.does.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <span className="role-how">{r.how}</span>
          </div>
        ))}
      </div>
    </>
  );
}
