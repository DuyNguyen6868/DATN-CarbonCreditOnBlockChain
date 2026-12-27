const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const { ethers } = require("ethers");
const { loadConfig } = require("./config");
const { createDb } = require("./db");
const { createApp } = require("./app");
const { createIndexer } = require("./indexer");

function createPool(config) {
  // DATABASE_URL=memory: dùng PostgreSQL giả lập trong bộ nhớ (pg-mem) để demo nhanh, mất dữ liệu khi tắt.
  if (config.databaseUrl === "memory") {
    console.warn("Đang dùng CSDL trong bộ nhớ (pg-mem), dữ liệu sẽ mất khi tắt server.");
    return require("./memory-db").createMemoryPool();
  }
  // Thời hạn ở mọi bước: một truy vấn chậm hoặc CSDL treo không giữ hết kết nối của hệ thống.
  const pool = new Pool({
    connectionString: config.databaseUrl,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    statement_timeout: 10000,
    idle_in_transaction_session_timeout: 10000,
  });
  // Không bắt sự kiện này thì PostgreSQL khởi động lại sẽ làm tiến trình Node dừng theo.
  pool.on("error", (e) => console.error("[db] mất kết nối nhàn rỗi:", e.message));
  return pool;
}

/** Địa chỉ và ABI hợp đồng do `npm run export` trong thư mục contracts sinh ra sau khi deploy. */
function loadContracts() {
  const file = path.join(__dirname, "contracts.json");
  if (!fs.existsSync(file)) return null;
  const contracts = JSON.parse(fs.readFileSync(file, "utf8"));
  return contracts.deployment ? contracts : null;
}

async function main() {
  const config = loadConfig();
  const contracts = loadContracts();
  if (contracts) config.chainId = contracts.deployment.chainId;

  const pool = createPool(config);
  const db = createDb(pool);
  if (config.runMigrations) await db.migrate();

  let indexer = null;
  let stopIndexer = () => {};
  if (contracts) {
    const { deployment, abi } = contracts;
    const rpc = new ethers.FetchRequest(config.rpcUrl);
    rpc.timeout = 15000;
    // Truyền chainId để ethers từ chối nút RPC trả lời sai mạng
    const provider = new ethers.JsonRpcProvider(rpc, deployment.chainId);
    indexer = createIndexer({
      db,
      nft: new ethers.Contract(deployment.CarbonCreditNFT, abi.CarbonCreditNFT, provider),
      poolAddress: deployment.CarbonPool,
      startBlock: deployment.deployedAtBlock || 0,
      confirmations: config.indexerConfirmations,
    });
    stopIndexer = indexer.start(config.indexerIntervalMs);
    console.log(`Đồng bộ sự kiện từ ${deployment.CarbonCreditNFT} (mạng ${deployment.chainId})`);
  } else {
    console.warn("Chưa có địa chỉ hợp đồng trong src/contracts.json: bộ đồng bộ sự kiện không chạy.");
  }

  const app = createApp({ db, config, indexerStatus: indexer ? indexer.status : undefined });
  const server = app.listen(config.port, () => console.log(`API chạy tại http://localhost:${config.port}/api`));
  // Chống Slowloris: khách gửi header hoặc thân yêu cầu nhỏ giọt sẽ bị ngắt.
  server.headersTimeout = 15000;
  server.requestTimeout = 60000;
  server.keepAliveTimeout = 5000;

  // Dừng êm khi container nhận SIGTERM: trả lời nốt yêu cầu đang xử lý rồi đóng CSDL.
  const shutdown = () => {
    stopIndexer();
    server.close(() => Promise.resolve(pool.end?.()).finally(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((e) => {
  console.error(e.message.startsWith("Cấu hình") ? e.message : e);
  process.exit(1);
});
