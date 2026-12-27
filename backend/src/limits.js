const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { HttpError } = require("./errors");

/**
 * Giới hạn tần suất theo tầng: IP cho người chưa đăng nhập, địa chỉ ví cho người đã đăng nhập.
 * Bộ đếm nằm trong RAM nên đúng với một tiến trình; chạy nhiều máy chủ thì đổi sang kho Redis.
 */
function limiter(windowMs, limit, { byWallet = false, skip } = {}) {
  return rateLimit({
    windowMs,
    limit,
    skip,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => (byWallet && req.user ? req.user.address : ipKeyGenerator(req.ip || "")),
    handler: (_req, _res, next) => next(new HttpError(429, "Quá nhiều yêu cầu, vui lòng thử lại sau")),
  });
}

/** Giới hạn số yêu cầu đang giữ tài nguyên cùng lúc: toàn máy chủ và mỗi ví một lượt. */
function concurrencyLimit(max) {
  let active = 0;
  const wallets = new Set();
  return (req, res, next) => {
    const key = req.user.address;
    if (wallets.has(key)) return next(new HttpError(429, "Đang có một lượt tải tệp khác của ví này"));
    if (active >= max) {
      res.set("Retry-After", "10");
      return next(new HttpError(503, "Máy chủ đang bận nhận tệp, vui lòng thử lại sau ít giây"));
    }
    active++;
    wallets.add(key);
    // 'close' phát cả khi trả lời xong lẫn khi khách ngắt kết nối giữa chừng
    res.once("close", () => {
      active--;
      wallets.delete(key);
    });
    next();
  };
}

module.exports = { limiter, concurrencyLimit };
