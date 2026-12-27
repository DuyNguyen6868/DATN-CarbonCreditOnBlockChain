export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Sự kiện phát ra khi máy chủ báo phiên đã hết hạn hoặc bị thu hồi. */
export const SIGNED_OUT = "carbon:signed-out";

/**
 * Gọi API backend. Phiên đăng nhập nằm trong cookie HttpOnly do backend đặt, JavaScript không đọc được,
 * nên mã độc chèn vào trang (XSS) không lấy được phiên. Ném Error với thông báo tiếng Việt từ server.
 */
export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body: payload, credentials: "include" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/")) window.dispatchEvent(new Event(SIGNED_OUT));
    throw new Error(data.error || `Lỗi ${res.status}`);
  }
  return data;
}

export async function uploadFile(file) {
  const form = new FormData();
  form.append("file", file);
  return api("/documents", { method: "POST", form });
}

export const documentUrl = (hash) => `${API_BASE}/documents/${hash}?download`;
