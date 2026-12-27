const express = require("express");
const { ah, notFound, forbidden, conflict, badRequest } = require("../errors");
const { toText, toId, toPositiveInt, toYear, toHash, toEnum, toDate, requireFields } = require("../validate");
const { requireAuth, requireRole } = require("../auth");
const { audit } = require("../audit");
const { sendPage } = require("../paging");

const STATUSES = ["SUBMITTED", "APPROVED", "REJECTED", "MINTED"];
const FROM = `issuance_requests r JOIN projects p ON p.id = r.project_id
       LEFT JOIN verifications v ON v.document_hash = r.verification_doc_hash`;

/**
 * Quy trình yêu cầu cấp tín chỉ:
 *   SUBMITTED --(VVB approve)--> APPROVED --(cơ quan quản lý ký mintBatch, indexer thấy CreditMinted)--> MINTED
 *   SUBMITTED --(VVB reject)--> REJECTED
 * VVB chỉ phê duyệt off-chain; ví cơ quan quản lý (ADMIN, có ISSUER_ROLE) ký giao dịch mint bằng MetaMask.
 * Backend không giữ khóa riêng: API chỉ trả về tham số mint.
 */
module.exports = function issuanceRoutes({ db, config }) {
  const r = express.Router();

  async function load(id) {
    const row = await db.one(
      `SELECT r.*, p.project_id AS registry_project_id, p.project_name, p.owner_address, v.verification_body
       FROM ${FROM} WHERE r.id = $1`,
      [toId(id)]
    );
    if (!row) throw notFound("Không có yêu cầu này");
    return row;
  }

  /** Sê-ri đầu đề xuất: ngay sau sê-ri lớn nhất đã cấp của cùng dự án và vintage. */
  async function suggestSerialFrom(projectId, vintage) {
    const row = await db.one(
      "SELECT MAX(unit_block_end) AS last FROM issuances WHERE project_id = $1 AND vintage_year = $2",
      [projectId, vintage]
    );
    return Number(row?.last || 0) + 1;
  }

  function mintParams(row) {
    return {
      to: row.owner_address,
      projectId: row.registry_project_id,
      vintage: row.vintage_year,
      serialFrom: Number(row.serial_from),
      quantity: Number(row.quantity),
      documentHash: row.verification_doc_hash,
      // Lấy từ cấu hình, không lấy từ header Host: giá trị này được ghi vĩnh viễn lên chuỗi
      uri: `${config.publicBaseUrl}/api/metadata/requests/${row.id}`,
    };
  }

  /** Người gửi yêu cầu hoặc chủ dự án không được thẩm định chính yêu cầu của mình (nguyên tắc hai người). */
  function assertIndependent(req, row) {
    if ([row.requested_by, row.owner_address].includes(req.user.address))
      throw forbidden("Không được thẩm định yêu cầu của chính mình");
  }

  r.post(
    "/",
    requireRole("PROJECT_OWNER"),
    ah(async (req, res) => {
      requireFields(req.body, ["project_id", "vintage_year", "quantity", "monitoring_doc_hash"]);
      const vintage = toYear(req.body.vintage_year);
      const quantity = toPositiveInt(req.body.quantity, "quantity");
      const start = toDate(req.body.reporting_period_start, "reporting_period_start");
      const end = toDate(req.body.reporting_period_end, "reporting_period_end");
      if (start && end && start > end) throw badRequest("Kỳ giám sát có ngày bắt đầu sau ngày kết thúc");
      const docHash = toHash(req.body.monitoring_doc_hash, "monitoring_doc_hash");

      const project = await db.one("SELECT * FROM projects WHERE id = $1", [toId(req.body.project_id, "project_id")]);
      if (!project) throw notFound("Không có dự án này");
      if (project.owner_address !== req.user.address) throw forbidden("Chỉ chủ dự án được gửi yêu cầu");
      if (project.project_status === "Withdrawn") throw conflict("Dự án đã rút, không thể yêu cầu cấp");
      if (!(await db.one("SELECT id FROM documents WHERE sha3_hash = $1", [docHash])))
        throw badRequest("Báo cáo giám sát chưa được tải lên");

      const row = await db.one(
        `INSERT INTO issuance_requests
           (project_id, requested_by, vintage_year, quantity, reporting_period_start, reporting_period_end, monitoring_doc_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [project.id, req.user.address, vintage, quantity, start, end, docHash]
      );
      res.status(201).json(row);
    })
  );

  r.get(
    "/",
    requireRole("PROJECT_OWNER", "VERIFIER", "ADMIN"),
    ah(async (req, res) => {
      const conds = [];
      const params = [];
      if (req.user.role === "PROJECT_OWNER") {
        params.push(req.user.address);
        conds.push(`r.requested_by = $${params.length}`);
      }
      if (req.query.status) {
        params.push(toEnum(req.query.status, "status", STATUSES));
        conds.push(`r.status = $${params.length}`);
      }
      await sendPage(db, req, res, {
        select: "r.*, p.project_id AS registry_project_id, p.project_name, v.verification_body",
        from: FROM,
        where: conds.length ? `WHERE ${conds.join(" AND ")}` : "",
        order: "r.id DESC",
        params,
      });
    })
  );

  r.get(
    "/:id",
    requireAuth,
    ah(async (req, res) => {
      if (req.user.role === "BUYER") throw forbidden();
      const row = await load(req.params.id);
      if (req.user.role === "PROJECT_OWNER" && row.requested_by !== req.user.address) throw forbidden();
      res.json(row.status === "APPROVED" ? { ...row, mint: mintParams(row) } : row);
    })
  );

  r.post(
    "/:id/approve",
    requireRole("VERIFIER"),
    ah(async (req, res) => {
      requireFields(req.body, ["verification_doc_hash", "verification_body"]);
      const vHash = toHash(req.body.verification_doc_hash, "verification_doc_hash");
      const body = toText(req.body.verification_body, "verification_body", 255, { required: true });
      const note = toText(req.body.note, "note", 2000);
      const row = await load(req.params.id);
      assertIndependent(req, row);
      if (row.status !== "SUBMITTED") throw conflict(`Yêu cầu đang ở trạng thái ${row.status}`);
      if (!(await db.one("SELECT id FROM documents WHERE sha3_hash = $1", [vHash])))
        throw badRequest("Báo cáo thẩm định chưa được tải lên");
      // Chặn sớm phía off-chain; hợp đồng vẫn kiểm tra lại (DocumentAlreadyUsed).
      if (await db.one("SELECT id FROM verifications WHERE document_hash = $1", [vHash]))
        throw conflict("Báo cáo thẩm định này đã được dùng cho một đợt cấp khác");

      const serialFrom =
        req.body.serial_from !== undefined
          ? toPositiveInt(req.body.serial_from, "serial_from")
          : await suggestSerialFrom(row.project_id, row.vintage_year);

      await db.tx(async (t) => {
        // Điều kiện trạng thái nằm trong chính câu UPDATE: hai người duyệt cùng lúc thì chỉ một người thành công.
        const updated = await t.one(
          `UPDATE issuance_requests SET status = 'APPROVED', verification_doc_hash = $2, reviewer_address = $3,
             review_note = $4, serial_from = $5, updated_at = NOW()
           WHERE id = $1 AND status = 'SUBMITTED' RETURNING id`,
          [row.id, vHash, req.user.address, note, serialFrom]
        );
        if (!updated) throw conflict("Yêu cầu vừa được người khác xử lý");
        await t.query(
          `INSERT INTO verifications (project_id, verification_body, verifier_address, verification_date,
             reporting_period_start, reporting_period_end, document_hash)
           VALUES ($1, $2, $3, CURRENT_DATE, $4, $5, $6)`,
          [row.project_id, body, req.user.address, row.reporting_period_start, row.reporting_period_end, vHash]
        );
        await audit(t, req, "REQUEST_APPROVE", row.id, { verification_doc_hash: vHash, quantity: Number(row.quantity) });
      });
      const fresh = await load(row.id);
      res.json({ ...fresh, mint: mintParams(fresh) });
    })
  );

  r.post(
    "/:id/reject",
    requireRole("VERIFIER"),
    ah(async (req, res) => {
      const note = toText(req.body.note, "note", 2000, { required: true });
      const row = await load(req.params.id);
      assertIndependent(req, row);
      if (row.status !== "SUBMITTED") throw conflict(`Yêu cầu đang ở trạng thái ${row.status}`);
      await db.tx(async (t) => {
        const updated = await t.one(
          `UPDATE issuance_requests SET status = 'REJECTED', reviewer_address = $2, review_note = $3, updated_at = NOW()
           WHERE id = $1 AND status = 'SUBMITTED' RETURNING id`,
          [row.id, req.user.address, note]
        );
        if (!updated) throw conflict("Yêu cầu vừa được người khác xử lý");
        await audit(t, req, "REQUEST_REJECT", row.id);
      });
      res.json(await load(row.id));
    })
  );

  return r;
};
