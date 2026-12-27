/**
 * Ghi nhật ký kiểm toán cho thao tác nhạy cảm (đăng nhập, đổi vai trò, duyệt, từ chối, tải tệp).
 * `t` là db hoặc giao dịch đang mở: ghi cùng giao dịch thì không có thao tác nào thành công mà thiếu dấu vết.
 */
function audit(t, req, action, target, detail, actor = req.user?.address) {
  return t.query("INSERT INTO audit_logs (actor, action, target, detail, ip) VALUES ($1, $2, $3, $4, $5)", [
    actor || null,
    action,
    target === undefined || target === null ? null : String(target).slice(0, 255),
    detail ? JSON.stringify(detail).slice(0, 2000) : null,
    (req.ip || "").slice(0, 45) || null,
  ]);
}

module.exports = { audit };
