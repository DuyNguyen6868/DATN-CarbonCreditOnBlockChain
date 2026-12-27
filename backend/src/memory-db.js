/**
 * PostgreSQL giả lập trong bộ nhớ (pg-mem) cho kiểm thử và chạy thử nhanh.
 * pg-mem nhận lệnh BEGIN/ROLLBACK nhưng không hoàn tác dữ liệu, nên ở đây tự chụp trạng thái khi BEGIN và khôi phục
 * khi ROLLBACK; các giao dịch chạy lần lượt để việc khôi phục không xóa dữ liệu của giao dịch khác.
 */
function createMemoryPool() {
  const mem = require("pg-mem").newDb();
  const pool = new (mem.adapters.createPg().Pool)();
  const connect = pool.connect.bind(pool);
  let queue = Promise.resolve();

  pool.connect = async () => {
    const client = await connect();
    let snapshot;
    let unlock;
    return {
      release: () => client.release(),
      query: async (text, params) => {
        if (text === "BEGIN") {
          const before = queue;
          queue = new Promise((r) => (unlock = r));
          await before;
          snapshot = mem.backup();
          return { rows: [] };
        }
        if (text === "COMMIT" || text === "ROLLBACK") {
          if (text === "ROLLBACK") snapshot?.restore();
          unlock?.();
          return { rows: [] };
        }
        return client.query(text, params);
      },
    };
  };
  return pool;
}

module.exports = { createMemoryPool };
