const { ethers } = require("ethers");

const ZERO = ethers.ZeroAddress.toLowerCase();

/** Sự kiện hợp lệ trên chuỗi nhưng không ghi được vào CSDL (số quá lớn, dự án chưa đăng ký...). */
class EventDataError extends Error {}

/** uint256 -> số nguyên JavaScript an toàn (cột BIGINT); lớn hơn thì báo lỗi dữ liệu thay vì làm tròn sai. */
function toNumber(v, field) {
  const n = BigInt(v);
  if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new EventDataError(`${field} vượt miền giá trị: ${n}`);
  return Number(n);
}

/** Cắt chuỗi theo độ dài cột; bỏ ký tự NUL vì PostgreSQL không lưu được. Bản gốc vẫn nằm trên chuỗi. */
const fit = (s, max) => [...String(s ?? "").replaceAll("\u0000", "")].slice(0, max).join("");

/** Lỗi do chính dữ liệu của sự kiện: thử lại bao nhiêu lần cũng vậy. Lỗi khác (mạng, CSDL ngừng) phải thử lại. */
const isDataError = (e) => e instanceof EventDataError || /^(22|23)[0-9A-Z]{3}$/.test(String(e.code ?? ""));

/**
 * Giải mã tham số sự kiện. Người gọi hợp đồng đưa được byte bất kỳ vào tham số string; ethers ném lỗi khi gặp
 * UTF-8 hỏng, nên trường hợp đó đọc lại dưới dạng bytes và thay phần hỏng bằng ký tự U+FFFD.
 */
function decodeArgs(log) {
  const { inputs } = log.fragment;
  const out = {};
  let raw;
  inputs.forEach((input, i) => {
    try {
      out[input.name] = log.args[i];
    } catch (e) {
      if (input.type !== "string" || input.indexed) throw e;
      const plain = inputs.filter((x) => !x.indexed);
      raw ??= ethers.AbiCoder.defaultAbiCoder().decode(plain.map((x) => (x.type === "string" ? "bytes" : x.type)), log.data);
      out[input.name] = ethers.toUtf8String(raw[plain.indexOf(input)], ethers.Utf8ErrorFuncs.replace);
    }
  });
  return out;
}

/**
 * Bộ đồng bộ sự kiện on-chain -> CSDL off-chain.
 *
 * Đọc các sự kiện CreditMinted, Transfer, CreditRetired của CarbonCreditNFT theo từng đoạn khối,
 * ghi vào issuances / units / retirements. Mỗi sự kiện được ghi vào chain_events với khóa
 * (tx_hash, log_index) nên chạy lại nhiều lần cũng không bị ghi trùng (idempotent).
 * Dữ liệu on-chain là gốc: nếu CSDL hỏng, xóa các bảng đồng bộ và đặt sync_state về khối deploy
 * để dựng lại.
 *
 * Nội dung sự kiện do người dùng tùy ý nhập, nên một sự kiện hỏng không được làm dừng cả bộ đồng bộ:
 * lỗi dữ liệu được ghi vào chain_events.error rồi đi tiếp, lỗi mạng hoặc CSDL thì giữ nguyên vị trí và thử lại.
 */
function createIndexer({ db, nft, poolAddress, startBlock = 0, chunkSize = 2000, confirmations = 0, logger = console }) {
  const pool = (poolAddress || "").toLowerCase();

  // ---------- Xử lý từng loại sự kiện (dùng chung cho đồng bộ thật và kiểm thử) ----------

  async function onMinted(t, a, meta) {
    const project = await t.one("SELECT id FROM projects WHERE project_id = $1", [a.projectId]);
    if (!project) throw new EventDataError(`Dự án chưa đăng ký off-chain: ${fit(a.projectId, 100)}`);
    const docHash = a.documentHash.toLowerCase();
    const verification = await t.one("SELECT id FROM verifications WHERE document_hash = $1", [docHash]);
    const issuance = await t.one(
      `INSERT INTO issuances (project_id, verification_id, token_id, vintage_year, unit_block_start, unit_block_end,
         unit_count, document_hash, issuer_address, tx_hash, issued_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [
        project.id,
        verification?.id || null,
        toNumber(a.tokenId, "tokenId"),
        toNumber(a.vintage, "vintage"),
        toNumber(a.serialFrom, "serialFrom"),
        toNumber(a.serialTo, "serialTo"),
        toNumber(a.quantity, "quantity"),
        docHash,
        a.issuer.toLowerCase(),
        meta.txHash,
        meta.timestamp,
      ]
    );
    await t.query(
      `INSERT INTO units (issuance_id, token_id, unit_owner, unit_block_start, unit_block_end, unit_count,
         vintage_year, unit_status, in_pool)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Held', $8)`,
      [
        issuance.id,
        issuance.token_id,
        a.to.toLowerCase(),
        issuance.unit_block_start,
        issuance.unit_block_end,
        issuance.unit_count,
        issuance.vintage_year,
        a.to.toLowerCase() === pool,
      ]
    );
    await t.query(
      `UPDATE issuance_requests SET status = 'MINTED', token_id = $2, updated_at = NOW()
       WHERE verification_doc_hash = $1 AND status = 'APPROVED'`,
      [docHash, issuance.token_id]
    );
  }

  async function onTransfer(t, a) {
    const from = a.from.toLowerCase();
    const to = a.to.toLowerCase();
    // Mint đã xử lý ở CreditMinted; burn (hủy hết) đã xử lý ở CreditRetired.
    if (from === ZERO || to === ZERO) return;
    await t.query(
      `UPDATE units SET unit_owner = $2, in_pool = $3, updated_at = NOW()
       WHERE token_id = $1 AND unit_status = 'Held'`,
      [toNumber(a.tokenId, "tokenId"), to, to === pool]
    );
  }

  async function onRetired(t, a, meta) {
    const tokenId = toNumber(a.tokenId, "tokenId");
    const amount = toNumber(a.amount, "amount");
    const certificateId = toNumber(a.certificateId, "certificateId");
    const serialFrom = toNumber(a.serialFrom, "serialFrom");
    const serialTo = toNumber(a.serialTo, "serialTo");
    const beneficiary = fit(a.beneficiary, 255);
    const reason = fit(a.reason, 500);
    const held = await t.one("SELECT * FROM units WHERE token_id = $1 AND unit_status = 'Held'", [tokenId]);
    if (!held) throw new EventDataError(`Lô #${tokenId} chưa có trong CSDL`);
    await t.query(
      `INSERT INTO retirements (certificate_id, token_id, retiree_address, amount, serial_from, serial_to,
         beneficiary, reason, tx_hash, retired_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        certificateId,
        tokenId,
        a.retiree.toLowerCase(),
        amount,
        serialFrom,
        serialTo,
        beneficiary,
        reason,
        meta.txHash,
        meta.timestamp,
      ]
    );
    // Tách khối: phần đã hủy thành dòng Retired mới
    await t.query(
      `INSERT INTO units (issuance_id, token_id, unit_owner, unit_block_start, unit_block_end, unit_count,
         vintage_year, unit_status, unit_status_reason, retirement_beneficiary, retirement_date, certificate_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Retired', $8, $9, $10, $11)`,
      [
        held.issuance_id,
        tokenId,
        a.retiree.toLowerCase(),
        serialFrom,
        serialTo,
        amount,
        held.vintage_year,
        reason || null,
        beneficiary,
        meta.timestamp,
        certificateId,
      ]
    );
    // Phần còn lại dời sê-ri đầu lên; hết thì xóa dòng Held
    if (Number(held.unit_count) === amount) {
      await t.query("DELETE FROM units WHERE id = $1", [held.id]);
    } else {
      await t.query(
        `UPDATE units SET unit_block_start = $2, unit_count = $3, updated_at = NOW() WHERE id = $1`,
        [held.id, serialTo + 1, Number(held.unit_count) - amount]
      );
    }
  }

  const handlers = { CreditMinted: onMinted, Transfer: onTransfer, CreditRetired: onRetired };

  /**
   * Ghi một sự kiện đã giải mã. `args` là object tên tham số -> giá trị; `meta` gồm
   * txHash, logIndex, blockNumber, timestamp. Trả về false nếu sự kiện đã được xử lý trước đó.
   */
  async function applyEvent(eventName, args, meta) {
    const handler = handlers[eventName];
    if (!handler) return false;
    const payload = JSON.stringify(args, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
    const record = (t, error) =>
      t.query(
        `INSERT INTO chain_events (tx_hash, log_index, block_number, contract_name, event_name, payload, error)
         VALUES ($1, $2, $3, 'CarbonCreditNFT', $4, $5, $6)`,
        [meta.txHash, meta.logIndex, meta.blockNumber, eventName, payload, error]
      );
    try {
      return await db.tx(async (t) => {
        const seen = await t.one("SELECT 1 AS x FROM chain_events WHERE tx_hash = $1 AND log_index = $2", [
          meta.txHash,
          meta.logIndex,
        ]);
        if (seen) return false;
        await record(t, null);
        await handler(t, args, meta);
        return true;
      });
    } catch (e) {
      if (!isDataError(e)) throw e;
      // Giao dịch trên đã rollback; ghi lại sự kiện kèm lý do để quản trị viên xem, rồi cho đồng bộ đi tiếp.
      logger.warn(`[indexer] không áp dụng được ${eventName} ${meta.txHash}#${meta.logIndex}: ${e.message}`);
      await record(db, e.message.slice(0, 500));
      return true;
    }
  }

  // ---------- Đồng bộ với chuỗi ----------

  async function lastSyncedBlock() {
    const row = await db.one("SELECT last_block FROM sync_state WHERE id = 1");
    return row ? Number(row.last_block) : startBlock - 1;
  }

  async function saveSyncedBlock(n) {
    await db.query(
      "INSERT INTO sync_state (id, last_block) VALUES (1, $1) ON CONFLICT (id) DO UPDATE SET last_block = excluded.last_block",
      [n]
    );
  }

  let head = null; // khối mới nhất nhìn thấy ở lần đồng bộ gần nhất
  let lastError = null;

  /** Tình trạng đồng bộ cho /api/health: độ trễ và số sự kiện không áp dụng được. */
  async function status() {
    const last = await lastSyncedBlock();
    const failed = await db.one("SELECT COUNT(*) AS n FROM chain_events WHERE error IS NOT NULL");
    return {
      last_block: last,
      head_block: head,
      lag_blocks: head === null ? null : Math.max(head - last, 0),
      failed_events: Number(failed.n),
      healthy: head !== null && !lastError,
    };
  }

  /**
   * Đồng bộ từ khối kế tiếp tới khối đã đủ số xác nhận. Trả về số sự kiện mới đã ghi.
   * Chờ thêm vài khối để không ghi vào CSDL những giao dịch có thể bị đảo lại khi chuỗi tổ chức lại (reorg).
   */
  async function syncOnce() {
    head = await nft.runner.provider.getBlockNumber();
    const latest = head - confirmations;
    let from = (await lastSyncedBlock()) + 1;
    let applied = 0;
    const blockTime = new Map();

    while (from <= latest) {
      const to = Math.min(from + chunkSize - 1, latest);
      const logs = (await nft.queryFilter("*", from, to))
        .filter((l) => l.fragment && handlers[l.fragment.name])
        .sort((x, y) => x.blockNumber - y.blockNumber || x.index - y.index);

      for (const log of logs) {
        if (!blockTime.has(log.blockNumber)) {
          const b = await nft.runner.provider.getBlock(log.blockNumber);
          blockTime.set(log.blockNumber, new Date(b.timestamp * 1000));
        }
        const ok = await applyEvent(log.fragment.name, decodeArgs(log), {
          txHash: log.transactionHash,
          logIndex: log.index,
          blockNumber: log.blockNumber,
          timestamp: blockTime.get(log.blockNumber),
        });
        if (ok) applied++;
      }
      await saveSyncedBlock(to);
      from = to + 1;
    }
    return applied;
  }

  /** Chạy syncOnce định kỳ; trả về hàm dừng. */
  function start(intervalMs) {
    let stopped = false;
    let timer;
    const tick = async () => {
      try {
        const n = await syncOnce();
        lastError = null;
        if (n) logger.log(`[indexer] đã đồng bộ ${n} sự kiện`);
      } catch (e) {
        lastError = e.message;
        logger.error("[indexer] lỗi đồng bộ:", e.message);
      }
      if (!stopped) timer = setTimeout(tick, intervalMs);
    };
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }

  return { applyEvent, syncOnce, start, status };
}

module.exports = { createIndexer, decodeArgs };
