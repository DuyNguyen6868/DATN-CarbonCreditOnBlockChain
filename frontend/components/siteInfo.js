/**
 * Thông tin chung của hệ thống Carbon Registry.
 * Đặt tại một tệp duy nhất để sau này chỉ cần đổi một chỗ.
 * Mục nào chưa có thông tin chính thức thì để chuỗi rỗng và không hiển thị trên giao diện.
 */

export const SITE_INFO = {
  name: "Carbon Registry",
  subtitle: "Sổ đăng ký tín chỉ các-bon",
  description:
    "Hệ thống quản lý và tra cứu công khai vòng đời tín chỉ các-bon trên blockchain, theo cấu trúc dữ liệu CAD Trust V2.0.",
  shortFooterNote: "Đồ án tốt nghiệp 2026.1 · dữ liệu theo CAD Trust V2.0",
  trialNotice:
    "Đây là hệ thống thử nghiệm của đồ án tốt nghiệp; tín chỉ trên hệ thống không có giá trị giao dịch hay giá trị pháp lý.",
  // Chưa có thông tin chính thức thì để trống và không hiển thị
  operator: "",
  contactEmail: "",
  contactPhone: "",
  contactAddress: "",
};

/** Liên kết các trang chính sách dùng chung cho menu, chân trang và trang chủ. */
export const POLICY_LINKS = [
  {
    href: "/policies/issuance",
    slug: "issuance",
    title: "Chính sách phát hành tín chỉ",
    desc: "Điều kiện cấp, vai trò VVB và cơ quan quản lý, dãy sê-ri",
  },
  {
    href: "/policies/retirement",
    slug: "retirement",
    title: "Chính sách hủy tín chỉ",
    desc: "Hủy vĩnh viễn, chứng nhận hủy và tra cứu công khai",
  },
  {
    href: "/policies/privacy",
    slug: "privacy",
    title: "Chính sách quyền riêng tư",
    desc: "Dữ liệu lưu trong CSDL, cookie phiên và dữ liệu công khai",
  },
  {
    href: "/policies/terms",
    slug: "terms",
    title: "Điều khoản sử dụng",
    desc: "Phạm vi thử nghiệm, trách nhiệm giữ khóa ví và giới hạn",
  },
];

/** Liên kết nhóm Sổ đăng ký dùng chung cho menu và chân trang. */
export const REGISTRY_LINKS = [
  {
    href: "/#du-an",
    title: "Danh sách dự án",
    desc: "Các dự án đã đăng ký, tiến độ phát hành và hủy tín chỉ",
  },
  {
    href: "/lookup",
    title: "Tra cứu sê-ri",
    desc: "Kiểm tra tín chỉ còn hiệu lực hay đã bị hủy trên chuỗi",
  },
];
