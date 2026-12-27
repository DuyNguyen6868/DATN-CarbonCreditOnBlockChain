"use client";
import Link from "next/link";
import { useState } from "react";
import { api, uploadFile } from "@/lib/api";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, fmt, date, sum, PageHeader, Section, Stat, Badge, Empty, Field, Notice, Tabs, RequestSteps,
} from "@/components/ui";

// Các trường chủ dự án được sửa (khớp EDITABLE ở backend/src/routes/projects.js). Mã dự án và trạng thái
// không sửa được ở đây: mã dự án là khóa chống phát hành kép, trạng thái do cơ quan quản lý đổi.
const EDIT_FIELDS = [
  ["project_name", "Tên dự án"],
  ["program", "Chương trình / tiêu chuẩn"],
  ["methodology", "Phương pháp luận"],
  ["sector", "Lĩnh vực"],
  ["project_type", "Loại dự án"],
  ["project_developer", "Đơn vị phát triển dự án"],
  ["project_link", "Liên kết dự án"],
];

function Msg({ msg }) {
  if (!msg) return null;
  return <Notice tone={msg.ok ? "ok" : "danger"}>{msg.text}</Notice>;
}

/** Biểu mẫu sửa thông tin dự án (PATCH /api/projects/:id). */
function EditProjectForm({ project, onSaved, onCancel }) {
  const init = Object.fromEntries([...EDIT_FIELDS.map(([k]) => [k, project[k] || ""]), ["description", project.description || ""]]);
  const [f, setF] = useState(init);
  const [msg, setMsg] = useState(null);

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    try {
      const changed = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== init[k]));
      if (f.project_name.trim() === "") throw new Error("Tên dự án không được để trống");
      if (!Object.keys(changed).length) return setMsg({ ok: false, text: "Không có thay đổi" });
      const updated = await api(`/projects/${project.id}`, { method: "PATCH", body: changed });
      setMsg({ ok: true, text: "Đã lưu thay đổi" });
      onSaved(updated);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
  }

  return (
    <form className="panel mt-3" onSubmit={save}>
      <div className="panel-head">
        <h3>Sửa dự án {project.project_id}</h3>
        <span className="xs muted">Mã dự án và trạng thái không sửa được ở đây</span>
      </div>
      <div className="form-grid">
        {EDIT_FIELDS.map(([k, label]) => (
          <Field key={k} label={label} required={k === "project_name"}>
            <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} required={k === "project_name"} />
          </Field>
        ))}
        <Field label="Mô tả" wide>
          <textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </Field>
      </div>
      <div className="form-actions mt-3">
        <button type="submit">Lưu thay đổi</button>
        <button type="button" className="ghost" onClick={onCancel}>Đóng</button>
        <Msg msg={msg} />
      </div>
    </form>
  );
}

/** Gắn hồ sơ thiết kế dự án (PDD) đã được VVB thẩm định với dự án (POST /api/projects/:id/validations). */
function PddForm({ projects }) {
  const [v, setV] = useState({ project_id: "", validation_body: "", validation_date: "", file: null });
  const [msg, setMsg] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    try {
      if (!v.file) throw new Error("Chọn tệp PDD");
      const doc = await uploadFile(v.file);
      await api(`/projects/${v.project_id}/validations`, {
        method: "POST",
        body: { document_hash: doc.sha3_hash, validation_body: v.validation_body, validation_date: v.validation_date || undefined },
      });
      setMsg({ ok: true, text: `Đã gắn hồ sơ PDD (mã băm ${doc.sha3_hash.slice(0, 10)}…) với dự án` });
      setV({ ...v, file: null });
      e.target.reset();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
  }

  return (
    <form onSubmit={submit}>
      <p className="muted small mb-3">
        Hồ sơ thiết kế dự án đã được VVB thẩm định; tệp được lưu ở máy chủ, mã băm keccak256 hiện công khai trên trang dự án.
      </p>
      <div className="form-grid">
        <Field label="Dự án" required>
          <select value={v.project_id} onChange={(e) => setV({ ...v, project_id: e.target.value })} required>
            <option value="">-- chọn --</option>
            {projects?.map((x) => (
              <option key={x.id} value={x.id}>
                {x.project_id} · {x.project_name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tổ chức thẩm định thiết kế (VVB)" required>
          <input value={v.validation_body} onChange={(e) => setV({ ...v, validation_body: e.target.value })} required />
        </Field>
        <Field label="Ngày thẩm định">
          <input type="date" value={v.validation_date} onChange={(e) => setV({ ...v, validation_date: e.target.value })} />
        </Field>
        <Field label="Tệp PDD" required>
          <input type="file" onChange={(e) => setV({ ...v, file: e.target.files[0] })} required />
        </Field>
      </div>
      <div className="form-actions mt-3">
        <button type="submit">Gắn hồ sơ</button>
        <Msg msg={msg} />
      </div>
    </form>
  );
}

const EMPTY_PROJECT = {
  project_id: "",
  project_name: "",
  program: "VCS",
  methodology: "",
  sector: "",
  project_type: "",
  project_developer: "",
  in_country_region: "",
  description: "",
};

export default function OwnerPage() {
  const { user, ready } = useWallet();
  const me = user?.wallet_address;
  const projects = useLoad(() => (me ? api(`/projects?owner=${me}`) : Promise.resolve([])), [me]);
  const requests = useLoad(() => (me ? api("/issuance-requests") : Promise.resolve([])), [me]);

  const [p, setP] = useState(EMPTY_PROJECT);
  const [pMsg, setPMsg] = useState(null);
  const [r, setR] = useState({ project_id: "", vintage_year: new Date().getFullYear() - 1, quantity: "", file: null });
  const [rMsg, setRMsg] = useState(null);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState("request");

  if (!ready) return <Status loading />;
  if (!user) return <Empty title="Chưa kết nối ví">Bấm &ldquo;Kết nối MetaMask&rdquo; bằng tài khoản Chủ dự án.</Empty>;
  if (user.role !== "PROJECT_OWNER")
    return <Empty title="Trang này dành cho chủ dự án">Hãy kết nối ví có vai trò Chủ dự án.</Empty>;

  function jumpToTab(nextTab) {
    setTab(nextTab);
    document.getElementById("thao-tac")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function createProject(e) {
    e.preventDefault();
    setPMsg(null);
    try {
      const { in_country_region, ...rest } = p;
      await api("/projects", {
        method: "POST",
        body: {
          ...rest,
          locations: in_country_region ? [{ in_country_region }] : [],
          stakeholders: p.project_developer ? [{ organization: p.project_developer, stakeholder_role: "Project Developer" }] : [],
        },
      });
      setP(EMPTY_PROJECT);
      setPMsg({ ok: true, text: "Đã đăng ký dự án" });
      projects.reload();
    } catch (err) {
      setPMsg({ ok: false, text: err.message });
    }
  }

  async function submitRequest(e) {
    e.preventDefault();
    setRMsg(null);
    try {
      if (!r.file) throw new Error("Chọn tệp báo cáo giám sát");
      const doc = await uploadFile(r.file);
      await api("/issuance-requests", {
        method: "POST",
        body: { project_id: r.project_id, vintage_year: r.vintage_year, quantity: r.quantity, monitoring_doc_hash: doc.sha3_hash },
      });
      setRMsg({ ok: true, text: "Đã gửi yêu cầu cấp tín chỉ, chờ VVB thẩm định" });
      requests.reload();
    } catch (err) {
      setRMsg({ ok: false, text: err.message });
    }
  }

  const field = (k, label, props = {}) => (
    <Field label={label} required={props.required} hint={props.hint}>
      <input
        value={p[k]}
        onChange={(e) => setP({ ...p, [k]: e.target.value })}
        required={props.required}
        placeholder={props.placeholder}
      />
    </Field>
  );

  const reqs = requests.data || [];
  const pending = reqs.filter((x) => x.status === "SUBMITTED" || x.status === "APPROVED").length;

  return (
    <>
      <PageHeader
        eyebrow="Chủ dự án"
        title="Dự án của tôi"
        desc="Đăng ký dự án, gắn hồ sơ thiết kế (PDD) và gửi yêu cầu cấp tín chỉ kèm báo cáo giám sát. Tín chỉ được phát hành vào ví này sau khi VVB phê duyệt và cơ quan quản lý ký."
        actions={
          <div className="quick-links">
            <button type="button" className="ghost sm" onClick={() => jumpToTab("request")}>
              Biểu mẫu yêu cầu cấp
            </button>
            <button type="button" className="ghost sm" onClick={() => jumpToTab("project")}>
              Biểu mẫu đăng ký dự án
            </button>
            <button type="button" className="ghost sm" onClick={() => jumpToTab("pdd")}>
              Biểu mẫu gắn PDD
            </button>
          </div>
        }
      />
      <div className="stats">
        <Stat label="Dự án của tôi" value={fmt(projects.data?.length)} unit="dự án" />
        <Stat label="Yêu cầu đang xử lý" value={fmt(pending)} unit="yêu cầu" tone="warn" hint="Chờ VVB hoặc chờ phát hành" />
        <Stat label="Đã được phát hành" value={fmt(sum(projects.data, "issued"))} unit="tCO₂e" tone="ok" />
        <Stat label="Đã bị hủy (bù trừ)" value={fmt(sum(projects.data, "retired"))} unit="tCO₂e" tone="danger" />
      </div>

      <Section title="Danh sách dự án" count={projects.data?.length}>
        <Status {...projects} onRetry={projects.reload} />
        {projects.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã dự án</th>
                  <th className="col-text">Tên dự án</th>
                  <th>Trạng thái</th>
                  <th className="num">Đã phát hành</th>
                  <th className="num">Đã hủy</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {projects.data.map((x) => (
                  <tr key={x.id}>
                    <td className="nowrap">
                      <Link href={`/projects/${x.id}`} className="mono strong">
                        {x.project_id}
                      </Link>
                    </td>
                    <td className="col-text">{x.project_name}</td>
                    <td><Badge status={x.project_status} /></td>
                    <td className="num">{fmt(x.issued)}</td>
                    <td className="num">{fmt(x.retired)}</td>
                    <td className="text-right">
                      <button type="button" className="ghost sm" onClick={() => setEditing(x)}>
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))}
                {!projects.data.length && (
                  <tr>
                    <td colSpan={6} className="empty">
                      Chưa có dự án. Dùng thẻ &ldquo;Đăng ký dự án mới&rdquo; ở mục Thao tác.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {editing && (
          <EditProjectForm
            key={editing.id}
            project={editing}
            onSaved={(u) => {
              setEditing(u);
              projects.reload();
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Section>

      <Section
        title="Yêu cầu cấp tín chỉ"
        count={reqs.length}
        desc="Theo dõi từng yêu cầu qua ba bước: gửi, VVB thẩm định, cơ quan quản lý phát hành."
      >
        <Status {...requests} onRetry={requests.reload} />
        {requests.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Dự án</th>
                  <th>Vintage</th>
                  <th className="num">Số lượng</th>
                  <th>Trạng thái</th>
                  <th>Tiến trình</th>
                  <th>Ghi chú VVB</th>
                  <th>Ngày gửi</th>
                </tr>
              </thead>
              <tbody>
                {reqs.map((x) => (
                  <tr key={x.id}>
                    <td className="tabular">#{x.id}</td>
                    <td className="nowrap mono">{x.registry_project_id}</td>
                    <td className="tabular">{x.vintage_year}</td>
                    <td className="num">{fmt(x.quantity)} tCO₂e</td>
                    <td>
                      <Badge status={x.status} />
                      {x.token_id ? <span className="cell-sub">→ lô #{x.token_id}</span> : null}
                    </td>
                    <td><RequestSteps status={x.status} /></td>
                    <td>{x.review_note || <span className="muted">—</span>}</td>
                    <td className="tabular nowrap">{date(x.created_at)}</td>
                  </tr>
                ))}
                {!reqs.length && (
                  <tr>
                    <td colSpan={8} className="empty">
                      Chưa gửi yêu cầu nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Thao tác" id="thao-tac">
        <div className="panel">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              ["request", "Gửi yêu cầu cấp tín chỉ"],
              ["project", "Đăng ký dự án mới"],
              ["pdd", "Gắn hồ sơ thiết kế dự án (PDD)"],
            ]}
          />

          {tab === "request" && (
            <form onSubmit={submitRequest}>
              <p className="muted small mb-3">
                Báo cáo giám sát cho biết lượng phát thải đã giảm trong năm; VVB sẽ đối chiếu trước khi phê duyệt.
              </p>
              <div className="form-grid">
                <Field label="Dự án" required>
                  <select value={r.project_id} onChange={(e) => setR({ ...r, project_id: e.target.value })} required>
                    <option value="">-- chọn --</option>
                    {projects.data?.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.project_id} · {x.project_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Năm giảm phát thải (vintage)" required>
                  <input
                    type="number"
                    value={r.vintage_year}
                    onChange={(e) => setR({ ...r, vintage_year: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Số lượng (tCO₂e)" required hint="1 tín chỉ = 1 tấn CO₂ tương đương">
                  <input
                    type="number"
                    min="1"
                    value={r.quantity}
                    onChange={(e) => setR({ ...r, quantity: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Báo cáo giám sát" required>
                  <input type="file" onChange={(e) => setR({ ...r, file: e.target.files[0] })} required />
                </Field>
              </div>
              <div className="form-actions mt-3">
                <button type="submit">Gửi yêu cầu</button>
                <Msg msg={rMsg} />
              </div>
            </form>
          )}

          {tab === "project" && (
            <form onSubmit={createProject}>
              <p className="muted small mb-3">
                Mã dự án là duy nhất trên toàn hệ thống và không đổi được sau khi đăng ký.
              </p>
              <div className="form-grid">
                {field("project_id", "Mã dự án", { required: true, placeholder: "VN-REDD-0001" })}
                {field("project_name", "Tên dự án", { required: true })}
                {field("program", "Chương trình / tiêu chuẩn")}
                {field("methodology", "Phương pháp luận", { placeholder: "VD: AMS-I.D" })}
                {field("sector", "Lĩnh vực")}
                {field("project_type", "Loại dự án")}
                {field("project_developer", "Đơn vị phát triển dự án")}
                {field("in_country_region", "Tỉnh/thành")}
                <Field label="Mô tả" wide>
                  <textarea rows={3} value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} />
                </Field>
              </div>
              <div className="form-actions mt-3">
                <button type="submit">Đăng ký</button>
                <Msg msg={pMsg} />
              </div>
            </form>
          )}

          {tab === "pdd" && <PddForm projects={projects.data} />}
        </div>
      </Section>
    </>
  );
}
