import { keccak256 } from "ethers";
import { documentUrl } from "./api";

/** Chỉ trả về liên kết http/https; javascript:, data: và chuỗi hỏng trả về null để không đặt vào href. */
export function safeHref(url) {
  try {
    const u = new URL(url);
    return ["http:", "https:"].includes(u.protocol) ? u.href : null;
  } catch {
    return null;
  }
}

/**
 * Tải tệp gốc và băm lại ngay trên trình duyệt, so với mã băm sắp ghi lên chuỗi. Người ký không phải tin
 * vào con số do máy chủ hiển thị (bài học từ các vụ ký mù).
 */
export async function verifyDocument(hash) {
  const res = await fetch(documentUrl(hash), { credentials: "include" });
  if (!res.ok) throw new Error("Không tải được báo cáo thẩm định để đối chiếu mã băm");
  const actual = keccak256(new Uint8Array(await res.arrayBuffer()));
  if (actual.toLowerCase() !== String(hash).toLowerCase())
    throw new Error(`Nội dung báo cáo thẩm định không khớp mã băm (tệp có mã ${actual}). Không được ký giao dịch này.`);
}
