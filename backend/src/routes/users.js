const express = require("express");
const { ah, notFound, conflict } = require("../errors");
const { toAddress, toEnum } = require("../validate");
const { requireRole } = require("../auth");
const { audit } = require("../audit");
const { sendPage } = require("../paging");

const ROLES = ["ADMIN", "VERIFIER", "PROJECT_OWNER", "BUYER"];
const PUBLIC_FIELDS = "wallet_address, role, organization, email, created_at";

/** Cơ quan quản lý (ADMIN) xem danh sách tài khoản và phân quyền. */
module.exports = function userRoutes({ db }) {
  const r = express.Router();

  r.get(
    "/",
    requireRole("ADMIN"),
    ah((req, res) => sendPage(db, req, res, { select: PUBLIC_FIELDS, from: "app_users", order: "created_at" }))
  );

  // Đổi vai trò ở đây chỉ có hiệu lực off-chain. Khi cấp hoặc thu hồi ADMIN, cơ quan quản lý còn phải gọi
  // grantRole/revokeRole(ISSUER_ROLE, address) trên hợp đồng (giao diện quản trị làm bước on-chain trước).
  // VERIFIER (VVB) chỉ có vai trò off-chain.
  r.patch(
    "/:address/role",
    requireRole("ADMIN"),
    ah(async (req, res) => {
      const address = toAddress(req.params.address);
      const role = toEnum(req.body.role, "role", ROLES);
      // Tránh trường hợp quản trị viên cuối cùng tự khóa mình ra ngoài
      if (address === req.user.address && role !== "ADMIN") throw conflict("Không tự hạ vai trò của chính mình");
      const user = await db.tx(async (t) => {
        const before = await t.one("SELECT role FROM app_users WHERE wallet_address = $1", [address]);
        if (!before) throw notFound("Không có tài khoản này");
        await audit(t, req, "ROLE_CHANGE", address, { from: before.role, to: role });
        return t.one(`UPDATE app_users SET role = $2 WHERE wallet_address = $1 RETURNING ${PUBLIC_FIELDS}`, [address, role]);
      });
      res.json(user);
    })
  );

  return r;
};
