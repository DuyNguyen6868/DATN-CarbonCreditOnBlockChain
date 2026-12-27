import { NextResponse } from "next/server";

const dev = process.env.NODE_ENV !== "production";
const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const apiOrigin = /^https?:\/\//.test(apiUrl) ? new URL(apiUrl).origin : "";

/**
 * Content-Security-Policy với nonce mới cho mỗi yêu cầu: trình duyệt chỉ chạy script do máy chủ này gắn nonce,
 * nên đoạn mã bị chèn vào trang không chạy được. Kiểu inline được phép vì React dùng thuộc tính style.
 */
export function proxy(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${apiOrigin}${dev ? " ws:" : ""}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp); // Next.js đọc nonce từ đây để gắn vào các thẻ script của nó
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = { matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)" }] };
