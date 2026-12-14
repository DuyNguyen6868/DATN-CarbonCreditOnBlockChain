"use client";

// Hướng dẫn vai trò cho khách chưa đăng nhập: mỗi vai trò làm được gì, ở trang nào, và cách có vai trò đó.
const ROLES = [
  {
    name: "Chủ dự án",
    page: "Dự án của tôi",
    does: ["Đăng ký, sửa dự án", "Gắn hồ sơ thiết kế dự án (PDD)", "Gửi yêu cầu cấp tín chỉ kèm báo cáo giám sát"],
    how: "Chọn \"Chủ dự án\" khi kết nối ví lần đầu",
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
    how: "Chọn \"Doanh nghiệp mua\" khi kết nối ví lần đầu",
  },
];

export default function RoleGuide() {
  return (
    <section className="panel" style={{ marginTop: 16 }}>
      <h2 style={{ marginTop: 0 }}>Bắt đầu sử dụng</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Không cần đăng nhập để xem dự án, tra cứu số sê-ri và chứng nhận hủy. Các chức năng còn lại cần bấm "Kết nối
        MetaMask" trên thanh menu; menu sẽ hiện thêm trang tương ứng với vai trò của tài khoản.
      </p>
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
