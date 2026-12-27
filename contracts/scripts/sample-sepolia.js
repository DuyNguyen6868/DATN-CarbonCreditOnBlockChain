// Luồng giao dịch mẫu trên Sepolia qua backend đang chạy (giống smoke-api.js nhưng cho mạng thật).
// Ví deploy (PRIVATE_KEY trong .env) đóng vai cơ quan quản lý; script tạo ba ví thử nghiệm cho VVB,
// chủ dự án và Công ty B, lưu khóa vào deployments/sample-wallets.sepolia.json (không commit) để có thể
// nhập vào MetaMask, rồi chuyển một ít SepETH cho chủ dự án và Công ty B để trả phí gas.
// Luồng: đăng nhập ví -> đăng ký dự án -> gửi yêu cầu -> VVB duyệt -> mint -> nạp pool -> bán 300 PCC -> hủy 300.
// Dùng: npx hardhat run scripts/sample-sepolia.js --network sepolia   (API_URL mặc định http://localhost:4000/api)
const fs = require("fs");
const path = require("path");
const assert = require("assert/strict");
const { ethers, network } = require("hardhat");
const deployment = require(`../deployments/${network.name}.json`);

const API = process.env.API_URL || "http://localhost:4000/api";
const EXPLORER = "https://sepolia.etherscan.io/tx/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const outDir = path.join(__dirname, "..", "deployments");
const walletFile = path.join(outDir, `sample-wallets.${network.name}.json`);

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

// Sepolia: mỗi khối ~12 giây, bộ đồng bộ quét mỗi INDEXER_INTERVAL_MS, nên chờ tối đa 3 phút.
async function waitFor(check, label) {
  for (let i = 0; i < 60; i++) {
    const v = await check();
    if (v) return v;
    await sleep(3000);
  }
  throw new Error(`Hết thời gian chờ: ${label}`);
}

function loadOrCreateWallets() {
  if (fs.existsSync(walletFile)) return JSON.parse(fs.readFileSync(walletFile, "utf8"));
  const make = (label) => {
    const w = ethers.Wallet.createRandom();
    return { label, address: w.address, privateKey: w.privateKey };
  };
  const wallets = { vvb: make("VVB A"), owner: make("Chủ dự án"), buyer: make("Công ty B") };
  fs.writeFileSync(walletFile, JSON.stringify(wallets, null, 2));
  return wallets;
}

async function main() {
  const txs = [];
  const record = async (label, txPromise) => {
    const tx = await txPromise;
    const rc = await tx.wait();
    txs.push({ label, hash: tx.hash, gasUsed: rc.gasUsed.toString(), url: EXPLORER + tx.hash });
    console.log(`   ${label}: ${EXPLORER}${tx.hash} (gas ${rc.gasUsed})`);
    return rc;
  };

  const [admin] = await ethers.getSigners();
  const w = loadOrCreateWallets();
  const vvb = new ethers.Wallet(w.vvb.privateKey, ethers.provider);
  const owner = new ethers.Wallet(w.owner.privateKey, ethers.provider);
  const buyer = new ethers.Wallet(w.buyer.privateKey, ethers.provider);
  const nft = await ethers.getContractAt("CarbonCreditNFT", deployment.CarbonCreditNFT);
  const pool = await ethers.getContractAt("CarbonPool", deployment.CarbonPool);
  const projectCode = process.env.PROJECT_CODE || "VN-SOLAR-0007";

  console.log("0. Chuyển SepETH trả phí gas cho chủ dự án và Công ty B (VVB chỉ ký off-chain, không cần ETH)");
  const topUp = ethers.parseEther("0.003");
  for (const [label, wallet] of [["Nạp gas cho chủ dự án", owner], ["Nạp gas cho Công ty B", buyer]]) {
    if ((await ethers.provider.getBalance(wallet.address)) < topUp / 2n)
      await record(label, admin.sendTransaction({ to: wallet.address, value: topUp }));
  }

  console.log("1. Đăng nhập bằng chữ ký ví; cơ quan quản lý cấp vai trò VERIFIER cho VVB (off-chain)");
  const adminT = await login(admin);
  const ownerT = await login(owner, { role: "PROJECT_OWNER", organization: "Cong ty Nang luong Mat troi A" });
  const buyerT = await login(buyer, { role: "BUYER", organization: "Cong ty B" });
  await login(vvb, { role: "BUYER" });
  await call(`/users/${vvb.address}/role`, { token: adminT, method: "PATCH", body: { role: "VERIFIER" } });
  const vvbT = await login(vvb);

  console.log(`2. Chủ dự án đăng ký dự án ${projectCode} và gửi yêu cầu cấp 1000 tCO2e (vintage 2025)`);
  const project = await call("/projects", {
    token: ownerT,
    method: "POST",
    body: {
      project_id: projectCode,
      project_name: "Dien mat troi mai nha A",
      program: "VCS",
      methodology: "AMS-I.D",
    },
  });
  const mr = await upload(ownerT, "bao-cao-giam-sat-2025.pdf", `Bao cao giam sat ${projectCode} nam 2025`);
  const req = await call("/issuance-requests", {
    token: ownerT,
    method: "POST",
    body: { project_id: project.id, vintage_year: 2025, quantity: 1000, monitoring_doc_hash: mr },
  });

  console.log("3. VVB duyệt; ví VVB không mint được; cơ quan quản lý ký mintBatch");
  const vr = await upload(vvbT, "bao-cao-tham-dinh-2025.pdf", `Bao cao tham dinh ${projectCode} nam 2025`);
  await call(`/issuance-requests/${req.id}/approve`, {
    token: vvbT,
    method: "POST",
    body: { verification_doc_hash: vr, verification_body: "VVB A" },
  });
  const { mint: m } = await call(`/issuance-requests/${req.id}`, { token: adminT });
  // staticCall: mô phỏng giao dịch, không tốn gas, chỉ để chứng minh hợp đồng từ chối ví VVB.
  await assert.rejects(
    nft.connect(vvb).mintBatch.staticCall(m.to, m.projectId, m.vintage, m.serialFrom, m.quantity, m.documentHash, m.uri),
    /AccessControlUnauthorizedAccount|reverted/
  );
  const rc = await record(
    "Phát hành lô (mintBatch)",
    nft.connect(admin).mintBatch(m.to, m.projectId, m.vintage, m.serialFrom, m.quantity, m.documentHash, m.uri)
  );
  const minted = rc.logs.map((l) => { try { return nft.interface.parseLog(l); } catch { return null; } })
    .find((e) => e?.name === "CreditMinted");
  const tokenId = minted.args.tokenId;
  await waitFor(async () => (await call(`/issuance-requests/${req.id}`, { token: ownerT })).status === "MINTED", "MINTED");
  console.log(`   -> yêu cầu #${req.id} đã MINTED, lô #${tokenId}`);

  console.log("4. Nạp lô vào pool, chuyển 300 PCC cho Công ty B, Công ty B hủy 300 tCO2e");
  await record(
    "Nạp lô vào pool (safeTransferFrom)",
    nft.connect(owner)["safeTransferFrom(address,address,uint256)"](owner.address, deployment.CarbonPool, tokenId)
  );
  await record("Chuyển 300 PCC cho Công ty B", pool.connect(owner).transfer(buyer.address, 300));
  await record("Hủy 300 tCO2e (retire)", pool.connect(buyer).retire(tokenId, 300, "Cong ty B", "Bu tru phat thai 2025"));

  const units = await waitFor(async () => {
    const u = await call(`/units?token_id=${tokenId}`);
    return u.length === 2 ? u : null;
  }, "đồng bộ retire");
  const held = units.find((u) => u.unit_status === "Held");
  const retired = units.find((u) => u.unit_status === "Retired");
  assert.equal(Number(held.unit_count), 700);
  assert.equal(Number(retired.unit_block_end) - Number(retired.unit_block_start) + 1, 300);
  assert.equal(Number(await nft.remainingOf(tokenId)), 700);
  const lookup = await call(`/units/lookup?project_id=${projectCode}&vintage=2025&serial=${m.serialFrom}`);
  assert.equal(lookup.unit_status, "Retired");
  const dash = await call("/dashboard/me", { token: buyerT });
  assert.ok(dash.by_year.some((y) => y.retired_tco2e >= 300));

  console.log("5. Thử phát hành kép bằng báo cáo thẩm định đã dùng (mô phỏng, không gửi giao dịch)");
  await assert.rejects(
    nft.connect(admin).mintBatch.staticCall(owner.address, `${projectCode}-B`, 2025, 1, 10, m.documentHash, ""),
    /DocumentAlreadyUsed|reverted/
  );

  const out = {
    network: network.name,
    date: new Date().toISOString(),
    project: projectCode,
    requestId: req.id,
    tokenId: Number(tokenId),
    serials: `${m.serialFrom}-${Number(m.serialFrom) + 999}`,
    retiredSerials: `${retired.unit_block_start}-${retired.unit_block_end}`,
    wallets: { admin: admin.address, vvb: vvb.address, owner: owner.address, buyer: buyer.address },
    transactions: txs,
  };
  fs.writeFileSync(path.join(outDir, `sample-${network.name}.json`), JSON.stringify(out, null, 2));
  console.log("LUỒNG MẪU: OK", { project: projectCode, tokenId: Number(tokenId), held: 700, retired: 300 });
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
