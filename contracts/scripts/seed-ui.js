// Nạp dữ liệu mẫu để chụp ảnh giao diện (mạng Hardhat cục bộ + backend đang chạy, CSDL trống).
// Dữ liệu khớp với các hình trong Chương 3, 4 của báo cáo:
//   - Tài khoản Hardhat #0 Cơ quan quản lý, #1 VVB, #2 Chủ dự án, #3 Công ty B (doanh nghiệp mua).
//   - Dự án VN-SOLAR-0007 và VN-REDD-0001, mỗi dự án có một hồ sơ PDD.
//   - Yêu cầu #1 (SOLAR, 2025, 1000) -> lô #1, nạp pool, chuyển 500 PCC cho Công ty B, Công ty B hủy 300 (sê-ri 1–300).
//   - Yêu cầu #2 (REDD, 2025, 2000) -> lô #2, chủ dự án giữ trong ví.
//   - Yêu cầu #3 (SOLAR, 2026, 800) đã được VVB duyệt, chờ cơ quan quản lý phát hành.
//   - Yêu cầu #4 (REDD, 2026, 1500) vừa gửi, chờ VVB thẩm định.
//   - Công ty B khai báo phát thải 2025 (thiếu 200) và 2026 (đã bù đủ 300).
// Dùng: npx hardhat run scripts/seed-ui.js --network localhost
//   API_URL (mặc định http://localhost:4000/api); TOKENS_OUT=<tệp> để ghi JWT của bốn vai trò (dùng khi chụp tự động).
const fs = require("fs");
const { ethers, network } = require("hardhat");
const deployment = require(`../deployments/${network.name}.json`);

const API = process.env.API_URL || "http://localhost:4000/api";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(p, { token, method = "GET", body, form } = {}) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API}${p}`, { method, headers, body: form || (body && JSON.stringify(body)) });
  const data = await res.json();
  if (!res.ok) throw new Error(`${method} ${p} -> ${res.status} ${data.error}`);
  return data;
}

async function login(signer, extra = {}) {
  const address = await signer.getAddress();
  const { nonce, message } = await call("/auth/nonce", { method: "POST", body: { address } });
  const signature = await signer.signMessage(message);
  return (await call("/auth/login", { method: "POST", body: { address, nonce, signature, issue_token: true, ...extra } })).token;
}

async function upload(token, name, text) {
  const form = new FormData();
  form.append("file", new Blob([`%PDF-1.4\n${text}`]), name);
  return (await call("/documents", { token, method: "POST", form })).sha3_hash;
}

async function waitFor(check, label) {
  for (let i = 0; i < 40; i++) {
    const v = await check();
    if (v) return v;
    await sleep(1000);
  }
  throw new Error(`Hết thời gian chờ bộ đồng bộ: ${label}`);
}

async function main() {
  if (network.name !== "localhost") throw new Error("Script này chỉ dùng cho mạng localhost");
  const [admin, vvb, owner, buyer] = await ethers.getSigners();
  const nft = await ethers.getContractAt("CarbonCreditNFT", deployment.CarbonCreditNFT);
  const pool = await ethers.getContractAt("CarbonPool", deployment.CarbonPool);

  console.log("1. Đăng nhập bốn ví, cấp vai trò VVB");
  const adminT = await login(admin, { organization: "Cục Biến đổi khí hậu" });
  const ownerT = await login(owner, { role: "PROJECT_OWNER", organization: "Công ty Năng lượng Xanh" });
  const buyerT = await login(buyer, { role: "BUYER", organization: "Công ty B" });
  await login(vvb, { role: "BUYER", organization: "Tổ chức thẩm định VVB A" });
  await call(`/users/${vvb.address}/role`, { token: adminT, method: "PATCH", body: { role: "VERIFIER" } });
  const vvbT = await login(vvb);

  console.log("2. Đăng ký hai dự án và gắn hồ sơ PDD");
  const solar = await call("/projects", {
    token: ownerT,
    method: "POST",
    body: {
      project_id: "VN-SOLAR-0007",
      project_name: "Điện mặt trời Phước Hữu 50 MWp",
      program: "VCS",
      methodology: "AMS-I.D",
      sector: "Năng lượng",
      project_type: "Năng lượng tái tạo",
      project_developer: "Công ty Năng lượng Xanh",
      description: "Nhà máy điện mặt trời nối lưới 50 MWp, thay thế điện từ lưới quốc gia có hệ số phát thải cao.",
      locations: [{ in_country_region: "Ninh Thuận" }],
      stakeholders: [{ organization: "Công ty Năng lượng Xanh", stakeholder_role: "Project Developer" }],
    },
  });
  const redd = await call("/projects", {
    token: ownerT,
    method: "POST",
    body: {
      project_id: "VN-REDD-0001",
      project_name: "Bảo vệ rừng Tây Nguyên (REDD+)",
      program: "VCS",
      methodology: "VM0007",
      sector: "Lâm nghiệp",
      project_type: "REDD+",
      project_developer: "Công ty Năng lượng Xanh",
      description: "Giảm mất rừng và suy thoái rừng tại 12.000 ha rừng tự nhiên.",
      locations: [{ in_country_region: "Đắk Lắk" }],
      stakeholders: [{ organization: "Công ty Năng lượng Xanh", stakeholder_role: "Project Developer" }],
    },
  });
  for (const [p, d] of [[solar, "2025-03-15"], [redd, "2025-05-20"]]) {
    const h = await upload(ownerT, `pdd-${p.project_id}.pdf`, `PDD ${p.project_id}`);
    await call(`/projects/${p.id}/validations`, {
      token: ownerT,
      method: "POST",
      body: { document_hash: h, validation_body: "Tổ chức thẩm định VVB A", validation_date: d },
    });
  }

  const request = async (project, vintage, quantity) => {
    const mr = await upload(ownerT, `giam-sat-${project.project_id}-${vintage}.pdf`, `Bao cao giam sat ${project.project_id} ${vintage}`);
    return call("/issuance-requests", {
      token: ownerT,
      method: "POST",
      body: { project_id: project.id, vintage_year: vintage, quantity, monitoring_doc_hash: mr },
    });
  };
  const approve = async (req, project, vintage) => {
    const vr = await upload(vvbT, `tham-dinh-${project.project_id}-${vintage}.pdf`, `Bao cao tham dinh ${project.project_id} ${vintage}`);
    await call(`/issuance-requests/${req.id}/approve`, {
      token: vvbT,
      method: "POST",
      body: { verification_doc_hash: vr, verification_body: "Tổ chức thẩm định VVB A", note: "Số liệu khớp báo cáo giám sát" },
    });
  };
  const mint = async (req) => {
    const { mint: m } = await call(`/issuance-requests/${req.id}`, { token: adminT });
    const rc = await (await nft.connect(admin).mintBatch(m.to, m.projectId, m.vintage, m.serialFrom, m.quantity, m.documentHash, m.uri)).wait();
    const ev = rc.logs.map((l) => { try { return nft.interface.parseLog(l); } catch { return null; } }).find((e) => e?.name === "CreditMinted");
    await waitFor(async () => (await call(`/issuance-requests/${req.id}`, { token: ownerT })).status === "MINTED", `yêu cầu #${req.id}`);
    return ev.args.tokenId;
  };

  console.log("3. Yêu cầu #1, #2: VVB duyệt, cơ quan quản lý phát hành lô #1, #2");
  const r1 = await request(solar, 2025, 1000);
  const r2 = await request(redd, 2025, 2000);
  await approve(r1, solar, 2025);
  const lot1 = await mint(r1);
  await approve(r2, redd, 2025);
  await mint(r2);

  console.log("4. Lô #1 vào pool, chuyển 500 PCC cho Công ty B, Công ty B hủy 300 tCO2e");
  await (await nft.connect(owner)["safeTransferFrom(address,address,uint256)"](owner.address, deployment.CarbonPool, lot1)).wait();
  await (await pool.connect(owner).transfer(buyer.address, 500)).wait();
  await (await pool.connect(buyer).retire(lot1, 300, "Công ty B", "Bù trừ phát thải năm 2026")).wait();
  await waitFor(async () => (await call(`/units?token_id=${lot1}`)).length === 2, "tách khối khi hủy");

  console.log("5. Yêu cầu #3 đã duyệt chờ phát hành, yêu cầu #4 chờ VVB");
  const r3 = await request(solar, 2026, 800);
  await approve(r3, solar, 2026);
  await request(redd, 2026, 1500);

  console.log("6. Công ty B khai báo phát thải 2025, 2026");
  await call("/dashboard/emissions", { token: buyerT, method: "PUT", body: { year: 2025, emissions_tco2e: 1200, allowance_tco2e: 1000 } });
  await call("/dashboard/emissions", { token: buyerT, method: "PUT", body: { year: 2026, emissions_tco2e: 1300, allowance_tco2e: 1000 } });

  if (process.env.TOKENS_OUT) {
    fs.writeFileSync(process.env.TOKENS_OUT, JSON.stringify({ admin: adminT, vvb: vvbT, owner: ownerT, buyer: buyerT }, null, 2));
    console.log("Đã ghi JWT vào", process.env.TOKENS_OUT);
  }
  console.log("DỮ LIỆU MẪU: OK", await call("/stats"));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
