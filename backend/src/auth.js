const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { ethers } = require("ethers");
const { unauthorized, forbidden, ah } = require("./errors");

const ISSUER = "datn-carbon-registry";
const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * Thông điệp đăng nhập theo EIP-4361 (Sign-In with Ethereum). Tên miền, chainId và thời hạn nằm trong nội dung ký,
 * nên chữ ký lấy được ở trang giả mạo không dùng lại được ở đây và MetaMask cảnh báo khi tên miền không khớp.
 * EIP-4361 chỉ cho phép ký tự ASCII ở dòng mô tả.
 */
function loginMessage({ origin, address, chainId, nonce, issuedAt, expiresAt }) {
  return [
    `${new URL(origin).host} wants you to sign in with your Ethereum account:`,
    ethers.getAddress(address),
    "",
    "Dang nhap He thong quan ly tin chi cac-bon. Thao tac nay khong tao giao dich va khong mat phi.",
    "",
    `URI: ${origin}`,
    "Version: 1",
    `Chain ID: ${chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt.toISOString()}`,
    `Expiration Time: ${expiresAt.toISOString()}`,
  ].join("\n");
}

const newNonce = () => crypto.randomBytes(16).toString("hex");

function verifySignature(address, message, signature) {
  try {
    return ethers.verifyMessage(message, signature).toLowerCase() === address.toLowerCase();
  } catch {
    return false;
  }
}

/** Token chỉ chứa địa chỉ ví và phiên bản phiên; vai trò luôn đọc từ CSDL nên thu hồi có hiệu lực ngay. */
function signToken(user, config) {
  return jwt.sign({ sub: user.wallet_address, ver: user.token_version }, config.jwtSecret, {
    algorithm: "HS256",
    issuer: ISSUER,
    expiresIn: config.sessionTtlSeconds,
  });
}

// Tiền tố __Host- buộc trình duyệt chỉ nhận cookie có Secure, Path=/ và không gắn Domain.
const cookieName = (config) => (config.secureCookies ? "__Host-carbon_session" : "carbon_session");
const cookieOptions = (config) => ({ httpOnly: true, sameSite: "strict", secure: Boolean(config.secureCookies), path: "/" });

function setSession(res, token, config) {
  res.cookie(cookieName(config), token, { ...cookieOptions(config), maxAge: config.sessionTtlSeconds * 1000 });
}
const clearSession = (res, config) => res.clearCookie(cookieName(config), cookieOptions(config));

function readCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

/**
 * Chống CSRF: yêu cầu thay đổi dữ liệu có Origin lạ thì bị từ chối; phiên bằng cookie còn bắt buộc phải có Origin.
 * Script gọi API bằng Bearer không đi qua trình duyệt nên không cần Origin.
 */
function originGuard(config) {
  return (req, _res, next) => {
    if (SAFE_METHODS.includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin ? !config.corsOrigins.includes(origin) : readCookie(req, cookieName(config)) !== null)
      return next(forbidden("Yêu cầu đến từ trang web không được phép"));
    next();
  };
}

/** Gắn req.user nếu phiên hợp lệ (Bearer cho script, cookie HttpOnly cho trình duyệt). */
function authMiddleware({ db, config }) {
  return ah(async (req, _res, next) => {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : readCookie(req, cookieName(config));
    if (!token) return next();
    let p;
    try {
      p = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"], issuer: ISSUER });
    } catch {
      return next(); // token sai hoặc hết hạn: coi như chưa đăng nhập
    }
    const user = await db.one("SELECT wallet_address, role, token_version FROM app_users WHERE wallet_address = $1", [
      String(p.sub),
    ]);
    if (user && user.token_version === p.ver) req.user = { address: user.wallet_address, role: user.role };
    next();
  });
}

const requireAuth = (req, _res, next) => (req.user ? next() : next(unauthorized()));

const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden(`Cần vai trò: ${roles.join(" hoặc ")}`));
    next();
  };

module.exports = {
  loginMessage,
  newNonce,
  verifySignature,
  signToken,
  setSession,
  clearSession,
  originGuard,
  authMiddleware,
  requireAuth,
  requireRole,
};
