"use client";
import Link from "next/link";
import { useState } from "react";
import { api, uploadFile, documentUrl } from "@/lib/api";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, ActionButton, fmt, date, PageHeader, Section, Stat, Badge, Hash, Addr, Empty, Field, Notice,
  RequestSteps, Icon,
} from "@/components/ui";

/**
 * Màn hình VVB: xem yêu cầu, tải báo cáo thẩm định, phê duyệt hoặc từ chối kèm ghi chú (off-chain).
 * VVB không phát hành: sau khi phê duyệt, cơ quan quản lý (ISSUER_ROLE) ký mintBatch ở trang /admin.
 */
function RequestRow({ req, onChanged }) {
  const [file, setFile] = useState(null);
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const isPending = req.status === "SUBMITTED";

  async function approve() {
    if (!file || !body) throw new Error("Cần tệp báo cáo thẩm định và tên tổ chức VVB");
    const doc = await uploadFile(file);
    await api(`/issuance-requests/${req.id}/approve`, {
      method: "POST",
      body: { verification_doc_hash: doc.sha3_hash, verification_body: body, note },
    });
    setTimeout(onChanged, 1500);
    return { text: "Đã phê duyệt. Yêu cầu chuyển sang cơ quan quản lý để phát hành." };
  }

  async function reject() {
    if (!note) throw new Error("Nhập lý do từ chối vào ô Ghi chú");
    await api(`/issuance-requests/${req.id}/reject`, { method: "POST", body: { note } });
    onChanged();
    return { text: "Đã từ chối" };
  }

  return (
    <article className={`panel ${isPending ? "panel-emphasis" : "panel-muted"}`}>
      <div className="panel-head">
        <div className="card-title">
          <h3>Yêu cầu #{req.id}</h3>
          <Badge status={req.status} />
          <RequestSteps status={req.status} />
        </div>
        <span className="amount">
          {fmt(req.quantity)}
          <small>tCO₂e</small>
        </span>
      </div>

      <div className={isPending ? "split" : "stack-md"}>
        <div className="stack-md">
          <dl className="kv-grid">
            <div>
              <dt>Dự án</dt>
              <dd>
                <Link href={`/projects/${req.project_id}`} className="mono strong">
                  {req.registry_project_id}
                </Link>
                <span className="cell-sub">{req.project_name}</span>
              </dd>
            </div>
            <div>
              <dt>Năm giảm phát thải (vintage)</dt>
              <dd className="tabular">{req.vintage_year}</dd>
            </div>
            <div>
              <dt>Ngày gửi</dt>
              <dd className="tabular">{date(req.created_at)}</dd>
            </div>
            <div>
              <dt>Người gửi (chủ dự án)</dt>
              <dd>
                <Addr value={req.requested_by} />
              </dd>
            </div>
          </dl>

          <div className="box">
            <h4>Báo cáo giám sát của chủ dự án</h4>
            <div className="row mt-1">
              <a className="button ghost sm" href={documentUrl(req.monitoring_doc_hash)}>
                <Icon name="download" size={14} />
                Tải về
              </a>
              <span className="xs muted">Mã băm keccak256</span>
              <Hash value={req.monitoring_doc_hash} n={14} />
            </div>
          </div>
        </div>

        {isPending && (
          <div className="box">
            <h4>Kết luận thẩm định</h4>
            <p className="desc">
              Phê duyệt cần tên tổ chức và tệp báo cáo thẩm định (mã băm sẽ được ghi vào lô tín chỉ khi phát hành). Từ
              chối chỉ cần ghi chú lý do.
            </p>
            <div className="stack-md">
              <Field label="Tổ chức thẩm định (VVB)" required>
                <input
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="VD: Tổ chức thẩm định VVB A"
                />
              </Field>
              <Field label="Báo cáo thẩm định" required hint="Mỗi báo cáo chỉ dùng được cho một đợt cấp">
                <input type="file" onChange={(e) => setFile(e.target.files[0])} />
              </Field>
              <Field label="Ghi chú" hint="Bắt buộc khi từ chối">
                <input value={note} onChange={(e) => setNote(e.target.value)} />
              </Field>
              <div className="form-actions">
                <ActionButton label="Phê duyệt" icon="check" run={approve} />
                <ActionButton label="Từ chối" className="ghost danger-text" run={reject} />
              </div>
            </div>
          </div>
        )}
      </div>

      {req.status === "APPROVED" && (
        <div className="mt-3">
          <Notice tone="info">
            Đã phê duyệt{req.verification_body ? ` bởi ${req.verification_body}` : ""}
            {req.serial_from ? `, sê-ri đề xuất từ ${fmt(req.serial_from)}` : ""}. Đang chờ cơ quan quản lý phát hành.
          </Notice>
        </div>
      )}
    </article>
  );
}

export default function VerifierPage() {
  const { user, ready } = useWallet();
  const list = useLoad(() => (user ? api("/issuance-requests") : Promise.resolve([])), [user?.wallet_address]);

  if (!ready) return <Status loading />;
  if (!user) return <Empty title="Chưa kết nối ví">Bấm &ldquo;Kết nối MetaMask&rdquo; bằng tài khoản VVB để thẩm định yêu cầu.</Empty>;
  if (user.role !== "VERIFIER")
    return <Empty title="Trang này dành cho tổ chức thẩm định (VVB)">Hãy kết nối ví có vai trò VVB.</Empty>;

  const all = list.data || [];
  // Sắp xếp yêu cầu chờ thẩm định (SUBMITTED) lên trước yêu cầu đã duyệt chờ phát hành (APPROVED).
  const open = all
    .filter((r) => r.status === "SUBMITTED" || r.status === "APPROVED")
    .sort((a, b) => (a.status === b.status ? b.id - a.id : a.status === "SUBMITTED" ? -1 : 1));
  const done = all.filter((r) => r.status === "MINTED" || r.status === "REJECTED");
  const count = (st) => all.filter((r) => r.status === st).length;

  return (
    <>
      <PageHeader
        eyebrow="VVB · tổ chức thẩm định"
        title="Thẩm định"
        desc="Kiểm tra báo cáo giám sát của chủ dự án, rồi phê duyệt kèm báo cáo thẩm định hoặc từ chối kèm lý do. VVB không phát hành tín chỉ: yêu cầu đã duyệt chuyển sang cơ quan quản lý."
      />
      <div className="stats">
        <Stat label="Chờ thẩm định" value={fmt(count("SUBMITTED"))} unit="yêu cầu" tone="warn" hint="Cần VVB xử lý" />
        <Stat
          label="Đã duyệt, chờ phát hành"
          value={fmt(count("APPROVED"))}
          unit="yêu cầu"
          tone="info"
          hint="Cơ quan quản lý sẽ ký mintBatch"
        />
        <Stat label="Đã phát hành" value={fmt(count("MINTED"))} unit="yêu cầu" tone="ok" />
        <Stat label="Đã từ chối" value={fmt(count("REJECTED"))} unit="yêu cầu" tone="danger" />
      </div>

      <Section title="Yêu cầu đang mở" count={open.length} desc="Yêu cầu chờ thẩm định được đặt nổi bật ở trên cùng.">
        <Status {...list} onRetry={list.reload} />
        {open.map((r) => (
          <RequestRow key={r.id} req={r} onChanged={list.reload} />
        ))}
        {list.data && !open.length && (
          <Empty title="Không có yêu cầu đang chờ">Yêu cầu mới của chủ dự án sẽ hiện ở đây.</Empty>
        )}
      </Section>

      <Section title="Đã xử lý" count={done.length}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Dự án</th>
                <th>Vintage</th>
                <th className="num">Số lượng</th>
                <th>Kết quả</th>
                <th>Lô NFT</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {done.map((r) => (
                <tr key={r.id}>
                  <td className="tabular">#{r.id}</td>
                  <td className="mono">{r.registry_project_id}</td>
                  <td className="tabular">{r.vintage_year}</td>
                  <td className="num">{fmt(r.quantity)} tCO₂e</td>
                  <td>
                    <Badge status={r.status} />
                  </td>
                  <td className="tabular">{r.token_id ? `Lô #${r.token_id}` : "—"}</td>
                  <td>{r.review_note || <span className="muted">—</span>}</td>
                </tr>
              ))}
              {!done.length && (
                <tr>
                  <td colSpan={7} className="empty">
                    Chưa có yêu cầu nào được xử lý xong.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
