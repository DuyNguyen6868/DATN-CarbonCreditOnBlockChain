const { toPositiveInt, toNonNegativeInt } = require("./validate");

const MAX_LIMIT = 200;

/**
 * Trả một trang dữ liệu (?limit=&offset=, tối đa 200 dòng), tổng số dòng ở header X-Total-Count.
 * `select`, `from`, `where`, `order` là chuỗi cố định trong mã; dữ liệu người dùng chỉ nằm trong `params`.
 */
async function sendPage(db, req, res, { select, from, where = "", order, params = [] }, map) {
  const limit = req.query.limit === undefined ? MAX_LIMIT : Math.min(toPositiveInt(req.query.limit, "limit"), MAX_LIMIT);
  const offset = req.query.offset === undefined ? 0 : toNonNegativeInt(req.query.offset, "offset");
  const total = await db.one(`SELECT COUNT(*) AS n FROM ${from} ${where}`, params);
  const rows = await db.many(
    `SELECT ${select} FROM ${from} ${where} ORDER BY ${order} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );
  res.set("X-Total-Count", String(total.n));
  res.json(map ? await map(rows) : rows);
}

module.exports = { sendPage };
