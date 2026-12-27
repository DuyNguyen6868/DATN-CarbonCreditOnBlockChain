"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, documentUrl } from "@/lib/api";
import { sendTx, getContracts, hasWallet } from "@/lib/chain";
import { safeHref, verifyDocument } from "@/lib/safety";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, ActionButton, fmt, date, PageHeader, Section, Stat, Badge, Addr, Hash, Empty, Notice, Icon,
  MetaMaskNotice, ROLE_LABEL,
} from "@/components/ui";

const ROLES = ["ADMIN", "VERIFIER", "PROJECT_OWNER", "BUYER"];
const STATUSES = ["Listed", "Validated", "Registered", "Completed", "Withdrawn"];
const PROJECT_STATUS_LABEL = {
  Listed: "Đã niêm yết",
  Validated: "Đã thẩm định thiết kế",
  Registered: "Đã đăng ký",
  Completed: "Hoàn thành",
  Withdrawn: "Đã rút",
};

/**
 * Cơ quan quản lý (ADMIN, ví có ISSUER_ROLE):
 *  1. tạm dừng/tiếp tục hợp đồng;
 *  2–3. phát hành (mintBatch) các yêu cầu VVB đã phê duyệt, ký bằng ví của chính cơ quan quản lý;
 *  4. phân quyền tài khoản: cấp/thu hồi ADMIN thì đồng thời grantRole/revokeRole(ISSUER_ROLE) on-chain;
 *  đổi trạng thái dự án.
 */
function MintRow({ req, onChanged }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState(false); // đã băm lại báo cáo thẩm định và khớp documentHash
  useEffect(() => {
    api(`/issuance-requests/${req.id}`)
      .then(async (d) => {
        setDetail(d);
        if (!d.mint) return;
        await verifyDocument(d.mint.documentHash);
        setChecked(true);
      })
      .catch((e) => setError(e.message));
  }, [req.id]);
  const m = detail?.mint;

  async function mint() {
    if (!m) throw new Error("Chưa tải được tham số phát hành");
    if (!checked) throw new Error("Chưa đối chiếu được báo cáo thẩm định với mã băm");
    const out = await sendTx(
      ({ nft }) => nft.mintBatch(m.to, m.projectId, m.vintage, m.serialFrom, m.quantity, m.documentHash, m.uri),
      (receipt, { nft }) => {
        const ev = receipt.logs
          .map((l) => {
            try {
              return nft.interface.parseLog(l);
            } catch {
              return null;
            }
          })
          .find((e) => e?.name === "CreditMinted");
        const lot = ev ? ` lô #${ev.args.tokenId}` : "";
        return `Đã phát hành${lot}, sê-ri ${fmt(m.serialFrom)}–${fmt(m.serialFrom + m.quantity - 1)}.`;
      }
    );
    setTimeout(onChanged, 6000); // chờ bộ đồng bộ sự kiện chuyển yêu cầu sang MINTED
    return out;
  }

  // Tham số sẽ truyền vào mintBatch: nhãn tiếng Việt · tên tham số trong hợp đồng · giá trị.
  const params = m && [
    ["Ví nhận (chủ dự án)", "to", <Addr key="to" value={m.to} />],
    ["Mã dự án", "projectId", <span key="pid" className="mono">{m.projectId}</span>],
    ["Vintage", "vintage", <span key="vin" className="tabular">{m.vintage}</span>],
    [
      "Dãy sê-ri",
      "serialFrom",
      <span key="ser" className="mono tabular">
        {fmt(m.serialFrom)} – {fmt(m.serialFrom + m.quantity - 1)}
      </span>,
    ],
    ["Số lượng", "quantity", <span key="qty" className="tabular">{fmt(m.quantity)} tCO₂e</span>],
    ["Mã băm báo cáo thẩm định", "documentHash", <Hash key="h" value={m.documentHash} />],
    [
      "URI metadata",
      "uri",
      <a key="u" href={safeHref(m.uri)} target="_blank" rel="noreferrer" className="break-anywhere">
        …/requests/{req.id}
      </a>,
    ],
  ];

  return (
    <article className="panel">
      <div className="panel-head">
        <div>
          <div className="card-title">
            <h3>Yêu cầu #{req.id}</h3>
            <Badge status={req.status} />
          </div>
          <p className="lot-meta">
            <Link href={`/projects/${req.project_id}`} className="mono strong">
              {req.registry_project_id}
            </Link>{" "}
            · {req.project_name} · vintage {req.vintage_year}
          </p>
        </div>
        <span className="amount">
          {fmt(req.quantity)}
          <small>tCO₂e</small>
        </span>
      </div>

      <div className="row-meta mb-3">
        <span>
          <span className="muted">VVB phê duyệt:</span>{" "}
          <b>{req.verification_body || <Addr value={req.reviewer_address} />}</b>
        </span>
        <span>
          <span className="muted">Ngày phê duyệt:</span> <span className="tabular">{date(req.updated_at)}</span>
        </span>
        <a href={documentUrl(req.verification_doc_hash)} className="row-nowrap">
          <Icon name="download" size={14} /> Tải báo cáo thẩm định
        </a>
      </div>

      {error && <Notice tone="danger">{error}</Notice>}
      {!error && !m && <Status loading />}

      {params && (
        <>
          <p className="xs muted mb-3">
            Kiểm tra kỹ ví nhận, dãy sê-ri và mã băm trước khi ký. Hợp đồng từ chối nếu dãy sê-ri trùng hoặc báo cáo đã
            được dùng.
          </p>
          <div className="table-wrap">
            <table className="param-table">
              <thead>
                <tr>
                  <th>Nhãn tiếng Việt</th>
                  <th>Tham số</th>
                  <th>Giá trị</th>
                </tr>
              </thead>
              <tbody>
                {params.map(([label, p, v]) => (
                  <tr key={p}>
                    <td className="param-label">{label}</td>
                    <td className="param-name">{p}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!error && (
            <p className="small muted">
              {checked
                ? "Đã tải báo cáo thẩm định, băm lại trên trình duyệt và khớp với documentHash."
                : "Đang băm lại báo cáo thẩm định để đối chiếu với documentHash…"}
            </p>
          )}
        </>
      )}

      <div className="panel-foot">
        <ActionButton label="Phát hành lô (ký bằng MetaMask)" icon="wallet" run={mint} disabled={!m || !checked} />
      </div>
    </article>
  );
}

/** Dòng tài khoản trong bảng phân quyền: chọn vai trò bằng <select> và bấm một nút áp dụng. */
function RoleEditorRow({ account, onSetRole }) {
  const [selected, setSelected] = useState(account.role);
  useEffect(() => {
    setSelected(account.role);
  }, [account.role]);

  return (
    <tr>
      <td>
        <Addr value={account.wallet_address} />
      </td>
      <td className="col-text">{account.organization || <span className="muted">—</span>}</td>
      <td>
        <Badge status={account.role} />
      </td>
      <td className="tabular nowrap">{date(account.created_at)}</td>
      <td className="col-role-edit">
        <div className="inline-ctrl">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            aria-label={`Chọn vai trò mới cho ví ${account.wallet_address}`}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]} ({r})
              </option>
            ))}
          </select>
          <ActionButton
            label="Áp dụng"
            className="ghost sm"
            disabled={selected === account.role}
            run={() => onSetRole(account.wallet_address, selected, account.role)}
          />
        </div>
      </td>
    </tr>
  );
}

/** Dòng đổi trạng thái dự án: hiện tiếng Việt kèm mã gốc, có xác nhận tại chỗ và báo lỗi bằng Notice. */
function ProjectStatusRow({ project, onChanged, onFeedback }) {
  const [pending, setPending] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    onFeedback(null);
    try {
      await api(`/projects/${project.id}`, { method: "PATCH", body: { project_status: pending } });
      onFeedback({
        ok: true,
        text: `Đã đổi trạng thái dự án ${project.project_id} sang ${PROJECT_STATUS_LABEL[pending]} (${pending}).`,
      });
      setPending("");
      onChanged();
    } catch (err) {
      onFeedback({ ok: false, text: `Không đổi được trạng thái ${project.project_id}: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td className="nowrap">
        <Link href={`/projects/${project.id}`} className="mono strong">
          {project.project_id}
        </Link>
      </td>
      <td className="col-text">{project.project_name}</td>
      <td className="num">{fmt(project.issued)} tCO₂e</td>
      <td>
        <Badge status={project.project_status} />
      </td>
      <td className="col-status-edit">
        <div className="inline-ctrl">
          <select
            value={pending || project.project_status}
            disabled={busy}
            aria-label={`Đổi trạng thái dự án ${project.project_id}`}
            onChange={(e) => {
              const val = e.target.value;
              setPending(val === project.project_status ? "" : val);
            }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABEL[s]} ({s})
              </option>
            ))}
          </select>
        </div>
        {pending && (
          <div className="status-confirm">
            <span className="xs muted">
              Đổi sang <b>{PROJECT_STATUS_LABEL[pending]}</b>?
            </span>
            <button type="button" className="sm" disabled={busy} onClick={confirm}>
              {busy ? "Đang xử lý…" : "Xác nhận"}
            </button>
            <button type="button" className="ghost sm" disabled={busy} onClick={() => setPending("")}>
              Hủy
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

export default function AdminPage() {
  const { user, ready } = useWallet();
  const isAdmin = user?.role === "ADMIN";
  const users = useLoad(() => (isAdmin ? api("/users") : Promise.resolve([])), [isAdmin]);
  const approved = useLoad(() => (isAdmin ? api("/issuance-requests?status=APPROVED") : Promise.resolve([])), [isAdmin]);
  const projects = useLoad(() => api("/projects"), []);
  const [paused, setPaused] = useState(null);
  const [projectMsg, setProjectMsg] = useState(null);

  async function readPaused() {
    try {
      const { nft } = await getContracts();
      setPaused(await nft.paused());
    } catch {
      setPaused(null);
    }
  }
  useEffect(() => {
    if (isAdmin) readPaused();
  }, [isAdmin]);

  if (!ready) return <Status loading />;
  if (!user) return <Empty title="Chưa kết nối ví">Bấm &ldquo;Kết nối MetaMask&rdquo; bằng tài khoản Cơ quan quản lý.</Empty>;
  if (!isAdmin) return <Empty title="Trang này dành cho cơ quan quản lý">Hãy kết nối ví có vai trò Cơ quan quản lý.</Empty>;

  async function setRole(address, role, current) {
    if (address === user.wallet_address && role !== "ADMIN") throw new Error("Không tự hạ vai trò của chính mình");
    // Cấp/thu hồi ISSUER_ROLE on-chain trước, rồi mới đổi off-chain để hai phía khớp nhau
    // (người dùng từ chối ký thì vai trò off-chain giữ nguyên).
    if (role === "ADMIN" && current !== "ADMIN")
      await sendTx(async ({ nft }) => nft.grantRole(await nft.ISSUER_ROLE(), address));
    if (current === "ADMIN" && role !== "ADMIN")
      await sendTx(async ({ nft }) => nft.revokeRole(await nft.ISSUER_ROLE(), address));
    await api(`/users/${address}/role`, { method: "PATCH", body: { role } });
    users.reload();
    return { text: `Đã đổi vai trò thành ${ROLE_LABEL[role]}` };
  }

  const pauseRun = (fn, text) => async () => {
    const out = await sendTx(fn, text);
    await readPaused();
    return out;
  };

  return (
    <>
      <PageHeader
        eyebrow="Cơ quan quản lý · ISSUER_ROLE"
        title="Quản trị"
        desc="Phát hành lô tín chỉ cho các yêu cầu đã được VVB phê duyệt, phân quyền tài khoản, đổi trạng thái dự án và tạm dừng hợp đồng khi có sự cố."
      />

      <div className="stats">
        <div className={`stat ${paused === null ? "" : paused ? "tone-danger" : "tone-ok"}`}>
          <div className="label">Hợp đồng CarbonCreditNFT</div>
          <div className="value value-sm">
            {paused === null ? (
              <span className="muted">Chưa đọc được trạng thái</span>
            ) : (
              <Badge status={paused ? "Paused" : "Active"} code={false} />
            )}
          </div>
          <div className="stat-actions">
            <ActionButton
              label="Tạm dừng"
              className="ghost sm"
              disabled={paused === true}
              run={pauseRun(({ nft }) => nft.pause(), "Đã tạm dừng hợp đồng")}
            />
            <ActionButton
              label="Tiếp tục"
              className="ghost sm"
              disabled={paused === false}
              run={pauseRun(({ nft }) => nft.unpause(), "Hợp đồng hoạt động lại")}
            />
          </div>
        </div>
        <Stat label="Yêu cầu chờ phát hành" value={fmt(approved.data?.length)} unit="yêu cầu" tone="info" hint="VVB đã phê duyệt" />
        <Stat label="Tài khoản" value={fmt(users.data?.length)} unit="ví" hint="Đã đăng nhập ít nhất một lần" />
        <Stat label="Dự án" value={fmt(projects.data?.length)} unit="dự án" hint="Đổi trạng thái ở cuối trang" />
      </div>
      {paused === null && !hasWallet() && (
        <div className="mt-3">
          <MetaMaskNotice compact />
        </div>
      )}

      <Section
        title="Yêu cầu đã phê duyệt, chờ phát hành"
        count={approved.data?.length}
        desc="Mỗi lần phát hành tạo một lô NFT với dãy sê-ri riêng; giao dịch do ví của cơ quan quản lý ký."
      >
        <Status {...approved} onRetry={approved.reload} />
        {approved.data?.map((r) => (
          <MintRow key={r.id} req={r} onChanged={approved.reload} />
        ))}
        {approved.data && !approved.data.length && (
          <Empty title="Không có yêu cầu chờ phát hành">Yêu cầu sẽ hiện ở đây sau khi VVB phê duyệt.</Empty>
        )}
      </Section>

      <Section
        title="Tài khoản và vai trò"
        count={users.data?.length}
        desc="Đổi sang hoặc khỏi Cơ quan quản lý sẽ mở MetaMask để cấp hoặc thu hồi ISSUER_ROLE trên hợp đồng; các vai trò khác chỉ đổi trong CSDL."
      >
        <Status {...users} onRetry={users.reload} />
        {users.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ví</th>
                  <th className="col-text">Tổ chức</th>
                  <th>Vai trò hiện tại</th>
                  <th>Ngày tạo</th>
                  <th>Đổi vai trò sang</th>
                </tr>
              </thead>
              <tbody>
                {users.data.map((u) => (
                  <RoleEditorRow key={u.wallet_address} account={u} onSetRole={setRole} />
                ))}
                {!users.data.length && (
                  <tr>
                    <td colSpan={5} className="empty">
                      Chưa có tài khoản nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section
        title="Trạng thái dự án"
        count={projects.data?.length}
        desc="Trạng thái theo CAD Trust; dự án Đã rút (Withdrawn) không gửi được yêu cầu cấp mới."
      >
        <Status {...projects} onRetry={projects.reload} />
        {projectMsg && (
          <div className="mb-3">
            <Notice tone={projectMsg.ok ? "ok" : "danger"}>{projectMsg.text}</Notice>
          </div>
        )}
        {projects.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã dự án</th>
                  <th className="col-text">Tên dự án</th>
                  <th className="num">Đã phát hành</th>
                  <th>Trạng thái hiện tại</th>
                  <th>Đổi trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {projects.data.map((p) => (
                  <ProjectStatusRow
                    key={p.id}
                    project={p}
                    onChanged={projects.reload}
                    onFeedback={setProjectMsg}
                  />
                ))}
                {!projects.data.length && (
                  <tr>
                    <td colSpan={5} className="empty">
                      Chưa có dự án nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
