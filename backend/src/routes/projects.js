const express = require("express");
const { ah, notFound, forbidden, conflict, badRequest } = require("../errors");
const { requireFields, toText, toProjectCode, toId, toAddress, toHash, toEnum, toDate, toHttpUrl, toList } = require("../validate");
const { requireRole } = require("../auth");
const { audit } = require("../audit");
const { sendPage } = require("../paging");

// Trường chủ dự án sửa được và hàm kiểm tra tương ứng (độ dài theo cột trong schema.sql).
const text = (max) => (v, f) => toText(v, f, max);
const FIELDS = {
  project_name: (v, f) => toText(v, f, 255, { required: true }),
  program: text(100),
  project_link: (v, f) => toHttpUrl(v, f, 500),
  project_developer: text(255),
  sector: text(100),
  project_type: text(100),
  covered_by_ndc: text(50),
  methodology: text(100),
  description: text(5000),
};
const EDITABLE = Object.keys(FIELDS);
const STATUSES = ["Listed", "Validated", "Registered", "Completed", "Withdrawn"];

module.exports = function projectRoutes({ db }) {
  const r = express.Router();

  // Công khai: danh sách dự án, lọc theo trạng thái/chủ dự án, kèm tổng tín chỉ đã cấp và đã hủy.
  r.get(
    "/",
    ah(async (req, res) => {
      const conds = [];
      const params = [];
      if (req.query.status) {
        params.push(toEnum(req.query.status, "status", STATUSES));
        conds.push(`p.project_status = $${params.length}`);
      }
      if (req.query.owner) {
        params.push(toAddress(req.query.owner, "owner"));
        conds.push(`p.owner_address = $${params.length}`);
      }
      const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
      await sendPage(db, req, res, { select: "p.*", from: "projects p", where, order: "p.id DESC", params }, async (projects) => {
        if (!projects.length) return projects;
        const totals = await db.many(
          `SELECT i.project_id, u.unit_status, SUM(u.unit_count) AS total
           FROM units u JOIN issuances i ON u.issuance_id = i.id
           WHERE i.project_id IN (${projects.map((_, i) => `$${i + 1}`).join(", ")})
           GROUP BY i.project_id, u.unit_status`,
          projects.map((p) => p.id)
        );
        for (const p of projects) {
          const t = totals.filter((x) => x.project_id === p.id);
          p.held = Number(t.find((x) => x.unit_status === "Held")?.total || 0);
          p.retired = Number(t.find((x) => x.unit_status === "Retired")?.total || 0);
          p.issued = p.held + p.retired;
        }
        return projects;
      });
    })
  );

  r.get(
    "/:id",
    ah(async (req, res) => {
      const p = await db.one("SELECT * FROM projects WHERE id = $1", [toId(req.params.id)]);
      if (!p) throw notFound("Không có dự án này");
      const [locations, stakeholders, validations, verifications, issuances] = await Promise.all([
        db.many("SELECT * FROM project_locations WHERE project_id = $1", [p.id]),
        db.many("SELECT * FROM stakeholders WHERE project_id = $1", [p.id]),
        db.many("SELECT * FROM validations WHERE project_id = $1 ORDER BY id", [p.id]),
        db.many("SELECT * FROM verifications WHERE project_id = $1 ORDER BY verification_date", [p.id]),
        db.many("SELECT * FROM issuances WHERE project_id = $1 ORDER BY token_id", [p.id]),
      ]);
      res.json({ ...p, locations, stakeholders, validations, verifications, issuances });
    })
  );

  r.post(
    "/",
    requireRole("PROJECT_OWNER"),
    ah(async (req, res) => {
      requireFields(req.body, ["project_id", "project_name"]);
      const code = toProjectCode(req.body.project_id);
      const values = EDITABLE.map((c) => FIELDS[c](req.body[c], c));
      const locations = toList(req.body.locations, "locations").map((l) => [
        toText(l.country, "country", 100) || "Viet Nam",
        toText(l.in_country_region, "in_country_region", 255),
        toText(l.geographic_identifier, "geographic_identifier", 255),
      ]);
      const stakeholders = toList(req.body.stakeholders, "stakeholders").map((s) => [
        toText(s.organization, "organization", 255, { required: true }),
        toText(s.stakeholder_role, "stakeholder_role", 100, { required: true }),
      ]);
      const exists = await db.one("SELECT id FROM projects WHERE project_id = $1", [code]);
      if (exists) throw conflict("Mã dự án đã tồn tại");

      const project = await db.tx(async (t) => {
        const cols = ["project_id", "owner_address", ...EDITABLE];
        const vals = [code, req.user.address, ...values];
        const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
        const p = await t.one(`INSERT INTO projects (${cols.join(", ")}) VALUES (${placeholders}) RETURNING *`, vals);
        for (const l of locations) {
          await t.query(
            `INSERT INTO project_locations (project_id, country, in_country_region, geographic_identifier)
             VALUES ($1, $2, $3, $4)`,
            [p.id, ...l]
          );
        }
        for (const s of stakeholders) {
          await t.query("INSERT INTO stakeholders (project_id, organization, stakeholder_role) VALUES ($1, $2, $3)", [
            p.id,
            ...s,
          ]);
        }
        return p;
      });
      res.status(201).json(project);
    })
  );

  r.patch(
    "/:id",
    requireRole("PROJECT_OWNER", "ADMIN"),
    ah(async (req, res) => {
      const p = await db.one("SELECT * FROM projects WHERE id = $1", [toId(req.params.id)]);
      if (!p) throw notFound("Không có dự án này");
      if (req.user.role === "PROJECT_OWNER" && p.owner_address !== req.user.address)
        throw forbidden("Chỉ chủ dự án được sửa");

      // Tên cột lấy từ danh sách cố định FIELDS, không lấy từ khóa người dùng gửi lên
      const fields = EDITABLE.filter((c) => req.body[c] !== undefined);
      const values = fields.map((c) => FIELDS[c](req.body[c], c));
      // Chỉ cơ quan quản lý đổi trạng thái dự án (Listed -> Registered ...)
      if (req.body.project_status !== undefined) {
        if (req.user.role !== "ADMIN") throw forbidden("Chỉ ADMIN đổi trạng thái dự án");
        fields.push("project_status");
        values.push(toEnum(req.body.project_status, "project_status", STATUSES));
      }
      if (!fields.length) return res.json(p);
      const sets = fields.map((c, i) => `${c} = $${i + 2}`).join(", ");
      const updated = await db.tx(async (t) => {
        await audit(t, req, "PROJECT_UPDATE", p.project_id, { fields, status: req.body.project_status });
        return t.one(`UPDATE projects SET ${sets}, updated_at = NOW() WHERE id = $1 RETURNING *`, [p.id, ...values]);
      });
      res.json(updated);
    })
  );

  // Gắn hồ sơ thiết kế dự án (PDD) đã được VVB thẩm định với dự án: ghi một dòng bảng validations
  // (CAD Trust: Validations). Tệp phải được tải lên trước qua POST /api/documents.
  r.post(
    "/:id/validations",
    requireRole("PROJECT_OWNER"),
    ah(async (req, res) => {
      requireFields(req.body, ["document_hash", "validation_body"]);
      const p = await db.one("SELECT * FROM projects WHERE id = $1", [toId(req.params.id)]);
      if (!p) throw notFound("Không có dự án này");
      if (p.owner_address !== req.user.address) throw forbidden("Chỉ chủ dự án được gắn hồ sơ");
      const hash = toHash(req.body.document_hash, "document_hash");
      if (!(await db.one("SELECT id FROM documents WHERE sha3_hash = $1", [hash])))
        throw badRequest("Hồ sơ PDD chưa được tải lên");
      if (await db.one("SELECT id FROM validations WHERE project_id = $1 AND document_hash = $2", [p.id, hash]))
        throw conflict("Hồ sơ này đã được gắn với dự án");
      const date = toDate(req.body.validation_date, "validation_date");
      const row = await db.one(
        `INSERT INTO validations (project_id, validation_body, validation_date, document_hash)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [p.id, toText(req.body.validation_body, "validation_body", 255, { required: true }), date, hash]
      );
      res.status(201).json(row);
    })
  );

  return r;
};
