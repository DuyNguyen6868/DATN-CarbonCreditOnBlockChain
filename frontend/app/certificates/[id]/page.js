"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { deployment } from "@/lib/chain";
import { useLoad, Status, fmt, datetime, Addr, Hash, Icon, Notice, Empty } from "@/components/ui";

export default function CertificatePage() {
  const { id } = useParams();
  const c = useLoad(() => api(`/retirements/${id}`), [id]);

  if (c.loading || c.error) return <Status {...c} onRetry={c.reload} />;
  if (!c.data) {
    return (
      <Empty title="Không tìm thấy chứng nhận">
        Chứng nhận #{id} không tồn tại. <Link href="/lookup">Quay lại tra cứu số sê-ri</Link>.
      </Empty>
    );
  }

  const d = c.data;
  return (
    <>
      <div className="cert-toolbar no-print">
        <Link href="/lookup">← Tra cứu số sê-ri</Link>
        <button type="button" className="ghost sm" onClick={() => window.print()}>
          <Icon name="print" size={14} />
          In chứng nhận
        </button>
      </div>

      <article className="cert">
        <div className="cert-inner">
          <header className="cert-head">
            <div>
              <div className="t">Carbon Registry · Sổ đăng ký tín chỉ các-bon</div>
              <h1>Chứng nhận hủy tín chỉ các-bon</h1>
            </div>
            <span className="no">Số #{d.certificate_id}</span>
          </header>

          <div className="cert-hero">
            <div className="big">
              {fmt(d.amount)}
              <small>tCO₂e</small>
            </div>
            <p className="for">đã được hủy vĩnh viễn để bù trừ phát thải, thay mặt cho</p>
            <div className="who">{d.beneficiary}</div>
            <p className="muted small mt-2 m-0">
              Dãy sê-ri <span className="mono">{fmt(d.serial_from)} – {fmt(d.serial_to)}</span> · dự án{" "}
              <span className="mono">{d.registry_project_id}</span> · vintage {d.vintage_year}
            </p>
          </div>

          <div className="cert-body">
            <dl className="kv">
              <dt>Người thụ hưởng</dt>
              <dd className="strong">{d.beneficiary}</dd>
              <dt>Số lượng</dt>
              <dd className="tabular">{fmt(d.amount)} tCO₂e</dd>
              <dt>Dãy sê-ri đã hủy</dt>
              <dd className="mono tabular">{fmt(d.serial_from)} – {fmt(d.serial_to)}</dd>
              <dt>Dự án</dt>
              <dd>
                <span className="mono">{d.registry_project_id}</span> – {d.project_name}
              </dd>
              {d.project_developer && (
                <>
                  <dt>Đơn vị phát triển dự án</dt>
                  <dd>{d.project_developer}</dd>
                </>
              )}
              <dt>Vintage</dt>
              <dd className="tabular">{d.vintage_year}</dd>
              <dt>Phương pháp luận</dt>
              <dd>{d.methodology || "—"}</dd>
              <dt>Lý do</dt>
              <dd>{d.reason || "—"}</dd>
              <dt>Ví thực hiện hủy</dt>
              <dd><Addr value={d.retiree_address} full /></dd>
              <dt>Thời điểm</dt>
              <dd className="tabular">{datetime(d.retired_at)}</dd>
              <dt>Lô NFT</dt>
              <dd className="tabular">#{d.token_id}</dd>
              <dt>Mã băm báo cáo thẩm định</dt>
              <dd><Hash value={d.document_hash} full /></dd>
              <dt>Giao dịch</dt>
              <dd><Hash value={d.tx_hash} tx full /></dd>
            </dl>
          </div>

          <div className="cert-foot">
            <Notice tone="ok">
              Chứng nhận được tạo từ sự kiện <span className="mono">CreditRetired</span> trên hợp đồng
              {deployment ? (
                <>
                  {" "}
                  CarbonCreditNFT (<span className="cert-contract-addr">{deployment.CarbonCreditNFT}</span>)
                </>
              ) : (
                ""
              )}
              ; có thể đối chiếu trực tiếp bằng hàm <span className="mono">getCertificate({d.certificate_id})</span> mà
              không cần tin vào máy chủ của hệ thống.
            </Notice>
          </div>
        </div>
      </article>
    </>
  );
}
