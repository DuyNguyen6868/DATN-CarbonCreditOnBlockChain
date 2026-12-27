const fs = require("fs");
const path = require("path");

/**
 * Bọc một pg.Pool (hoặc Pool của pg-mem khi kiểm thử) thành các hàm tiện dùng.
 * Mọi truy vấn có dữ liệu bên ngoài phải truyền qua `params` ($1, $2...), không ghép vào chuỗi SQL.
 */
function createDb(pool) {
  const query = (text, params) => pool.query(text, params);

  async function one(text, params) {
    const { rows } = await pool.query(text, params);
    return rows[0] || null;
  }

  async function many(text, params) {
    const { rows } = await pool.query(text, params);
    return rows;
  }

  /** Chạy fn(client) trong một giao dịch CSDL; lỗi thì rollback. */
  async function tx(fn) {
    const client = await pool.connect();
    let broken;
    try {
      await client.query("BEGIN");
      const helpers = {
        query: (t, p) => client.query(t, p),
        one: async (t, p) => (await client.query(t, p)).rows[0] || null,
        many: async (t, p) => (await client.query(t, p)).rows,
      };
      const result = await fn(helpers);
      await client.query("COMMIT");
      return result;
    } catch (e) {
      // Kết nối đứt thì ROLLBACK cũng lỗi: giữ lỗi gốc và bỏ kết nối hỏng khỏi pool
      await client.query("ROLLBACK").catch((x) => (broken = x));
      throw e;
    } finally {
      client.release(broken);
    }
  }

  async function migrate() {
    // Bảng auth_nonces trước 26/12/2026 khóa theo ví và không có cột message: không nâng cấp tại chỗ.
    await pool.query("SELECT message FROM auth_nonces LIMIT 1").catch((e) => {
      if (e.code === "42703") throw new Error("CSDL thuộc lược đồ cũ; hãy tạo CSDL mới rồi đồng bộ lại từ chuỗi");
      if (e.code && e.code !== "42P01") throw e;
    });
    const sql = fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf8");
    await pool.query(sql);
  }

  return { pool, query, one, many, tx, migrate };
}

module.exports = { createDb };
