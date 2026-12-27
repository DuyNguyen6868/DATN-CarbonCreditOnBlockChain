const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { authMiddleware, originGuard } = require("./auth");
const { limiter } = require("./limits");
const { HttpError, ah, toHttpError } = require("./errors");
const { DEFAULTS } = require("./config");

const MINUTE = 60 * 1000;

/**
 * Tạo ứng dụng Express; tách khỏi server.js để kiểm thử với CSDL trong bộ nhớ.
 * Thứ tự lớp: header bảo mật -> giới hạn theo IP -> Origin -> đọc JSON -> xác thực -> giới hạn ghi -> route.
 * Lớp rẻ đứng trước để yêu cầu rác bị loại trước khi chạm tới CSDL.
 */
function createApp({ db, config: given, indexerStatus = async () => null }) {
  const config = { ...DEFAULTS, ...given, limits: { ...DEFAULTS.limits, ...given.limits } };
  const app = express();
  app.set("trust proxy", config.trustProxy);
  app.set("query parser", "simple"); // không dựng object lồng nhau từ query string

  app.use((req, res, next) => {
    req.id = crypto.randomUUID();
    res.set("X-Request-Id", req.id);
    next();
  });
  // API chỉ trả JSON và tệp tải về, nên CSP cấm mọi nội dung chủ động nếu có ai mở trực tiếp.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], sandbox: [] },
      },
      referrerPolicy: { policy: "no-referrer" },
    })
  );
  app.use(limiter(MINUTE, config.limits.generalPerMinute));
  app.use(
    cors({
      origin: (origin, cb) => cb(null, Boolean(origin) && config.corsOrigins.includes(origin)),
      credentials: true,
      exposedHeaders: ["X-Total-Count", "X-Request-Id", "Retry-After"],
      maxAge: 600,
    })
  );
  app.use(originGuard(config));
  app.use(express.json({ limit: "100kb" }));
  app.use(authMiddleware({ db, config }));
  app.use(
    limiter(MINUTE, config.limits.writePerMinute, {
      byWallet: true,
      skip: (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method),
    })
  );

  const deps = { db, config };
  app.get(
    "/api/health",
    ah(async (_req, res) => {
      await db.query("SELECT 1 AS ok");
      res.json({ ok: true, indexer: await indexerStatus() });
    })
  );
  app.use("/api/auth", require("./routes/auth")(deps));
  app.use("/api/users", require("./routes/users")(deps));
  app.use("/api/projects", require("./routes/projects")(deps));
  app.use("/api/documents", require("./routes/documents")(deps));
  app.use("/api/issuance-requests", require("./routes/issuance")(deps));
  app.use("/api/dashboard", require("./routes/dashboard")(deps));
  app.use("/api/cadtrust", require("./routes/cadtrust")(deps));
  app.use("/api", require("./routes/registry")(deps));

  app.use((_req, _res, next) => next(new HttpError(404, "Không có endpoint này")));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const e = toHttpError(err);
    if (e.status >= 500 && !(err instanceof HttpError)) console.error(`[${req.id}] ${req.method} ${req.path}`, err);
    res.status(e.status).json({ error: e.message, ...(e.status >= 500 ? { request_id: req.id } : {}) });
  });
  return app;
}

module.exports = { createApp };
