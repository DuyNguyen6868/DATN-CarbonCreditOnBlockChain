class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const badRequest = (m) => new HttpError(400, m);
const unauthorized = (m = "Chưa đăng nhập") => new HttpError(401, m);
const forbidden = (m = "Không đủ quyền") => new HttpError(403, m);
const notFound = (m = "Không tìm thấy") => new HttpError(404, m);
const conflict = (m) => new HttpError(409, m);

/** Bọc handler async để lỗi được chuyển về middleware xử lý lỗi của Express. */
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Đổi lỗi của thư viện thành lỗi HTTP có thông báo an toàn. Lỗi do dữ liệu người gọi trả 4xx;
 * lỗi còn lại trả 500 và không lộ chi tiết nội bộ (câu SQL, đường dẫn, stack).
 */
function toHttpError(err) {
  if (err instanceof HttpError) return err;
  if (err.name === "MulterError")
    return err.code === "LIMIT_FILE_SIZE"
      ? new HttpError(413, "Tệp vượt quá dung lượng cho phép")
      : badRequest("Yêu cầu tải tệp không hợp lệ");
  if (err.type === "entity.too.large") return new HttpError(413, "Nội dung yêu cầu quá lớn");
  if (err.type === "entity.parse.failed") return badRequest("JSON không hợp lệ");
  const code = typeof err.code === "string" ? err.code : "";
  if (code === "23505") return conflict("Dữ liệu đã tồn tại");
  if (/^(22|23)[0-9A-Z]{3}$/.test(code)) return badRequest("Dữ liệu không hợp lệ");
  if (err.status >= 400 && err.status < 500) return new HttpError(err.status, "Yêu cầu không hợp lệ");
  return new HttpError(500, "Lỗi máy chủ");
}

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict, ah, toHttpError };
