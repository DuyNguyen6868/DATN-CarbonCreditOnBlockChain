"use client";
import Link from "next/link";
import { Icon } from "@/components/ui";

export default function GlobalError({ error, reset }) {
  return (
    <div className="state-page" role="alert">
      <div className="state-code error">Lỗi</div>
      <h1>Đã xảy ra lỗi khi hiển thị trang</h1>
      <p className="muted">
        Ứng dụng gặp sự cố ngoài dự kiến. Bạn có thể thử tải lại trang hoặc quay về trang chủ.
      </p>
      <div className="state-actions">
        <button type="button" onClick={() => reset()}>
          <Icon name="refresh" size={16} />
          Thử lại
        </button>
        <Link href="/" className="button ghost">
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
