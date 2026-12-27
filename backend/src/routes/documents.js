const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const { ethers } = require("ethers");
const { HttpError, ah, badRequest, notFound } = require("../errors");
const { toHash } = require("../validate");
const { requireRole } = require("../auth");
const { limiter, concurrencyLimit } = require("../limits");
const { inspectFile } = require("../files");
const { audit } = require("../audit");

const PUBLIC_FIELDS = "id, sha3_hash, file_name, uploaded_by, uploaded_at"; // không trả storage_path

/**
 * Tải hồ sơ (PDD, báo cáo giám sát, báo cáo thẩm định). Tệp lưu ở thư mục uploads/
 * (có thể thay bằng IPFS/S3); CSDL chỉ lưu đường dẫn và mã băm keccak256 của nội dung.
 * Mã băm này là giá trị đưa vào hàm mintBatch (documentHash) để neo hồ sơ lên chuỗi.
 * Tên tệp trên đĩa là mã băm + phần mở rộng đã kiểm tra, không lấy từ tên người dùng gửi.
 */
module.exports = function documentRoutes({ db, config }) {
  const r = express.Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.limits.uploadBytes, files: 1, fields: 0, parts: 1 },
    defParamCharset: "utf8",
  });

  /** Hạn mức ngày đếm trong CSDL, kiểm tra trước khi đọc tệp vào RAM. */
  const dailyQuota = ah(async (req, _res, next) => {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const row = await db.one(
      "SELECT COUNT(*) AS n FROM audit_logs WHERE actor = $1 AND action = 'UPLOAD' AND created_at > $2",
      [req.user.address, since]
    );
    if (Number(row.n) >= config.limits.uploadPerDay) throw new HttpError(429, "Đã hết số lượt tải tệp trong 24 giờ");
    next();
  });

  r.post(
    "/",
    requireRole("PROJECT_OWNER", "VERIFIER", "ADMIN"),
    limiter(10 * 60 * 1000, config.limits.uploadPerTenMinutes, { byWallet: true }),
    dailyQuota,
    concurrencyLimit(config.limits.concurrentUploads),
    upload.single("file"),
    ah(async (req, res) => {
      if (!req.file) throw badRequest("Thiếu tệp (trường 'file')");
      const { ext, name } = inspectFile(req.file);
      const hash = ethers.keccak256(req.file.buffer).toLowerCase();
      const find = () => db.one(`SELECT ${PUBLIC_FIELDS} FROM documents WHERE sha3_hash = $1`, [hash]);
      const existing = await find();
      if (existing) return res.json(existing);

      await fs.promises.mkdir(config.uploadDir, { recursive: true });
      const storagePath = path.join(config.uploadDir, `${hash}${ext}`);
      await fs.promises.writeFile(storagePath, req.file.buffer, { mode: 0o640 });
      const doc = await db.tx(async (t) => {
        const row = await t.one(
          `INSERT INTO documents (sha3_hash, file_name, storage_path, uploaded_by)
           VALUES ($1, $2, $3, $4) ON CONFLICT (sha3_hash) DO NOTHING RETURNING ${PUBLIC_FIELDS}`,
          [hash, name, storagePath, req.user.address]
        );
        if (row) await audit(t, req, "UPLOAD", hash, { name, bytes: req.file.size });
        return row;
      });
      // Hai người tải cùng một tệp cùng lúc: người đến sau nhận lại bản ghi đã có
      if (!doc) return res.json(await find());
      res.status(201).json(doc);
    })
  );

  // Công khai: ai cũng có thể tải hồ sơ về và tự băm lại để đối chiếu với documentHash trên chuỗi.
  r.get(
    "/:hash",
    ah(async (req, res) => {
      const hash = toHash(req.params.hash, "hash");
      const doc = await db.one("SELECT * FROM documents WHERE sha3_hash = $1", [hash]);
      if (!doc) throw notFound("Không có tài liệu này");
      if (req.query.download !== undefined) {
        const file = path.resolve(doc.storage_path);
        if (!fs.existsSync(file)) throw notFound("Tệp không còn trong kho lưu trữ");
        // Luôn là attachment: trình duyệt tải về chứ không hiển thị tệp trên tên miền của hệ thống
        return res.download(path.basename(file), doc.file_name, { root: path.dirname(file), dotfiles: "deny" });
      }
      const { storage_path: _p, ...safe } = doc;
      res.json(safe);
    })
  );

  return r;
};
