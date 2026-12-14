"use client";
import { useEffect, useState } from "react";
import { api, documentUrl } from "@/lib/api";
import { sendTx, getContracts, short } from "@/lib/chain";
import { useWallet } from "@/components/WalletProvider";
import { useLoad, Status, ActionButton, fmt, date } from "@/components/ui";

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

  return (
    <div className="panel">
      <p>
        <b>Yêu cầu #{req.id}</b> · {req.registry_project_id} ({req.project_name}) · vintage {req.vintage_year} ·{" "}
        <b>{fmt(req.quantity)} tCO₂e</b> <span className={`badge ${req.status}`}>{req.status}</span>
      </p>
      <p>
        VVB: {req.verification_body || short(req.reviewer_address)}, phê duyệt ngày {date(req.updated_at)}; báo cáo thẩm định:{" "}
        <a href={documentUrl(req.verification_doc_hash)}>tải về</a>
      </p>
      {error && <p className="error">{error}</p>}
      {m && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Ví nhận</th><th>Mã dự án</th><th>Vintage</th><th>Sê-ri</th><th>Số lượng</th><th>Mã băm báo cáo thẩm định</th><th>URI metadata</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>{short(m.to)}</code></td>
                <td>{m.projectId}</td>
                <td>{m.vintage}</td>
                <td>{fmt(m.serialFrom)}–{fmt(m.serialFrom + m.quantity - 1)}</td>
                <td>{fmt(m.quantity)}</td>
                <td><code title={m.documentHash}>{m.documentHash.slice(0, 10)}…{m.documentHash.slice(-4)}</code></td>
                <td><a href={m.uri} target="_blank" rel="noreferrer">…/requests/{req.id}</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <div className="row">
        <ActionButton label="Phát hành lô (ký bằng MetaMask)" run={mint} disabled={!m} />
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

  if (!isAdmin) return <p>Trang này dành cho cơ quan quản lý.</p>;

  async function setRole(address, role, current) {
    // Cấp/thu hồi ISSUER_ROLE on-chain trước, rồi mới đổi off-chain để hai phía khớp nhau
    // (người dùng từ chối ký thì vai trò off-chain giữ nguyên).
    if (role === "ADMIN" && current !== "ADMIN")
      await sendTx(async ({ nft }) => nft.grantRole(await nft.ISSUER_ROLE(), address));
    if (current === "ADMIN" && role !== "ADMIN")
      await sendTx(async ({ nft }) => nft.revokeRole(await nft.ISSUER_ROLE(), address));
    await api(`/users/${address}/role`, { method: "PATCH", body: { role } });
    users.reload();
    return { text: `Đã đổi vai trò thành ${role}` };
  }

  const pauseRun = (fn, text) => async () => {
    const out = await sendTx(fn, text);
    await readPaused();
    return out;
  };

  return (
    <>
      <h1>Quản trị</h1>
      <div className="row panel">
        <b>Hợp đồng CarbonCreditNFT:</b>
        <span>{paused === null ? "—" : paused ? "đang tạm dừng" : "đang hoạt động"}</span>
        <ActionButton label="Tạm dừng" className="ghost" run={pauseRun(({ nft }) => nft.pause(), "Đã tạm dừng hợp đồng")} />
        <ActionButton label="Tiếp tục" className="ghost" run={pauseRun(({ nft }) => nft.unpause(), "Hợp đồng hoạt động lại")} />
      </div>

      <h2>Yêu cầu đã phê duyệt, chờ phát hành</h2>
      <Status {...approved} />
      {approved.data?.map((r) => <MintRow key={r.id} req={r} onChanged={approved.reload} />)}
      {approved.data && !approved.data.length && <p className="muted">Không có yêu cầu chờ phát hành.</p>}

      <h2>Tài khoản và vai trò</h2>
      <Status {...users} />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Ví</th><th>Tổ chức</th><th>Vai trò</th><th>Ngày tạo</th><th>Đổi vai trò</th></tr></thead>
          <tbody>
            {users.data?.map((u) => (
              <tr key={u.wallet_address}>
                <td><code>{u.wallet_address}</code></td>
                <td>{u.organization}</td>
                <td><span className="badge">{u.role}</span></td>
                <td>{date(u.created_at)}</td>
                <td className="row">
                  {ROLES.filter((r) => r !== u.role).map((r) => (
                    <ActionButton key={r} label={r} className="ghost" run={() => setRole(u.wallet_address, r, u.role)} />
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Trạng thái dự án</h2>
      <Status {...projects} />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Mã</th><th>Tên</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {projects.data?.map((p) => (
              <tr key={p.id}>
                <td>{p.project_id}</td>
                <td>{p.project_name}</td>
                <td>
                  <select
                    value={p.project_status}
                    onChange={(e) =>
                      api(`/projects/${p.id}`, { method: "PATCH", body: { project_status: e.target.value } })
                        .then(projects.reload)
                        .catch((err) => alert(err.message))
                    }
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
