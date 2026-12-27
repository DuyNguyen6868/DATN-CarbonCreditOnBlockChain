// Chuyển quyền quản trị (DEFAULT_ADMIN_ROLE) của CarbonCreditNFT sang ví khác, nên là ví đa chữ ký Safe.
// Quyền này cấp được ISSUER_ROLE và mở lại hợp đồng, nên không để ở một khóa duy nhất khi vận hành thật.
//
//   Bước 1  NEW_ADMIN=0x... npx hardhat run scripts/transfer-admin.js --network <mạng>
//           Ví quản trị hiện tại đề nghị chuyển quyền; thời gian chờ bắt đầu tính.
//   Bước 2  Hết thời gian chờ, ví mới gọi acceptDefaultAdminTransfer() (với Safe: tạo giao dịch trong giao diện Safe).
//   Hủy     ACTION=cancel npx hardhat run scripts/transfer-admin.js --network <mạng>
//
// Sau bước 2, ví cũ vẫn giữ ISSUER_ROLE và PAUSER_ROLE nếu đã được cấp; ví mới thu hồi bằng revokeRole nếu cần.
const { ethers, network } = require("hardhat");
const deployment = require(`../deployments/${network.name}.json`);

async function main() {
  const [signer] = await ethers.getSigners();
  const nft = await ethers.getContractAt("CarbonCreditNFT", deployment.CarbonCreditNFT);
  const current = await nft.defaultAdmin();
  if (current !== signer.address) throw new Error(`Ví ${signer.address} không phải ví quản trị (${current})`);

  if (process.env.ACTION === "cancel") {
    await (await nft.cancelDefaultAdminTransfer()).wait();
    return console.log("Đã hủy lệnh chuyển quyền quản trị.");
  }

  const next = process.env.NEW_ADMIN;
  if (!ethers.isAddress(next)) throw new Error("Thiếu NEW_ADMIN=<địa chỉ ví mới>");
  if ((await ethers.provider.getCode(next)) === "0x")
    console.warn("CẢNH BÁO: địa chỉ mới là ví thường, không phải hợp đồng đa chữ ký.");
  await (await nft.beginDefaultAdminTransfer(next)).wait();
  const [, schedule] = await nft.pendingDefaultAdmin();
  console.log(`Đã đề nghị chuyển quyền sang ${next}.`);
  console.log(`Ví mới nhận quyền được sau ${new Date(Number(schedule) * 1000).toISOString()} bằng acceptDefaultAdminTransfer().`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
