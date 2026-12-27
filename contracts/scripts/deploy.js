// Triển khai CarbonCreditNFT + CarbonPool, cấp quyền cho pool và cho ví phát hành của cơ quan quản lý.
// Dùng: npx hardhat run scripts/deploy.js --network <localhost|sepolia>
// Biến môi trường tùy chọn: ISSUER_ADDRESS (ví cơ quan quản lý được cấp ISSUER_ROLE; mặc định là ví deploy).
//   ADMIN_DELAY (giây): thời gian chờ khi chuyển quyền quản trị; mặc định 0 ở mạng cục bộ, 86400 (1 ngày) ở mạng khác.
//   PAUSER_ADDRESS: ví trực sự cố được cấp thêm PAUSER_ROLE (ví deploy luôn có sẵn vai trò này).
// Khi vận hành thật, chuyển quyền quản trị sang ví đa chữ ký bằng scripts/transfer-admin.js.
// VVB không cần vai trò on-chain: VVB chỉ phê duyệt off-chain qua backend.
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Mạng: ${network.name} | Ví deploy: ${deployer.address}`);
  // Bộ đồng bộ sự kiện của backend bắt đầu quét từ khối này.
  const startBlock = (await ethers.provider.getBlockNumber()) + 1;

  const isLocal = ["hardhat", "localhost"].includes(network.name);
  const adminDelay = Number(process.env.ADMIN_DELAY ?? (isLocal ? 0 : 86400));

  const nft = await ethers.deployContract("CarbonCreditNFT", [adminDelay, deployer.address]);
  await nft.waitForDeployment();
  const pool = await ethers.deployContract("CarbonPool", [await nft.getAddress()]);
  await pool.waitForDeployment();

  await (await nft.grantRole(await nft.RETIREMENT_AGENT_ROLE(), await pool.getAddress())).wait();
  const issuer = process.env.ISSUER_ADDRESS || deployer.address;
  await (await nft.grantRole(await nft.ISSUER_ROLE(), issuer)).wait();

  const pauser = process.env.PAUSER_ADDRESS;
  if (pauser) await (await nft.grantRole(await nft.PAUSER_ROLE(), pauser)).wait();

  const out = {
    network: network.name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    deployer: deployer.address,
    issuer,
    pauser: pauser || deployer.address,
    adminDelay,
    CarbonCreditNFT: await nft.getAddress(),
    CarbonPool: await pool.getAddress(),
    deployedAtBlock: startBlock,
  };
  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${network.name}.json`), JSON.stringify(out, null, 2));
  console.log(out);

  if (network.name === "sepolia") {
    console.log("Verify trên Etherscan:");
    console.log(`  npx hardhat verify --network sepolia ${out.CarbonCreditNFT} ${adminDelay} ${deployer.address}`);
    console.log(`  npx hardhat verify --network sepolia ${out.CarbonPool} ${out.CarbonCreditNFT}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
