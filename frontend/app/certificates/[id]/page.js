"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { deployment } from "@/lib/chain";
import { useLoad, Status, fmt, datetime, Addr, Hash, Icon, Notice } from "@/components/ui";

export default function CertificatePage() {
  const { id } = useParams();
  const c = useLoad(() => api(`/retirements/${id}`), [id]);
  if (!c.data) return <Status {...c} />;
  const d = c.data;
  return (
    <>
      <div className="row no-print" style={{ maxWidth: 900, margin: "0 auto 12px", justifyContent: "space-between" }}>
        <Link href="/lookup">← Tra cứu số sê-ri</Link>
        <button className="ghost sm" onClick={() => window.print()}>
          <Icon name="print" size={14} />
          In chứng nhận
        </button>
      </div>
      <article className="cert">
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
          <p className="muted" style={{ marginTop: 6 }}>
            Dãy sê-ri {fmt(d.serial_from)} – {fmt(d.serial_to)} · dự án {d.registry_project_id} · vintage {d.vintage_year}
          </p>
        </div>

        <div className="cert-body">
          <dl className="kv">
            <dt>Người thụ hưởng</dt><dd><b>{d.beneficiary}</b></dd>
            <dt>Số lượng</dt><dd>{fmt(d.amount)} tCO₂e</dd>
            <dt>Dãy sê-ri đã hủy</dt><dd className="mono">{d.serial_from} – {d.serial_to}</dd>
            <dt>Dự án</dt><dd>{d.registry_project_id} – {d.project_name}</dd>
            {d.project_developer && (<><dt>Đơn vị phát triển dự án</dt><dd>{d.project_developer}</dd></>)}
            <dt>Vintage</dt><dd>{d.vintage_year}</dd>
            <dt>Phương pháp luận</dt><dd>{d.methodology || "—"}</dd>
            <dt>Lý do</dt><dd>{d.reason || "—"}</dd>
            <dt>Ví thực hiện hủy</dt><dd><Addr value={d.retiree_address} full /></dd>
            <dt>Thời điểm</dt><dd>{datetime(d.retired_at)}</dd>
            <dt>Lô NFT</dt><dd>#{d.token_id}</dd>
            <dt>Mã băm báo cáo thẩm định</dt><dd><Hash value={d.document_hash} n={66} /></dd>
            <dt>Giao dịch</dt><dd><Hash value={d.tx_hash} tx n={66} /></dd>
          </dl>
        </div>

        <div className="cert-foot">
          <Notice tone="ok">
            Chứng nhận được tạo từ sự kiện CreditRetired trên hợp đồng
            {deployment ? <> CarbonCreditNFT (<span className="mono">{deployment.CarbonCreditNFT}</span>)</> : ""}; có thể
            đối chiếu trực tiếp bằng hàm getCertificate({d.certificate_id}) mà không cần tin vào máy chủ của hệ thống.
          </Notice>
        </div>
      </article>
    </>
  );
}
