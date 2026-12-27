const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

// Kịch bản tấn công on-chain, mã SC-xx dùng trong Kich_ban_bao_mat.md và Chương 4.
const PROJECT = "VN-REDD-0001";
const URI = "ipfs://bafy-demo/metadata.json";
const DAY = 24 * 60 * 60;
const doc = (s) => ethers.id(s);
const MODE = { None: 0, ForwardNft: 1, ReenterRedeem: 2, ReenterRetire: 3, DepositBack: 4 };

async function deployWith(adminDelay) {
  const [admin, issuer, owner, buyer, thief, safe] = await ethers.getSigners();
  const nft = await ethers.deployContract("CarbonCreditNFT", [adminDelay, admin.address]);
  const pool = await ethers.deployContract("CarbonPool", [await nft.getAddress()]);
  await nft.grantRole(await nft.ISSUER_ROLE(), issuer.address);
  await nft.grantRole(await nft.RETIREMENT_AGENT_ROLE(), await pool.getAddress());
  const mint = (to, from, qty, name, project = PROJECT) =>
    nft.connect(issuer).mintBatch(to, project, 2025, from, qty, doc(name), URI);
  return { nft, pool, admin, issuer, owner, buyer, thief, safe, mint };
}
const base = () => deployWith(0);
const delayed = () => deployWith(DAY);

async function pooled() {
  const c = await base();
  await c.mint(c.owner.address, 1, 1000, "r1");
  await c.nft.connect(c.owner)["safeTransferFrom(address,address,uint256)"](c.owner.address, await c.pool.getAddress(), 1);
  return c;
}

describe("Bảo mật – reentrancy", function () {
  async function withAttacker() {
    const c = await pooled();
    const evil = await ethers.deployContract("MaliciousReceiver", [await c.nft.getAddress(), await c.pool.getAddress()]);
    return { ...c, evil, evilAddr: await evil.getAddress() };
  }

  it("SC-01: ví nhận chuyển NFT đi ngay trong lúc mint thì CreditMinted vẫn đứng trước Transfer", async function () {
    const { nft, evil, evilAddr, thief, mint } = await loadFixture(withAttacker);
    await evil.arm(MODE.ForwardNft, thief.address, 0);
    const rc = await (await mint(evilAddr, 1001, 10, "r2")).wait();
    const names = rc.logs.map((l) => nft.interface.parseLog(l)?.name).filter((n) => ["CreditMinted", "Transfer"].includes(n));
    expect(names).to.deep.equal(["CreditMinted", "Transfer", "Transfer"]);
    expect(await nft.ownerOf(2)).to.equal(thief.address);
  });

  it("SC-02: gọi lại redeem hoặc retire của pool trong lúc đang redeem bị chặn, số dư không đổi", async function () {
    const { nft, pool, owner, evil, evilAddr, mint } = await loadFixture(withAttacker);
    await mint(owner.address, 1001, 1000, "r2");
    await nft.connect(owner)["safeTransferFrom(address,address,uint256)"](owner.address, await pool.getAddress(), 2);
    await pool.connect(owner).transfer(evilAddr, 2000);
    for (const mode of [MODE.ReenterRedeem, MODE.ReenterRetire]) {
      await evil.arm(mode, ethers.ZeroAddress, 2);
      await expect(evil.redeem(1)).to.be.revertedWithCustomError(pool, "ReentrancyGuardReentrantCall");
    }
    expect(await pool.balanceOf(evilAddr)).to.equal(2000n);
    expect(await pool.totalSupply()).to.equal(2000n);
  });

  it("SC-03: nạp lại NFT ngay trong lúc redeem không tạo thêm PCC", async function () {
    const { pool, owner, evil, evilAddr } = await loadFixture(withAttacker);
    await pool.connect(owner).transfer(evilAddr, 1000);
    await evil.arm(MODE.DepositBack, ethers.ZeroAddress, 0);
    await evil.redeem(1);
    expect(await pool.totalSupply()).to.equal(1000n);
    expect(await pool.isPooled(1)).to.equal(true);
  });
});

describe("Bảo mật – khóa bị lộ và quyền quản trị", function () {
  it("SC-04: lộ khóa phát hành thì mỗi ngày chỉ mint được tới hạn mức; sang ngày mới có hạn mức mới", async function () {
    const { nft, admin, issuer, thief, mint } = await loadFixture(base);
    await nft.connect(admin).setDailyMintLimit(1000);
    await mint(thief.address, 1, 700, "a");
    expect(await nft.remainingDailyMint(issuer.address)).to.equal(300n);
    await expect(mint(thief.address, 701, 301, "b"))
      .to.be.revertedWithCustomError(nft, "DailyMintLimitExceeded")
      .withArgs(301, 300);
    await mint(thief.address, 701, 300, "b");
    await time.increase(DAY);
    await mint(thief.address, 1001, 1000, "c");
    // Giảm hạn mức xuống dưới số đã dùng thì phần còn lại là 0, không bị tràn số
    await nft.connect(admin).setDailyMintLimit(10);
    expect(await nft.remainingDailyMint(issuer.address)).to.equal(0n);
  });

  it("SC-05: chỉ ví quản trị đổi được hạn mức", async function () {
    const { nft, admin, issuer } = await loadFixture(base);
    await expect(nft.connect(issuer).setDailyMintLimit(10n ** 18n)).to.be.revertedWithCustomError(
      nft, "AccessControlUnauthorizedAccount");
    await expect(nft.connect(admin).setDailyMintLimit(5)).to.emit(nft, "DailyMintLimitChanged").withArgs(1_000_000, 5);
  });

  it("SC-06: lộ khóa quản trị cũng không chuyển quyền ngay được; chủ thật hủy được lệnh trong thời gian chờ", async function () {
    const { nft, admin, thief } = await loadFixture(delayed);
    const ADMIN = await nft.DEFAULT_ADMIN_ROLE();
    await expect(nft.connect(admin).grantRole(ADMIN, thief.address)).to.be.revertedWithCustomError(
      nft, "AccessControlEnforcedDefaultAdminRules");
    await nft.connect(admin).beginDefaultAdminTransfer(thief.address);
    await expect(nft.connect(thief).acceptDefaultAdminTransfer()).to.be.revertedWithCustomError(
      nft, "AccessControlEnforcedDefaultAdminDelay");
    await nft.connect(admin).cancelDefaultAdminTransfer();
    await time.increase(2 * DAY);
    await expect(nft.connect(thief).acceptDefaultAdminTransfer()).to.be.revertedWithCustomError(
      nft, "AccessControlInvalidDefaultAdmin");
    expect(await nft.defaultAdmin()).to.equal(admin.address);
  });

  it("SC-07: chuyển quyền quản trị sang ví đa chữ ký sau thời gian chờ, ví cũ mất quyền", async function () {
    const { nft, admin, safe, thief } = await loadFixture(delayed);
    await nft.connect(admin).beginDefaultAdminTransfer(safe.address);
    await time.increase(DAY + 1);
    await nft.connect(safe).acceptDefaultAdminTransfer();
    await expect(nft.connect(admin).grantRole(await nft.ISSUER_ROLE(), thief.address)).to.be.revertedWithCustomError(
      nft, "AccessControlUnauthorizedAccount");
    await nft.connect(safe).grantRole(await nft.ISSUER_ROLE(), thief.address);
  });

  it("SC-08: ví trực sự cố dừng được hợp đồng nhưng không mở lại được", async function () {
    const { nft, admin, buyer } = await loadFixture(base);
    await nft.connect(admin).grantRole(await nft.PAUSER_ROLE(), buyer.address);
    await nft.connect(buyer).pause();
    await expect(nft.connect(buyer).unpause()).to.be.revertedWithCustomError(nft, "AccessControlUnauthorizedAccount");
    await nft.connect(admin).unpause();
    expect(await nft.paused()).to.equal(false);
  });

  it("SC-09: khi tạm dừng thì PCC cũng không chuyển, nạp, đổi hay hủy được", async function () {
    const { nft, pool, admin, owner, thief, mint } = await loadFixture(pooled);
    await mint(owner.address, 1001, 10, "r2");
    await pool.connect(owner).approve(thief.address, 100);
    await nft.connect(admin).pause();
    await expect(pool.connect(owner).transfer(thief.address, 1)).to.be.revertedWithCustomError(pool, "CreditsPaused");
    await expect(pool.connect(thief).transferFrom(owner.address, thief.address, 1)).to.be.revertedWithCustomError(
      pool, "CreditsPaused");
    await expect(pool.connect(owner).redeem(1)).to.be.revertedWithCustomError(pool, "CreditsPaused");
    await expect(pool.connect(owner).retire(1, 1, "A", "")).to.be.revertedWithCustomError(pool, "CreditsPaused");
    await expect(pool.connect(owner).deposit(2)).to.be.reverted;
    await nft.connect(admin).grantRole(await nft.RETIREMENT_AGENT_ROLE(), admin.address);
    await expect(nft.connect(admin).retireFor(owner.address, 2, 1, "A", "")).to.be.revertedWithCustomError(
      nft, "EnforcedPause");
  });
});

describe("Bảo mật – dữ liệu đầu vào độc hại", function () {
  it("SC-10: chuỗi quá dài bị từ chối ở mọi hàm ghi chuỗi", async function () {
    const { nft, pool, issuer, owner } = await loadFixture(pooled);
    const long = (n) => "x".repeat(n);
    const mint = (project, uri) => nft.connect(issuer).mintBatch(owner.address, project, 2025, 5000, 1, doc("z"), uri);
    await expect(mint(long(101), URI)).to.be.revertedWithCustomError(nft, "StringTooLong").withArgs(101, 100);
    await expect(mint(PROJECT, long(501))).to.be.revertedWithCustomError(nft, "StringTooLong").withArgs(501, 500);
    await expect(pool.connect(owner).retire(1, 1, long(256), "")).to.be.revertedWithCustomError(nft, "StringTooLong");
    await expect(pool.connect(owner).retire(1, 1, "A", long(501))).to.be.revertedWithCustomError(nft, "StringTooLong");
    await pool.connect(owner).retire(1, 1, long(255), long(500)); // đúng biên thì được
  });

  it("SC-11: mã băm báo cáo bằng 0 bị từ chối", async function () {
    const { nft, issuer, owner } = await loadFixture(base);
    await expect(
      nft.connect(issuer).mintBatch(owner.address, PROJECT, 2025, 1, 1, ethers.ZeroHash, URI)
    ).to.be.revertedWithCustomError(nft, "InvalidDocumentHash");
  });

  it("SC-12: 300 thao tác ngẫu nhiên không phá được bất biến PCC = tín chỉ còn lại trong pool", async function () {
    const { nft, pool, owner, buyer, thief, mint } = await loadFixture(pooled);
    const poolAddr = await pool.getAddress();
    const users = [owner, buyer, thief];
    // Bộ sinh số giả ngẫu nhiên có hạt giống cố định để chạy lại cho cùng kết quả
    let seed = 20261226;
    const rnd = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    let next = 1001;
    let okCount = 0;
    for (let i = 0; i < 300; i++) {
      const u = users[rnd(3)];
      const id = 1 + rnd(Number(await nft.totalBatches()));
      const amount = 1 + rnd(400);
      const actions = [
        async () => { await mint(u.address, next, amount, `f${i}`); next += amount; },
        () => nft.connect(u)["safeTransferFrom(address,address,uint256)"](u.address, poolAddr, id),
        () => pool.connect(u).transfer(users[rnd(3)].address, amount),
        () => pool.connect(u).retire(id, amount, "B", ""),
        () => pool.connect(u).redeem(id),
        () => nft.connect(u).retire(id, amount, "B", ""),
      ];
      try {
        await actions[rnd(actions.length)]();
        okCount++;
      } catch (e) {
        if (!/revert/i.test(e.message)) throw e; // chỉ bỏ qua giao dịch bị hợp đồng từ chối
      }
      let sum = 0n;
      for (const t of await pool.pooledTokenIds()) sum += await nft.remainingOf(t);
      expect(await pool.totalSupply(), `sau bước ${i}`).to.equal(sum);
    }
    expect(okCount).to.be.greaterThan(80);
  });
});
