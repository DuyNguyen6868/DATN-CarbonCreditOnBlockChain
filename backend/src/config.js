require("dotenv").config();

// Các chuỗi bí mật từng xuất hiện trong repo: ai cũng biết, không được dùng để ký phiên đăng nhập.
const KNOWN_SECRETS = ["dev-secret-change-me", "doi-chuoi-bi-mat-nay"];
const MIN_SECRET_LENGTH = 32;

const list = (v) =>
  (v || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function int(env, name, fallback) {
  if (env[name] === undefined || env[name] === "") return fallback;
  const n = Number(env[name]);
  if (!Number.isInteger(n) || n < 0) throw new Error(`Cấu hình sai: ${name} phải là số nguyên không âm`);
  return n;
}

const originOf = (url) => new URL(url).origin;

/** Giá trị mặc định, dùng chung cho server và kiểm thử. */
const DEFAULTS = {
  production: false,
  port: 4000,
  jwtSecret: "",
  chainId: 31337,
  adminAddresses: [],
  uploadDir: "uploads",
  corsOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],
  publicBaseUrl: "http://localhost:4000",
  trustProxy: false,
  sessionTtlSeconds: 2 * 60 * 60,
  nonceTtlSeconds: 5 * 60,
  // Ngưỡng chống lạm dụng. Mỗi tầng bảo vệ một loại tài nguyên khác nhau.
  limits: {
    generalPerMinute: 300, // mọi yêu cầu, theo IP
    loginPerMinute: 10, // mỗi endpoint /auth/nonce và /auth/login, theo IP
    writePerMinute: 30, // POST/PUT/PATCH/DELETE, theo ví (hoặc IP nếu chưa đăng nhập)
    uploadPerTenMinutes: 10, // tải tệp, theo ví
    uploadPerDay: 30, // tải tệp, theo ví, đếm trong CSDL nên khởi động lại không mất
    concurrentUploads: 5, // số lượt tải đang giữ RAM cùng lúc trên toàn máy chủ
    uploadBytes: 20 * 1024 * 1024,
  },
};

/** Đọc cấu hình từ biến môi trường; production mà thiếu cấu hình bảo mật thì từ chối khởi động. */
function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  const errors = [];

  let jwtSecret = env.JWT_SECRET || "";
  const weak = jwtSecret.length < MIN_SECRET_LENGTH || KNOWN_SECRETS.includes(jwtSecret);
  if (weak && production)
    errors.push(`JWT_SECRET phải là chuỗi ngẫu nhiên dài ít nhất ${MIN_SECRET_LENGTH} ký tự (openssl rand -hex 32)`);
  else if (weak) {
    // Môi trường phát triển: sinh khóa tạm thay cho chuỗi mặc định ai cũng biết; khởi động lại thì phải đăng nhập lại.
    jwtSecret = require("crypto").randomBytes(32).toString("hex");
    console.warn("JWT_SECRET thiếu hoặc yếu: dùng khóa ngẫu nhiên cho lần chạy này.");
  }

  const port = int(env, "PORT", DEFAULTS.port);
  const publicBaseUrl = (env.PUBLIC_BASE_URL || (production ? "" : `http://localhost:${port}`)).replace(/\/+$/, "");
  if (production && !publicBaseUrl.startsWith("https://") && env.ALLOW_INSECURE_HTTP !== "true")
    errors.push("PUBLIC_BASE_URL phải là địa chỉ https:// của hệ thống");
  if (production && !env.DATABASE_URL) errors.push("Thiếu DATABASE_URL");
  if (production && env.DATABASE_URL === "memory") errors.push("DATABASE_URL=memory chỉ dùng để chạy thử");
  if (errors.length) throw new Error(`Cấu hình không an toàn, máy chủ không khởi động:\n- ${errors.join("\n- ")}`);

  const corsOrigins = list(env.CORS_ORIGINS).map(originOf);
  const L = DEFAULTS.limits;
  return {
    ...DEFAULTS,
    production,
    port,
    databaseUrl: env.DATABASE_URL || "postgres://carbon:carbon@localhost:5432/carbon",
    jwtSecret,
    // Cookie Secure bắt buộc khi địa chỉ công khai là https
    secureCookies: publicBaseUrl.startsWith("https://"),
    rpcUrl: env.RPC_URL || "http://127.0.0.1:8545",
    // Ví được tự động gán vai trò ADMIN khi đăng nhập lần đầu (cơ quan quản lý), phân tách bằng dấu phẩy.
    adminAddresses: list(env.ADMIN_ADDRESSES).map((a) => a.toLowerCase()),
    uploadDir: env.UPLOAD_DIR || DEFAULTS.uploadDir,
    corsOrigins: corsOrigins.length ? corsOrigins : production ? [originOf(publicBaseUrl)] : DEFAULTS.corsOrigins,
    publicBaseUrl,
    // Số lớp proxy đứng trước (Nginx = 1, Cloudflare + Nginx = 2). Đặt sai thì IP của người dùng bị giả được.
    trustProxy: int(env, "TRUST_PROXY", 0) || false,
    runMigrations: env.RUN_MIGRATIONS !== "false",
    indexerIntervalMs: int(env, "INDEXER_INTERVAL_MS", 5000),
    indexerConfirmations: int(env, "INDEXER_CONFIRMATIONS", production ? 5 : 0),
    limits: {
      ...L,
      generalPerMinute: int(env, "RATE_GENERAL_PER_MINUTE", L.generalPerMinute),
      loginPerMinute: int(env, "RATE_LOGIN_PER_MINUTE", L.loginPerMinute),
      writePerMinute: int(env, "RATE_WRITE_PER_MINUTE", L.writePerMinute),
      uploadPerTenMinutes: int(env, "RATE_UPLOAD_PER_10_MINUTES", L.uploadPerTenMinutes),
      uploadPerDay: int(env, "UPLOADS_PER_DAY", L.uploadPerDay),
    },
  };
}

module.exports = { loadConfig, DEFAULTS };
