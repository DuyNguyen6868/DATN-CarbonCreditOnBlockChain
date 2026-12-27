const express = require("express");
const { ah, badRequest, unauthorized } = require("../errors");
const { toAddress, toText, requireFields } = require("../validate");
const auth = require("../auth");
const { limiter } = require("../limits");
const { audit } = require("../audit");

const PUBLIC_FIELDS = "wallet_address, role, organization, email, created_at";

/**
 * Đăng nhập bằng ví (EIP-4361):
 *  1. POST /auth/nonce {address}                                  -> {nonce, message}
 *  2. MetaMask ký message (personal_sign)
 *  3. POST /auth/login {address, nonce, signature, role?, organization?} -> {user}, phiên nằm trong cookie HttpOnly
 *     Script không dùng trình duyệt gửi thêm issue_token: true để nhận {token, user} và gọi API bằng Bearer.
 * Lần đăng nhập đầu tiên tạo tài khoản; người dùng tự chọn PROJECT_OWNER hoặc BUYER.
 * VERIFIER do ADMIN cấp; ADMIN lấy từ biến môi trường ADMIN_ADDRESSES.
 */
module.exports = function authRoutes({ db, config }) {
  const r = express.Router();

  r.post(
    "/nonce",
    limiter(60 * 1000, config.limits.loginPerMinute),
    ah(async (req, res) => {
      const address = toAddress(req.body.address);
      const nonce = auth.newNonce();
      const issuedAt = new Date();
      const expiresAt = new Date(issuedAt.getTime() + config.nonceTtlSeconds * 1000);
      // Tên miền trong thông điệp phải là trang người dùng đang mở; originGuard đã loại Origin lạ.
      const origin = req.headers.origin || config.publicBaseUrl;
      const message = auth.loginMessage({ origin, address, chainId: config.chainId, nonce, issuedAt, expiresAt });
      await db.query("DELETE FROM auth_nonces WHERE expires_at < $1", [issuedAt]);
      // Mỗi mã là một dòng riêng: người khác xin mã cho địa chỉ này không làm hỏng mã đang ký dở.
      await db.query("INSERT INTO auth_nonces (nonce, wallet_address, message, expires_at) VALUES ($1, $2, $3, $4)", [
        nonce,
        address,
        message,
        expiresAt,
      ]);
      res.json({ address, nonce, message });
    })
  );

  r.post(
    "/login",
    limiter(60 * 1000, config.limits.loginPerMinute),
    ah(async (req, res) => {
      requireFields(req.body, ["address", "nonce", "signature"]);
      const address = toAddress(req.body.address);
      const nonce = toText(req.body.nonce, "nonce", 64, { required: true });
      const signature = toText(req.body.signature, "signature", 200, { required: true });
      const row = await db.one(
        "SELECT message FROM auth_nonces WHERE nonce = $1 AND wallet_address = $2 AND expires_at > $3",
        [nonce, address, new Date()]
      );
      if (!row) throw unauthorized("Mã đăng nhập (nonce) không tồn tại hoặc đã hết hạn");
      if (!auth.verifySignature(address, row.message, signature)) {
        await audit(db, req, "LOGIN_FAILED", address);
        throw unauthorized("Chữ ký không hợp lệ");
      }
      // Mỗi nonce dùng một lần: hai yêu cầu cùng lúc thì chỉ một yêu cầu xóa được dòng này.
      const used = await db.one("DELETE FROM auth_nonces WHERE nonce = $1 RETURNING nonce", [nonce]);
      if (!used) throw unauthorized("Mã đăng nhập (nonce) đã được dùng");

      let user = await db.one("SELECT * FROM app_users WHERE wallet_address = $1", [address]);
      if (!user) {
        let role = req.body.role || "BUYER";
        if (config.adminAddresses.includes(address)) role = "ADMIN";
        else if (!["PROJECT_OWNER", "BUYER"].includes(role))
          throw badRequest("Chỉ được tự đăng ký vai trò PROJECT_OWNER hoặc BUYER");
        user = await db.one(
          "INSERT INTO app_users (wallet_address, role, organization, email) VALUES ($1, $2, $3, $4) RETURNING *",
          [address, role, toText(req.body.organization, "organization", 255), toText(req.body.email, "email", 255)]
        );
      }
      await audit(db, req, "LOGIN", address, { role: user.role }, address);
      const token = auth.signToken(user, config);
      const { token_version: _v, ...safe } = user;
      if (req.body.issue_token === true) return res.json({ token, user: safe });
      auth.setSession(res, token, config);
      res.json({ user: safe });
    })
  );

  // Đăng xuất: tăng token_version nên mọi phiên đang mở của ví này (kể cả token bị lộ) mất hiệu lực.
  r.post(
    "/logout",
    ah(async (req, res) => {
      if (req.user) {
        await db.query("UPDATE app_users SET token_version = token_version + 1 WHERE wallet_address = $1", [
          req.user.address,
        ]);
        await audit(db, req, "LOGOUT", req.user.address);
      }
      auth.clearSession(res, config);
      res.json({ ok: true });
    })
  );

  r.get(
    "/me",
    auth.requireAuth,
    ah(async (req, res) => {
      res.json(await db.one(`SELECT ${PUBLIC_FIELDS} FROM app_users WHERE wallet_address = $1`, [req.user.address]));
    })
  );

  return r;
};
