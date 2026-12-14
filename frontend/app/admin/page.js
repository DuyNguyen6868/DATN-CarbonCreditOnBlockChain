"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, documentUrl } from "@/lib/api";
import { sendTx, getContracts } from "@/lib/chain";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, ActionButton, fmt, date, PageHeader, Section, Stat, Badge, Addr, Hash, Empty, Notice, Icon,
  ROLE_LABEL,
} from "@/components/ui";

const ROLES = ["ADMIN", "VERIFIER", "PROJECT_OWNER", "BUYER"];
const STATUSES = ["Listed", "Validated", "Registered", "Completed", "Withdrawn"];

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
  useEffect(() => {
    api(`/issuance-requests/${req.id}`).then(setDetail).catch((e) => setError(e.message));
  }, [req.id]);
  const m = detail?.mint;

  async function mint() {
    if (!m) throw new Error("Chưa tải được tham số phát hành");
    const out = await sendTx(
      ({ nft }) => nft.mintBatch(m.to, m.projectId, m.vintage, m.serialFrom, m.quantity, m.documentHash, m.uri),
      (receipt, { nft }) => {
        const ev = receipt.logs.map((l) => { try { return nft.interface.parseLog(l); } catch { return null; } })
          .find((e) => e?.name === "CreditMinted");
        const lot = ev ? ` lô #${ev.args.tokenId}` : "";
        return `Đã phát hành${lot}, sê-ri ${fmt(m.serialFrom)}–${fmt(m.serialFrom + m.quantity - 1)}.`;
      }
    );
    setTimeout(onChanged, 6000); // chờ bộ đồng bộ sự kiện chuyển yêu cầu sang MINTED
    return out;
  }

  // Tham số sẽ truyền vào mintBatch: nhãn tiếng Việt + tên tham số trong hợp đồng.
  const params = m && [
    ["Ví nhận (chủ dự án)", "to", <Addr key="to" value={m.to} />],
    ["Mã dự án", "projectId", m.projectId],
    ["Vintage", "vintage", m.vintage],
    ["Dãy sê-ri", "serialFrom", `${fmt(m.serialFrom)} – ${fmt(m.serialFrom + m.quantity - 1)}`],
    ["Số lượng", "quantity", `${fmt(m.quantity)} tCO₂e`],
    ["Mã băm báo cáo thẩm định", "documentHash", <Hash key="h" value={m.documentHash} />],
    [
      "URI metadata",
      "uri",
      <a key="u" href={m.uri} target="_blank" rel="noreferrer">
        …/requests/{req.id}
      </a>,
    ],
  ];

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <div className="card-title">
            <h3>Yêu cầu #{req.id}</h3>
            <Badge status={req.status} />
          </div>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            <Link href={`/projects/${req.project_id}`}>{req.registry_project_id}</Link> · {req.project_name} · vintage{" "}
            {req.vintage_year}
          </p>
        </div>
        <span className="amount">
          {fmt(req.quantity)}
          <small>tCO₂e</small>
        </span>
      </div>

      <div className="row small" style={{ marginBottom: 14, gap: "6px 18px" }}>
        <span>
          <span className="muted">VVB phê duyệt:</span> <b>{req.verification_body || <Addr value={req.reviewer_address} />}</b>
        </span>
        <span>
          <span className="muted">Ngày phê duyệt:</span> {date(req.updated_at)}
        </span>
        <a href={documentUrl(req.verification_doc_hash)} className="row" style={{ gap: 4 }}>
          <Icon name="download" size={14} /> Tải báo cáo thẩm định
        </a>
      </div>

      {error && <Notice tone="danger">{error}</Notice>}
      {params && (
        <div className="box">
          <h4>Tham số giao dịch mintBatch</h4>
          <p className="desc">Kiểm tra ví nhận, dãy sê-ri và mã băm trước khi ký. Hợp đồng từ chối nếu dãy sê-ri trùng hoặc báo cáo đã được dùng.</p>
          <dl className="kv-grid">
            {params.map(([label, p, v]) => (
              <div key={p}>
                <dt>{label}</dt>
                <dd>
                  {v}
                  <span className="param">{p}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className="panel-foot">
        <ActionButton label="Phát hành lô (ký bằng MetaMask)" icon="wallet" run={mint} disabled={!m} />
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user } = useWallet();
  const isAdmin = user?.role === "ADMIN";
  const users = useLoad(() => (isAdmin ? api("/users") : Promise.resolve([])), [isAdmin]);
  const approved = useLoad(() => (isAdmin ? api("/issuance-requests?status=APPROVED") : Promise.resolve([])), [isAdmin]);
  const projects = useLoad(() => api("/projects"), []);
  const [paused, setPaused] = useState(null);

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

  if (!isAdmin) return <Empty title="Trang này dành cho cơ quan quản lý">Hãy kết nối ví có vai trò Cơ quan quản lý.</Empty>;

  async function setRole(address, role, current) {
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
          <div className="value" style={{ fontSize: "1.25rem", display: "flex", alignItems: "center", gap: 8 }}>
            {paused === null ? (
              <span className="muted">—</span>
            ) : (
              <Badge status={paused ? "Paused" : "Active"} code={false} />
            )}
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <ActionButton label="Tạm dừng" className="ghost sm" run={pauseRun(({ nft }) => nft.pause(), "Đã tạm dừng hợp đồng")} />
            <ActionButton label="Tiếp tục" className="ghost sm" run={pauseRun(({ nft }) => nft.unpause(), "Hợp đồng hoạt động lại")} />
          </div>
        </div>
        <Stat label="Yêu cầu chờ phát hành" value={fmt(approved.data?.length)} unit="yêu cầu" tone="info" hint="VVB đã phê duyệt" />
        <Stat label="Tài khoản" value={fmt(users.data?.length)} unit="ví" hint="Đã đăng nhập ít nhất một lần" />
        <Stat label="Dự án" value={fmt(projects.data?.length)} unit="dự án" hint="Đổi trạng thái ở cuối trang" />
      </div>

      <Section
        title="Yêu cầu đã phê duyệt, chờ phát hành"
        count={approved.data?.length}
        desc="Mỗi lần phát hành tạo một lô NFT với dãy sê-ri riêng; giao dịch do ví của cơ quan quản lý ký."
      >
        <Status {...approved} />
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
        <Status {...users} />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ví</th>
                <th>Tổ chức</th>
                <th>Vai trò hiện tại</th>
                <th>Ngày tạo</th>
                <th>Đổi vai trò sang</th>
              </tr>
            </thead>
            <tbody>
              {users.data?.map((u) => (
                <tr key={u.wallet_address}>
                  <td>
                    <Addr value={u.wallet_address} />
                  </td>
                  <td>{u.organization || <span className="muted">—</span>}</td>
                  <td>
                    <Badge status={u.role} />
                  </td>
                  <td>{date(u.created_at)}</td>
                  <td>
                    <div className="row" style={{ gap: 6 }}>
                      {ROLES.filter((r) => r !== u.role).map((r) => (
                        <ActionButton key={r} label={ROLE_LABEL[r]} className="ghost sm" run={() => setRole(u.wallet_address, r, u.role)} />
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Trạng thái dự án" count={projects.data?.length} desc="Trạng thái theo CAD Trust; dự án Đã rút (Withdrawn) không gửi được yêu cầu cấp mới.">
        <Status {...projects} />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã dự án</th>
                <th>Tên dự án</th>
                <th className="num">Đã phát hành</th>
                <th>Trạng thái hiện tại</th>
                <th style={{ width: 190 }}>Đổi trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {projects.data?.map((p) => (
                <tr key={p.id}>
                  <td className="nowrap">
                    <Link href={`/projects/${p.id}`}>{p.project_id}</Link>
                  </td>
                  <td>{p.project_name}</td>
                  <td className="num">{fmt(p.issued)} tCO₂e</td>
                  <td>
                    <Badge status={p.project_status} />
                  </td>
                  <td>
                    <select
                      value={p.project_status}
                      onChange={(e) =>
                        api(`/projects/${p.id}`, { method: "PATCH", body: { project_status: e.target.value } })
                          .then(projects.reload)
                          .catch((err) => alert(err.message))
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
