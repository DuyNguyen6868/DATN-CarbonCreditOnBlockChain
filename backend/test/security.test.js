const { test, describe, before } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const { ethers } = require("ethers");
const { setup, login, upload, wallet, pdf } = require("./helpers");
const { createIndexer } = require("../src/indexer");

// Kịch bản tấn công SEC-xx: mỗi ca đóng vai kẻ tấn công và kiểm tra hệ thống chặn được.
// Mô tả đầy đủ từng kịch bản nằm trong Kich_ban_bao_mat.md.
const GOOD_ORIGIN = "http://localhost:3000";
const EVIL_ORIGIN = "https://evil.example";
const bearer = (t) => ({ Authorization: `Bearer ${t}` });
const quiet = { warn() {}, log() {}, error() {} };

/** Dựng sẵn bốn vai trò và một dự án. */
async function world(options = {}) {
  const w = { admin: wallet(), owner: wallet(), vvb: wallet(), buyer: wallet() };
  const ctx = await setup({ admins: [w.admin.address], ...options });
  const t = {
    owner: await login(ctx.api, w.owner, { role: "PROJECT_OWNER" }),
    buyer: await login(ctx.api, w.buyer, { role: "BUYER" }),
    admin: await login(ctx.api, w.admin),
  };
  await login(ctx.api, w.vvb, { role: "BUYER" });
  await setRole(ctx, t.admin, w.vvb.address, "VERIFIER");
  t.vvb = await login(ctx.api, w.vvb);
  const p = await ctx.api
    .post("/api/projects")
    .set(bearer(t.owner))
    .send({ project_id: "VN-SEC-0001", project_name: "Du an kiem thu" })
    .expect(201);
  return { ...ctx, w, t, projectId: p.body.id };
}

const setRole = (ctx, token, address, role) =>
  ctx.api.patch(`/api/users/${address}/role`).set(bearer(token)).send({ role }).expect(200);

async function newRequest(ctx, token, projectId, seed) {
  const hash = await upload(ctx.api, token, `mr-${seed}.pdf`, `giam sat ${seed}`);
  const r = await ctx.api
    .post("/api/issuance-requests")
    .set(bearer(token))
    .send({ project_id: projectId, vintage_year: 2025, quantity: 100, monitoring_doc_hash: hash })
    .expect(201);
  return r.body.id;
}

describe("SEC: injection và kiểm tra đầu vào", () => {
  let c;
  before(async () => (c = await world()));

  test("SEC-01: SQL injection trên mọi tham số đường dẫn, truy vấn và thân yêu cầu", async () => {
    const payloads = ["1 OR 1=1", "1; DROP TABLE projects;--", "' OR '1'='1", "' UNION SELECT * FROM app_users--", "1e999", "-1"];
    const q = encodeURIComponent;
    for (const p of payloads) {
      const paths = [
        `/api/projects/${q(p)}`,
        `/api/projects?status=${q(p)}`,
        `/api/projects?owner=${q(p)}`,
        `/api/projects?limit=${q(p)}`,
        `/api/projects?offset=${q(p)}`,
        `/api/documents/${q(p)}`,
        `/api/units?owner=${q(p)}`,
        `/api/units?status=${q(p)}`,
        `/api/units?token_id=${q(p)}`,
        `/api/units?project_id=${q(p)}`,
        `/api/units/lookup?project_id=VN-SEC-0001&vintage=${q(p)}&serial=1`,
        `/api/units/lookup?project_id=VN-SEC-0001&vintage=2025&serial=${q(p)}`,
        `/api/issuances?project_id=${q(p)}`,
        `/api/retirements?retiree=${q(p)}`,
        `/api/retirements/${q(p)}`,
        `/api/metadata/requests/${q(p)}`,
        `/api/cadtrust/projects/${q(p)}`,
        `/api/dashboard/${q(p)}`,
      ];
      for (const url of paths) {
        const r = await c.api.get(url);
        assert.equal(r.status, 400, `${url} -> ${r.status}`);
      }
      const r = await c.api.get(`/api/issuance-requests?status=${q(p)}`).set(bearer(c.t.vvb));
      assert.equal(r.status, 400);
    }
    // Trường văn bản tự do: câu SQL được lưu nguyên văn như dữ liệu, không được thực thi
    const evil = "x'); DROP TABLE projects;--";
    const r = await c.api.patch(`/api/projects/${c.projectId}`).set(bearer(c.t.owner)).send({ project_name: evil }).expect(200);
    assert.equal(r.body.project_name, evil);
    assert.equal((await c.api.get("/api/projects").expect(200)).body.length, 1);
    // Tên trường gửi lên không được ghép vào câu UPDATE
    await c.api
      .patch(`/api/projects/${c.projectId}`)
      .set(bearer(c.t.owner))
      .send({ "owner_address = 'x' --": 1, owner_address: c.w.buyer.address })
      .expect(200);
    const after = await c.api.get(`/api/projects/${c.projectId}`).expect(200);
    assert.equal(after.body.owner_address, c.w.owner.address.toLowerCase());
  });

  test("SEC-02: sai kiểu, quá dài, ký tự NUL trả 400 chứ không gây lỗi máy chủ", async () => {
    const bad = [
      { project_name: { $gt: "" } },
      { project_name: ["a"] },
      { project_name: "a\u0000b" },
      { project_name: "x".repeat(256) },
      { project_name: null },
      { program: "x".repeat(101) },
    ];
    for (const body of bad) {
      const r = await c.api.patch(`/api/projects/${c.projectId}`).set(bearer(c.t.owner)).send(body);
      assert.equal(r.status, 400, JSON.stringify(body).slice(0, 60));
    }
    const create = (body) =>
      c.api.post("/api/projects").set(bearer(c.t.owner)).send({ project_id: "VN-SEC-0002", project_name: "a", ...body });
    assert.equal((await create({ locations: "abc" })).status, 400);
    assert.equal((await create({ stakeholders: Array(21).fill({ organization: "a", stakeholder_role: "b" }) })).status, 400);
    // Mã dự án dùng chữ Cyrillic trông giống hệt mã thật
    assert.equal((await create({ project_id: "VN-S\u0415C-0001" })).status, 400);
    for (const emissions_tco2e of ["1e400", -1, 1.5, "abc", [1]]) {
      const r = await c.api.put("/api/dashboard/emissions").set(bearer(c.t.buyer)).send({ year: 2026, emissions_tco2e });
      assert.equal(r.status, 400, String(emissions_tco2e));
    }
  });

  test("SEC-03: liên kết dự án javascript:, data: bị từ chối (stored XSS)", async () => {
    for (const project_link of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "data:text/html,<script>1</script>", "//evil", "https://a:b@evil.example"]) {
      const r = await c.api.patch(`/api/projects/${c.projectId}`).set(bearer(c.t.owner)).send({ project_link });
      assert.equal(r.status, 400, project_link);
    }
    await c.api.patch(`/api/projects/${c.projectId}`).set(bearer(c.t.owner)).send({ project_link: "https://registry.verra.org/a" }).expect(200);
  });
});

describe("SEC: xác thực và phiên đăng nhập", () => {
  let c;
  before(async () => (c = await world()));

  const attempt = async (w, n, sign = n.message) => {
    const signature = await w.signMessage(sign);
    return c.api.post("/api/auth/login").send({ address: w.address, nonce: n.nonce, signature });
  };
  const nonce = async (address) => (await c.api.post("/api/auth/nonce").send({ address }).expect(200)).body;

  test("SEC-04: token giả (khóa mặc định trong repo, alg none, hết hạn, sai nơi phát hành) bị từ chối", async () => {
    const sub = c.w.admin.address.toLowerCase();
    const secret = c.config.jwtSecret;
    const issuer = "datn-carbon-registry";
    const claims = { sub, role: "ADMIN", ver: 0 };
    const none = [{ alg: "none", typ: "JWT" }, { ...claims, iss: issuer }]
      .map((x) => Buffer.from(JSON.stringify(x)).toString("base64url"))
      .join(".");
    const forged = [
      jwt.sign(claims, "dev-secret-change-me", { issuer }),
      `${none}.`,
      jwt.sign(claims, secret, { issuer, expiresIn: -10 }),
      jwt.sign(claims, secret, { issuer: "he-thong-khac" }),
      jwt.sign({ ...claims, ver: 99 }, secret, { issuer }),
    ];
    for (const t of forged) await c.api.get("/api/users").set(bearer(t)).expect(401);
  });

  test("SEC-05: production từ chối khởi động khi khóa JWT thiếu, yếu hoặc là chuỗi mẫu", () => {
    const { loadConfig } = require("../src/config");
    const ok = { NODE_ENV: "production", DATABASE_URL: "postgres://x", PUBLIC_BASE_URL: "https://carbon.example", JWT_SECRET: "k".repeat(64) };
    assert.equal(loadConfig(ok).secureCookies, true);
    for (const change of [{ JWT_SECRET: "" }, { JWT_SECRET: "ngan" }, { PUBLIC_BASE_URL: "http://carbon.example" }, { DATABASE_URL: "memory" }])
      assert.throws(() => loadConfig({ ...ok, ...change }), /không an toàn/);
  });

  test("SEC-06: thu hồi vai trò có hiệu lực ngay với phiên đang mở", async () => {
    await c.api.get("/api/issuance-requests").set(bearer(c.t.vvb)).expect(200);
    await setRole(c, c.t.admin, c.w.vvb.address, "BUYER");
    await c.api.get("/api/issuance-requests").set(bearer(c.t.vvb)).expect(403);
    await setRole(c, c.t.admin, c.w.vvb.address, "VERIFIER");
    // Quản trị viên không tự khóa mình ra ngoài
    await c.api.patch(`/api/users/${c.w.admin.address}/role`).set(bearer(c.t.admin)).send({ role: "BUYER" }).expect(409);
  });

  test("SEC-07: người lạ xin nonce cho ví nạn nhân không phá được lần đăng nhập đang dở", async () => {
    const victim = wallet();
    const n = await nonce(victim.address);
    for (let i = 0; i < 5; i++) await nonce(victim.address);
    assert.equal((await attempt(victim, n)).status, 200);
  });

  test("SEC-08: nonce hết hạn, dùng lại đồng thời hoặc của ví khác đều không đăng nhập được", async () => {
    const w = wallet();
    const n = await nonce(w.address);
    const results = await Promise.all([1, 2, 3, 4].map(() => attempt(w, n)));
    assert.equal(results.filter((r) => r.status === 200).length, 1);

    const old = await nonce(w.address);
    await c.db.query("UPDATE auth_nonces SET expires_at = $2 WHERE nonce = $1", [old.nonce, new Date(Date.now() - 1000)]);
    assert.equal((await attempt(w, old)).status, 401);

    const other = await nonce(wallet().address);
    assert.equal((await attempt(w, other)).status, 401);
  });

  test("SEC-09: thông điệp ký gắn với tên miền, chainId và thời hạn (EIP-4361)", async () => {
    const w = wallet();
    const r = await c.api.post("/api/auth/nonce").set("Origin", GOOD_ORIGIN).send({ address: w.address }).expect(200);
    const m = r.body.message;
    assert.match(m, /^localhost:3000 wants you to sign in with your Ethereum account:\n/);
    assert.match(m, /\nURI: http:\/\/localhost:3000\n/);
    assert.match(m, /\nChain ID: 31337\n/);
    assert.match(m, /\nExpiration Time: \d{4}-/);
    // Chữ ký trên thông điệp có tên miền khác không được chấp nhận
    const phished = m.replaceAll("localhost:3000", "evil.example");
    assert.equal((await attempt(w, r.body, phished)).status, 401);
    await c.api.post("/api/auth/nonce").set("Origin", EVIL_ORIGIN).send({ address: w.address }).expect(403);
  });

  test("SEC-10: phiên nằm trong cookie HttpOnly, SameSite=Strict; đăng xuất vô hiệu mọi token cũ", async () => {
    const w = wallet();
    const n = await nonce(w.address);
    const r = await attempt(w, n);
    assert.equal(r.body.token, undefined);
    const cookie = r.headers["set-cookie"][0];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
    const session = cookie.split(";")[0];
    await c.api.get("/api/auth/me").set("Cookie", session).expect(200);
    await c.api.post("/api/auth/logout").set("Cookie", session).set("Origin", GOOD_ORIGIN).expect(200);
    await c.api.get("/api/auth/me").set("Cookie", session).expect(401); // cookie bị sao chép từ trước cũng vô dụng

    const https = await setup({ secureCookies: true });
    const n2 = (await https.api.post("/api/auth/nonce").send({ address: w.address })).body;
    const r2 = await https.api
      .post("/api/auth/login")
      .send({ address: w.address, nonce: n2.nonce, signature: await w.signMessage(n2.message) });
    assert.match(r2.headers["set-cookie"][0], /^__Host-carbon_session=.*; Secure/);
  });

  test("SEC-11: CSRF: yêu cầu ghi mang cookie nhưng Origin lạ hoặc thiếu Origin bị từ chối", async () => {
    const w = wallet();
    const session = (await attempt(w, await nonce(w.address))).headers["set-cookie"][0].split(";")[0];
    const put = () => c.api.put("/api/dashboard/emissions").set("Cookie", session).send({ year: 2026, emissions_tco2e: 1 });
    await put().set("Origin", EVIL_ORIGIN).expect(403);
    await put().expect(403);
    await put().set("Origin", GOOD_ORIGIN).expect(200);
  });
});

describe("SEC: chống lạm dụng và từ chối dịch vụ", () => {
  test("SEC-12: vượt ngưỡng theo IP trả 429; giả X-Forwarded-For không né được", async () => {
    const c = await setup({ limits: { generalPerMinute: 20 } });
    const codes = [];
    for (let i = 0; i < 25; i++)
      codes.push((await c.api.get("/api/stats").set("X-Forwarded-For", `10.0.0.${i}`)).status);
    assert.deepEqual([codes.filter((x) => x === 200).length, codes.filter((x) => x === 429).length], [20, 5]);
  });

  test("SEC-13: đăng nhập và thao tác ghi có ngưỡng riêng, chặt hơn", async () => {
    const c = await setup({ limits: { loginPerMinute: 10 } });
    const codes = [];
    for (let i = 0; i < 12; i++) codes.push((await c.api.post("/api/auth/nonce").send({ address: wallet().address })).status);
    assert.equal(codes.filter((x) => x === 429).length, 2);

    const c2 = await setup({ limits: { writePerMinute: 10 } });
    const a = await login(c2.api, wallet());
    const b = await login(c2.api, wallet());
    const put = (t) => c2.api.put("/api/dashboard/emissions").set(bearer(t)).send({ year: 2026, emissions_tco2e: 1 });
    for (let i = 0; i < 10; i++) await put(a).expect(200);
    await put(a).expect(429);
    await put(b).expect(200); // ví khác cùng IP không bị vạ lây
  });

  test("SEC-14: thân yêu cầu quá lớn hoặc JSON hỏng bị loại sớm, không trả 500", async () => {
    const c = await setup();
    await c.api.post("/api/auth/nonce").send({ address: "x".repeat(150 * 1024) }).expect(413);
    await c.api.post("/api/auth/nonce").set("Content-Type", "application/json").send("{hong").expect(400);
  });

  test("SEC-15: danh sách công khai trả tối đa 200 dòng, tổng số nằm ở X-Total-Count", async () => {
    const c = await setup();
    await c.db.query("INSERT INTO app_users (wallet_address, role) VALUES ('0xabc', 'PROJECT_OWNER')");
    for (let i = 0; i < 205; i++)
      await c.db.query("INSERT INTO projects (project_id, project_name, owner_address) VALUES ($1, 'a', '0xabc')", [`P-${i}`]);
    const r = await c.api.get("/api/projects?limit=100000").expect(200);
    assert.equal(r.body.length, 200);
    assert.equal(r.headers["x-total-count"], "205");
    assert.equal((await c.api.get("/api/projects?limit=10&offset=200").expect(200)).body.length, 5);
  });
});

describe("SEC: tệp tải lên", () => {
  let c;
  before(async () => (c = await world({ limits: { uploadPerDay: 6 } })));
  const send = (token, content, name) => c.api.post("/api/documents").set(bearer(token)).attach("file", content, name);

  test("SEC-16: tệp giả đuôi, HTML/SVG chứa mã, tệp Office có macro và người không có vai trò bị từ chối", async () => {
    await send(c.t.buyer, pdf("a"), "a.pdf").expect(403);
    const zip = (parts) => Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.from(`[Content_Types].xml ${parts}`)]);
    const bad = [
      [Buffer.from("<script>alert(1)</script>"), "bao-cao.pdf"],
      [Buffer.from("MZ\u0090\u0000"), "bao-cao.pdf"],
      [Buffer.from("<svg onload=alert(1)>"), "hinh.svg"],
      [Buffer.from("<html>"), "trang.html"],
      [pdf("a"), "trang.html"],
      [pdf("a"), "khong-duoi"],
      [zip("word/ vbaProject.bin"), "macro.docx"],
    ];
    for (const [content, name] of bad) assert.equal((await send(c.t.owner, content, name)).status, 400, name);
    assert.equal((await send(c.t.owner, Buffer.concat([pdf("a"), Buffer.alloc(20 * 1024 * 1024)]), "to.pdf")).status, 413);
    await send(c.t.owner, zip("word/document.xml"), "hop-le.docx").expect(201);
  });

  test("SEC-17: path traversal trong tên tệp vô hại; tệp tải về luôn là attachment, không lộ đường dẫn", async () => {
    const r = await send(c.t.owner, pdf("duyet thu muc"), "..\\..\\..\\evil.pdf").expect(201);
    assert.equal(r.body.storage_path, undefined);
    assert.equal(r.body.file_name, "evil.pdf");
    const files = fs.readdirSync(c.config.uploadDir);
    assert.ok(files.includes(`${r.body.sha3_hash}.pdf`));
    assert.ok(!fs.existsSync(path.join(c.config.uploadDir, "..", "..", "..", "evil.pdf")));

    const meta = await c.api.get(`/api/documents/${r.body.sha3_hash}`).expect(200);
    assert.equal(meta.body.storage_path, undefined);
    const dl = await c.api.get(`/api/documents/${r.body.sha3_hash}?download`).buffer(true).parse((res, cb) => {
      const parts = [];
      res.on("data", (x) => parts.push(x)).on("end", () => cb(null, Buffer.concat(parts)));
    });
    assert.match(dl.headers["content-disposition"], /^attachment/);
    assert.equal(dl.headers["x-content-type-options"], "nosniff");
    assert.equal(ethers.keccak256(dl.body), r.body.sha3_hash);
  });

  test("SEC-18: hết hạn mức tải tệp trong ngày thì trả 429", async () => {
    const codes = [];
    for (let i = 0; i < 8; i++) codes.push((await send(c.t.owner, pdf(`lap day o dia ${i}`), `f${i}.pdf`)).status);
    assert.ok(codes.includes(429) && codes.at(-1) === 429, codes.join());
    assert.ok(codes.filter((x) => x === 201).length <= 6);
  });
});

describe("SEC: phân quyền và quy trình nghiệp vụ", () => {
  let c;
  before(async () => (c = await world({ publicBaseUrl: "https://carbon.example" })));

  test("SEC-19: IDOR: không đọc, sửa được dữ liệu của người khác; metadata chưa duyệt không công khai", async () => {
    const id = await newRequest(c, c.t.owner, c.projectId, "idor");
    const other = await login(c.api, wallet(), { role: "PROJECT_OWNER" });
    await c.api.get(`/api/issuance-requests/${id}`).set(bearer(other)).expect(403);
    await c.api.get(`/api/issuance-requests/${id}`).set(bearer(c.t.buyer)).expect(403);
    await c.api.patch(`/api/projects/${c.projectId}`).set(bearer(other)).send({ project_name: "chiem" }).expect(403);
    assert.equal((await c.api.get("/api/issuance-requests").set(bearer(other)).expect(200)).body.length, 0);
    await c.api.get(`/api/metadata/requests/${id}`).expect(404);
    const users = await c.api.get("/api/users").set(bearer(c.t.admin)).expect(200);
    assert.equal(users.body[0].token_version, undefined);
  });

  test("SEC-20: hai VVB duyệt cùng lúc thì chỉ một người thành công", async () => {
    const id = await newRequest(c, c.t.owner, c.projectId, "race");
    const vvb2 = wallet();
    await login(c.api, vvb2);
    await setRole(c, c.t.admin, vvb2.address, "VERIFIER");
    const t2 = await login(c.api, vvb2);
    const h1 = await upload(c.api, c.t.vvb, "v1.pdf", "tham dinh race 1");
    const h2 = await upload(c.api, t2, "v2.pdf", "tham dinh race 2");
    const approve = (t, h) =>
      c.api.post(`/api/issuance-requests/${id}/approve`).set(bearer(t)).send({ verification_doc_hash: h, verification_body: "VVB" });
    const codes = (await Promise.all([approve(c.t.vvb, h1), approve(t2, h2)])).map((r) => r.status).sort();
    assert.deepEqual(codes, [200, 409]);
    assert.equal((await c.db.many("SELECT id FROM verifications")).length, 1);
  });

  test("SEC-21: người gửi yêu cầu được cấp thêm vai trò VVB cũng không tự duyệt được", async () => {
    const w = wallet();
    const t = await login(c.api, w, { role: "PROJECT_OWNER" });
    const p = await c.api.post("/api/projects").set(bearer(t)).send({ project_id: "VN-SELF-1", project_name: "a" }).expect(201);
    const id = await newRequest(c, t, p.body.id, "self");
    await setRole(c, c.t.admin, w.address, "VERIFIER");
    const asVvb = await login(c.api, w);
    const h = await upload(c.api, asVvb, "v.pdf", "tu tham dinh");
    await c.api
      .post(`/api/issuance-requests/${id}/approve`)
      .set(bearer(asVvb))
      .send({ verification_doc_hash: h, verification_body: "Tu duyet" })
      .expect(403);
  });

  test("SEC-22: tokenURI ghi lên chuỗi lấy từ cấu hình, không lấy từ header Host", async () => {
    const id = await newRequest(c, c.t.owner, c.projectId, "host");
    const h = await upload(c.api, c.t.vvb, "v3.pdf", "tham dinh host");
    const r = await c.api
      .post(`/api/issuance-requests/${id}/approve`)
      .set(bearer(c.t.vvb))
      .set("Host", "evil.example")
      .send({ verification_doc_hash: h, verification_body: "VVB" })
      .expect(200);
    assert.equal(r.body.mint.uri, `https://carbon.example/api/metadata/requests/${id}`);
  });

  test("SEC-23: thao tác nhạy cảm để lại dấu vết trong nhật ký kiểm toán", async () => {
    const rows = await c.db.many("SELECT actor, action FROM audit_logs");
    const actions = new Set(rows.map((x) => x.action));
    for (const a of ["LOGIN", "ROLE_CHANGE", "UPLOAD", "REQUEST_APPROVE"]) assert.ok(actions.has(a), a);
    assert.ok(rows.every((x) => x.actor), "mỗi dòng có người thực hiện");
  });

  test("SEC-24: header bảo mật đủ, CORS chỉ mở cho trang của hệ thống, lỗi 500 không lộ chi tiết", async () => {
    const r = await c.api.get("/api/stats").set("Origin", EVIL_ORIGIN).expect(200);
    assert.equal(r.headers["access-control-allow-origin"], undefined);
    assert.equal(r.headers["x-powered-by"], undefined);
    assert.equal(r.headers["x-content-type-options"], "nosniff");
    assert.match(r.headers["content-security-policy"], /default-src 'none'/);
    assert.match(r.headers["strict-transport-security"], /max-age=/);
    const ok = await c.api.get("/api/stats").set("Origin", GOOD_ORIGIN).expect(200);
    assert.equal(ok.headers["access-control-allow-origin"], GOOD_ORIGIN);

    const { createApp } = require("../src/app");
    const fail = async () => { throw new Error("password=bi-mat tai /srv/app/db.js"); };
    const log = console.error;
    console.error = () => {};
    const e = await require("supertest")(createApp({ db: { one: fail, many: fail, query: fail }, config: c.config })).get("/api/stats");
    console.error = log;
    assert.equal(e.status, 500);
    assert.ok(!JSON.stringify(e.body).includes("bi-mat"));
  });
});

describe("SEC: bộ đồng bộ trước dữ liệu độc hại trên chuỗi", () => {
  const ABI = (s) => [
    `event CreditMinted(uint256 indexed tokenId, address indexed to, address indexed issuer, ${s} projectId, uint16 vintage, uint256 serialFrom, uint256 serialTo, uint256 quantity, bytes32 documentHash)`,
    `event CreditRetired(uint256 indexed certificateId, uint256 indexed tokenId, address indexed retiree, uint256 amount, uint256 serialFrom, uint256 serialTo, ${s} beneficiary, ${s} reason)`,
  ];
  const real = new ethers.Interface(ABI("string"));
  const raw = new ethers.Interface(ABI("bytes")); // mã hóa byte tùy ý vào chỗ tham số string, như kẻ tấn công gọi thẳng hợp đồng
  const A = ethers.Wallet.createRandom().address;
  const utf8 = ethers.toUtf8Bytes;

  /** Chuỗi giả lập: mỗi phần tử là [khối, tên sự kiện, tham số]. */
  function fakeChain(events, head) {
    const logs = events.map(([blockNumber, name, args], index) => {
      const topics = raw.encodeEventLog(name, args);
      const fragment = real.getEvent(name);
      topics.topics[0] = fragment.topicHash;
      const log = new ethers.Log(
        { ...topics, blockNumber, index, transactionHash: ethers.id(`tx${index}`), transactionIndex: 0, blockHash: ethers.ZeroHash, address: A, removed: false },
        null
      );
      return new ethers.EventLog(log, real, fragment);
    });
    const chain = { head, down: false };
    chain.nft = {
      runner: { provider: { getBlockNumber: async () => chain.head, getBlock: async () => ({ timestamp: 1767225600 }) } },
      queryFilter: async (_f, from, to) => {
        if (chain.down) throw Object.assign(new Error("RPC mất kết nối"), { code: "NETWORK_ERROR" });
        return logs.filter((l) => l.blockNumber >= from && l.blockNumber <= to);
      },
    };
    return chain;
  }
  const mint = (block, id, from, qty, doc) => [block, "CreditMinted", [id, A, A, utf8("VN-SEC-0001"), 2025, from, from + BigInt(qty) - 1n, qty, ethers.id(doc)]];
  const retire = (block, cert, id, from, amount, who, why) => [block, "CreditRetired", [cert, id, A, amount, from, from + amount - 1, who, why]];

  test("SEC-25: UTF-8 hỏng, ký tự NUL, chuỗi quá dài, sê-ri khổng lồ không làm kẹt đồng bộ", async () => {
    const c = await world();
    const { nft } = fakeChain(
      [
        mint(1, 1, 1n, 1000, "d1"),
        retire(2, 0, 1, 1, 1, new Uint8Array([0xff, 0xfe, 0x41]), utf8("a")), // UTF-8 hỏng
        retire(3, 1, 1, 2, 1, utf8("a\u0000b"), utf8("")), // NUL
        retire(4, 2, 1, 3, 1, utf8("x".repeat(5000)), utf8("y".repeat(5000))), // dài hơn cột
        mint(5, 2, 2n ** 200n, 10, "d2"), // sê-ri vượt BIGINT
        [6, "CreditMinted", [3, A, A, utf8("DU-AN-LA"), 2025, 1, 10, 10, ethers.id("d3")]], // dự án không có off-chain
        retire(7, 3, 1, 4, 1, utf8("Cong ty B"), utf8("hop le")),
      ],
      10
    );
    const indexer = createIndexer({ db: c.db, nft, poolAddress: A, startBlock: 1, logger: quiet });
    assert.equal(await indexer.syncOnce(), 7);
    const certs = (await c.api.get("/api/retirements").expect(200)).body;
    assert.equal(certs.length, 4);
    assert.equal(certs.find((x) => x.certificate_id === 0).beneficiary, "\ufffd\ufffdA");
    assert.equal(certs.find((x) => x.certificate_id === 1).beneficiary, "ab");
    assert.equal(certs.find((x) => x.certificate_id === 2).beneficiary.length, 255);
    const s = await indexer.status();
    assert.deepEqual([s.last_block, s.failed_events], [10, 2]);
    assert.equal(await indexer.syncOnce(), 0);
  });

  test("SEC-26: mất kết nối RPC thì giữ nguyên vị trí và đọc lại đủ, không bỏ sót sự kiện", async () => {
    const c = await world();
    const chain = fakeChain([mint(1, 1, 1n, 10, "d1")], 3);
    const indexer = createIndexer({ db: c.db, nft: chain.nft, poolAddress: A, startBlock: 1, logger: quiet });
    chain.down = true;
    await assert.rejects(indexer.syncOnce());
    assert.equal(await c.db.one("SELECT * FROM sync_state"), null);
    chain.down = false;
    assert.equal(await indexer.syncOnce(), 1);
  });

  test("SEC-27: khối chưa đủ số xác nhận chưa được ghi (phòng tổ chức lại chuỗi)", async () => {
    const c = await world();
    const chain = fakeChain([mint(8, 1, 1n, 10, "d1")], 10);
    const indexer = createIndexer({ db: c.db, nft: chain.nft, poolAddress: A, startBlock: 1, confirmations: 5, logger: quiet });
    assert.equal(await indexer.syncOnce(), 0);
    chain.head = 13;
    assert.equal(await indexer.syncOnce(), 1);
  });
});
