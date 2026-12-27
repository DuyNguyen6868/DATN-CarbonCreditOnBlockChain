const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" }, // chống clickjacking trên trình duyệt cũ; bản mới dùng frame-ancestors
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "standalone", // gói chạy tối thiểu cho Docker (deploy/)
  images: { unoptimized: true },
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
};
