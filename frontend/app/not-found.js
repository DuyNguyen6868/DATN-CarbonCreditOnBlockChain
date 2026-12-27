import Link from "next/link";
import { Icon } from "@/components/ui";

export const metadata = {
  title: "Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <div className="state-page">
      <div className="state-code">404</div>
      <h1>Không tìm thấy trang bạn yêu cầu</h1>
      <p className="muted">
        Đường dẫn có thể đã thay đổi, không tồn tại hoặc mã chính sách không hợp lệ. Bạn có thể quay về trang chủ để
        xem danh sách dự án hoặc chuyển sang trang tra cứu số sê-ri.
      </p>
      <div className="state-actions">
        <Link href="/" className="button">
          Về trang chủ
        </Link>
        <Link href="/lookup" className="button ghost">
          <Icon name="search" size={16} />
          Tra cứu sê-ri
        </Link>
      </div>
    </div>
  );
}
