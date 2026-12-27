// Tạo bảng theo db/schema.sql bằng tài khoản sở hữu CSDL (DATABASE_URL).
// Có APP_DB_PASSWORD thì tạo thêm vai trò carbon_app với quyền tối thiểu (db/hardening.sql); backend chạy bằng
// vai trò này và đặt RUN_MIGRATIONS=false. Chạy lại nhiều lần không hỏng dữ liệu.
// Dùng: DATABASE_URL=postgres://chu-so-huu:...@host/db APP_DB_PASSWORD=... npm run db:init
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Client, Pool } = require("pg");
const { createDb } = require("../db");

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || connectionString === "memory") throw new Error("Thiếu DATABASE_URL trỏ tới PostgreSQL");
  const pool = new Pool({ connectionString });
  await createDb(pool).migrate();
  await pool.end();
  console.log("Đã tạo bảng theo db/schema.sql");

  const password = process.env.APP_DB_PASSWORD;
  if (!password) return console.log("Không có APP_DB_PASSWORD: bỏ qua bước tạo vai trò carbon_app");
  if (password.length < 16) throw new Error("APP_DB_PASSWORD phải dài ít nhất 16 ký tự");
  const client = new Client({ connectionString });
  await client.connect();
  try {
    const { rowCount } = await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'carbon_app'");
    // Câu lệnh quản lý vai trò không nhận tham số $1 nên phải thoát chuỗi bằng hàm của thư viện pg
    await client.query(
      `${rowCount ? "ALTER" : "CREATE"} ROLE carbon_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD ${client.escapeLiteral(password)}`
    );
    await client.query("BEGIN");
    await client.query(fs.readFileSync(path.join(__dirname, "..", "..", "db", "hardening.sql"), "utf8"));
    await client.query("COMMIT");
  } finally {
    await client.end();
  }
  console.log("Đã cấp quyền tối thiểu cho vai trò carbon_app");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
