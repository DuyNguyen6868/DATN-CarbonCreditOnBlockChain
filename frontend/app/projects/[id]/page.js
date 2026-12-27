"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, documentUrl, API_BASE } from "@/lib/api";
import { safeHref } from "@/lib/safety";
import {
  useLoad, Status, fmt, date, sum, PageHeader, Section, Stat, Badge, Addr, Hash, Icon,
} from "@/components/ui";
import SerialStrip from "@/components/SerialStrip";


export default function ProjectPage() {
  const { id } = useParams();
  const p = useLoad(() => api(`/projects/${id}`), [id]);
  const units = useLoad(() => api(`/units?project_id=${id}`), [id]);

  if (!p.data) return <Status {...p} onRetry={p.reload} />;
  const d = p.data;
  const unitList = units.data || [];
  const issued = sum(d.issuances, "unit_count");
  const retired = sum(unitList.filter((u) => u.unit_status === "Retired"), "unit_count");
  const dash = (v) => v || <span className="muted">—</span>;

  // Nhóm các khối sê-ri theo từng lô NFT để vẽ dải sê-ri phía trên bảng "Khối tín chỉ".
  const lotGroups = Object.values(
    unitList.reduce((acc, u) => {
      const key = String(u.token_id);
      if (!acc[key]) acc[key] = { tokenId: u.token_id, vintage: u.vintage_year, blocks: [] };
      acc[key].blocks.push(u);
      return acc;
    }, {})
  ).sort((a, b) => Number(a.tokenId) - Number(b.tokenId));

  return (
    <>
      <PageHeader
        eyebrow={`Dự án ${d.project_id}`}
        title={d.project_name}
        desc={d.description}
        actions={
          <a className="button ghost" href={`${API_BASE}/cadtrust/projects/${d.id}`} target="_blank" rel="noreferrer">
            <Icon name="external" size={15} />
            Xuất dữ liệu theo CAD Trust (JSON)
          </a>
        }
      >
        <div className="mt-2">
          <Badge status={d.project_status} />
        </div>
      </PageHeader>

      <div className="stats">
        <Stat label="Đã phát hành" value={fmt(issued)} unit="tCO₂e" tone="ok" hint={`${fmt(d.issuances.length)} lô NFT`} />
        <Stat label="Đã hủy (bù trừ)" value={fmt(retired)} unit="tCO₂e" tone="danger" />
        <Stat label="Còn lưu hành" value={fmt(issued - retired)} unit="tCO₂e" tone="info" hint="Trong ví hoặc trong pool" />
        <Stat
          label="Hồ sơ thẩm định"
          value={fmt(d.validations.length + d.verifications.length)}
          unit="tệp"
          hint={`${d.validations.length} PDD, ${d.verifications.length} báo cáo thẩm định`}
        />
      </div>

      <Section title="Thông tin dự án">
        <div className="panel">
          <dl className="kv-grid">
            <div><dt>Mã dự án</dt><dd className="mono">{d.project_id}</dd></div>
            <div><dt>Chương trình / tiêu chuẩn</dt><dd>{dash(d.program)}</dd></div>
            <div><dt>Phương pháp luận</dt><dd>{dash(d.methodology)}</dd></div>
            <div><dt>Lĩnh vực</dt><dd>{dash(d.sector)}</dd></div>
            <div><dt>Loại dự án</dt><dd>{dash(d.project_type)}</dd></div>
            <div><dt>Đơn vị phát triển</dt><dd>{dash(d.project_developer)}</dd></div>
            <div><dt>Vị trí</dt><dd>{dash(d.locations.map((l) => [l.in_country_region, l.country].filter(Boolean).join(", ")).join("; "))}</dd></div>
            <div><dt>Các bên liên quan</dt><dd>{dash(d.stakeholders.map((s) => `${s.organization} (${s.stakeholder_role})`).join("; "))}</dd></div>
            <div><dt>Ví chủ dự án</dt><dd><Addr value={d.owner_address} /></dd></div>
            <div><dt>Hệ thống đăng ký</dt><dd>{dash(d.current_registry)}</dd></div>
            {d.project_link && (
              <div><dt>Liên kết dự án</dt><dd><a href={safeHref(d.project_link)} target="_blank" rel="noreferrer">{d.project_link}</a></dd></div>
            )}
          </dl>
        </div>
      </Section>

      <Section
        title="Khối tín chỉ"
        count={units.data?.length}
        desc="Mỗi dòng là một dãy sê-ri liên tục. Khi hủy một phần, khối được tách thành phần Đã hủy và phần còn lại."
      >
        <Status {...units} onRetry={units.reload} />
        {lotGroups.length > 0 && (
          <div className="panel serial-strips-list">
            {lotGroups.map((g) => (
              <SerialStrip
                key={g.tokenId}
                blocks={g.blocks}
                title={`Lô NFT #${g.tokenId} · vintage ${g.vintage}`}
              />
            ))}
          </div>
        )}
        {units.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lô (NFT)</th>
                  <th>Vintage</th>
                  <th>Dãy sê-ri</th>
                  <th className="num">Số lượng</th>
                  <th>Trạng thái</th>
                  <th>Chủ sở hữu / người thụ hưởng</th>
                </tr>
              </thead>
              <tbody>
                {units.data.map((u) => (
                  <tr key={u.id}>
                    <td className="strong tabular">#{u.token_id}</td>
                    <td className="tabular">{u.vintage_year}</td>
                    <td className="mono tabular">{fmt(u.unit_block_start)}–{fmt(u.unit_block_end)}</td>
                    <td className="num">{fmt(u.unit_count)} tCO₂e</td>
                    <td>
                      <Badge status={u.unit_status === "Retired" ? "Retired" : u.in_pool ? "Pool" : "Held"} />
                    </td>
                    <td>
                      {u.unit_status === "Retired" ? (
                        <>
                          <Link href={`/certificates/${u.certificate_id}`} className="strong">
                            {u.retirement_beneficiary}
                          </Link>
                          <span className="cell-sub">
                            Chứng nhận #{u.certificate_id} · {date(u.retirement_date)}
                          </span>
                        </>
                      ) : (
                        <>
                          <Addr value={u.unit_owner} />
                          {u.in_pool && <span className="cell-sub">Hợp đồng CarbonPool</span>}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {!units.data.length && (
                  <tr>
                    <td colSpan={6} className="empty">
                      Dự án chưa được cấp tín chỉ.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <div className="split">
        <Section title="Hồ sơ thiết kế dự án (PDD) đã thẩm định" count={d.validations.length}>
          <div className="table-wrap">
            <table>
              <thead><tr><th className="col-text">VVB</th><th>Ngày</th><th>Hồ sơ PDD</th></tr></thead>
              <tbody>
                {d.validations.map((v) => (
                  <tr key={v.id}>
                    <td className="col-text">{v.validation_body}</td>
                    <td className="tabular nowrap">{date(v.validation_date)}</td>
                    <td><Hash value={v.document_hash} href={documentUrl(v.document_hash)} /></td>
                  </tr>
                ))}
                {!d.validations.length && <tr><td colSpan={3} className="empty">Chưa có.</td></tr>}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Các đợt thẩm định" count={d.verifications.length}>
          <div className="table-wrap">
            <table>
              <thead><tr><th className="col-text">VVB</th><th>Ngày</th><th>Báo cáo thẩm định</th></tr></thead>
              <tbody>
                {d.verifications.map((v) => (
                  <tr key={v.id}>
                    <td className="col-text">{v.verification_body}</td>
                    <td className="tabular nowrap">{date(v.verification_date)}</td>
                    <td><Hash value={v.document_hash} href={documentUrl(v.document_hash)} /></td>
                  </tr>
                ))}
                {!d.verifications.length && <tr><td colSpan={3} className="empty">Chưa có.</td></tr>}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      <Section title="Đợt cấp" count={d.issuances.length} desc="Mỗi đợt cấp là một giao dịch mintBatch do cơ quan quản lý ký.">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lô NFT</th>
                <th>Vintage</th>
                <th>Dãy sê-ri</th>
                <th className="num">Số lượng</th>
                <th>Ngày phát hành</th>
                <th>Ví phát hành</th>
                <th>Giao dịch mint</th>
              </tr>
            </thead>
            <tbody>
              {d.issuances.map((i) => (
                <tr key={i.id}>
                  <td className="strong tabular">#{i.token_id}</td>
                  <td className="tabular">{i.vintage_year}</td>
                  <td className="mono tabular">{fmt(i.unit_block_start)}–{fmt(i.unit_block_end)}</td>
                  <td className="num">{fmt(i.unit_count)} tCO₂e</td>
                  <td className="tabular nowrap">{date(i.issued_at)}</td>
                  <td><Addr value={i.issuer_address} /></td>
                  <td><Hash value={i.tx_hash} tx /></td>
                </tr>
              ))}
              {!d.issuances.length && <tr><td colSpan={7} className="empty">Chưa có đợt cấp.</td></tr>}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
