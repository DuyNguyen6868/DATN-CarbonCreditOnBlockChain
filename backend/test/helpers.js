const os = require("os");
const path = require("path");
const fs = require("fs");
const request = require("supertest");
const { ethers } = require("ethers");
const { after } = require("node:test");
const { Pool } = require("pg");
const { createMemoryPool } = require("../src/memory-db");
const { createDb } = require("../src/db");
const { createApp } = require("../src/app");

/**
 * CSDL riêng cho mỗi bộ test: mặc định là pg-mem trong bộ nhớ. Đặt TEST_DATABASE_URL (tài khoản sở hữu CSDL thử)
 * để chạy trên PostgreSQL thật; mỗi bộ test dùng một schema mới và xóa schema đó khi xong.
 */
async function createTestPool() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) return createMemoryPool();
  const schema = `test_${ethers.hexlify(ethers.randomBytes(8)).slice(2)}`;
  const root = new Pool({ connectionString: url, max: 1 });
  await root.query(`CREATE SCHEMA ${schema}`);
  const pool = new Pool({ connectionString: url, options: `-c search_path=${schema}` });
  cleanups.push(async () => {
    await pool.end();
    await root.query(`DROP SCHEMA ${schema} CASCADE`);
    await root.end();
  });
  return pool;
}

// Dọn dẹp khi cả tệp test chạy xong; đăng ký ở cấp tệp vì after() gọi trong before() sẽ chạy ngay sau before().
const cleanups = [];
after(async () => {
  for (const fn of cleanups) await fn();
});

/** Ứng dụng + CSDL riêng cho mỗi bộ test. */
async function setup({ admins = [], limits, ...overrides } = {}) {
  const db = createDb(await createTestPool());
  await db.migrate();
  const config = {
    jwtSecret: "test-secret-dai-hon-32-ky-tu-cho-kiem-thu",
    adminAddresses: admins.map((a) => a.toLowerCase()),
    uploadDir: fs.mkdtempSync(path.join(os.tmpdir(), "carbon-uploads-")),
    // Các bộ test gọi API dồn dập từ một IP nên nới ngưỡng; test rate limit truyền ngưỡng thật qua `limits`.
    limits: { generalPerMinute: 1e6, loginPerMinute: 1e6, writePerMinute: 1e6, uploadPerTenMinutes: 1e6, uploadPerDay: 1e6, ...limits },
    ...overrides,
  };
  const app = createApp({ db, config });
  return { db, app, config, api: request(app) };
}

/** Đăng nhập bằng ví: lấy nonce, ký thông điệp, đổi lấy JWT. */
async function login(api, wallet, extra = {}) {
  const n = await api.post("/api/auth/nonce").send({ address: wallet.address }).expect(200);
  const signature = await wallet.signMessage(n.body.message);
  const res = await api
    .post("/api/auth/login")
    .send({ address: wallet.address, nonce: n.body.nonce, signature, issue_token: true, ...extra })
    .expect(200);
  return res.body.token;
}

/** Nội dung tệp mẫu: thêm magic byte PDF vì API từ chối tệp không đúng định dạng. */
const pdf = (content) => Buffer.from(`%PDF-1.4\n${content}`);

async function upload(api, token, name, content) {
  const res = await api
    .post("/api/documents")
    .set("Authorization", `Bearer ${token}`)
    .attach("file", pdf(content), name)
    .expect(201);
  return res.body.sha3_hash;
}

const wallet = () => ethers.Wallet.createRandom();

module.exports = { setup, login, upload, wallet, pdf };
