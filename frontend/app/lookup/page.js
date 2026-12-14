"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { fmt, date, PageHeader, Field, Notice, Badge, Addr, Hash, Icon } from "@/components/ui";

/** Dải sê-ri của cả lô: các khối Held/Retired và vị trí số sê-ri đang tra. */
function LotRange({ blocks, serial }) {
  if (!blocks?.length) return null;
  const lo = Math.min(...blocks.map((b) => Number(b.unit_block_start)));
  const hi = Math.max(...blocks.map((b) => Number(b.unit_block_end)));
  const span = hi - lo + 1;
  const pos = (x) => `${((x - lo) / span) * 100}%`;
  return (
    <div style={{ marginTop: 18 }}>
      <div className="small strong">Các khối sê-ri của lô</div>
      <div className="range" aria-label="Dải sê-ri của lô">
        {blocks.map((b) => (
          <span
            key={b.id}
            className={`blk ${b.unit_status === "Retired" ? "retired" : "held"}`}
            style={{ left: pos(Number(b.unit_block_start)), width: `${(Number(b.unit_count) / span) * 100}%` }}
            title={`${b.unit_block_start}–${b.unit_block_end}: ${b.unit_status}`}
          />
        ))}
        <span className="pin" style={{ left: pos(Number(serial)) }} title={`Sê-ri ${serial}`} />
      </div>
      <div className="range-legend">
        <span>{fmt(lo)}</span>
        <span>{fmt(hi)}</span>
      </div>
      <div className="row small" style={{ marginTop: 6, gap: 14 }}>
        {blocks.map((b) => (
          <span key={b.id} className="row" style={{ gap: 6 }}>
            <Badge status={b.unit_status === "Retired" ? "Retired" : b.in_pool ? "Pool" : "Held"} code={false} />
            <span className="mono">
              {fmt(b.unit_block_start)}–{fmt(b.unit_block_end)}
            </span>
          </span>
        ))}
        <span className="muted">▍ = sê-ri {serial}</span>
      </div>
    </div>
  );
}

/** Tra cứu công khai: một số sê-ri đã được cấp chưa, đang do ai giữ hay đã hủy cho ai. */
export default function LookupPage() {
  const [q, setQ] = useState({ project_id: "", vintage: "", serial: "" });
  const [result, setResult] = useState(null);
  const [blocks, setBlocks] = useState(null);
  const [asked, setAsked] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function search(e) {
    e?.preventDefault();
    setError("");
    setResult(null);
    setBlocks(null);
    setBusy(true);
    try {
      const r = await api(`/units/lookup?${new URLSearchParams(q)}`);
      setResult(r);
      setAsked({ ...q });
      api(`/units?token_id=${r.token_id}`).then(setBlocks).catch(() => setBlocks(null));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const retired = result?.unit_status === "Retired";

  return (
    <>
      <PageHeader
        eyebrow="Công khai · không cần đăng nhập"
        title="Tra cứu tín chỉ theo số sê-ri"
        desc="Nhập mã dự án, năm giảm phát thải và một số sê-ri để biết tín chỉ đó đã được cấp chưa, đang do ví nào giữ, hay đã bị hủy cho ai. Một số sê-ri đã hủy không thể được dùng lại."
      />

      <form className="panel" onSubmit={search}>
        <div className="form-row" style={{ gridTemplateColumns: "minmax(0,2fr) 140px 160px auto" }}>
          <Field label="Mã dự án" required>
            <input placeholder="VD: VN-SOLAR-0007" value={q.project_id} onChange={(e) => setQ({ ...q, project_id: e.target.value })} required />
          </Field>
          <Field label="Vintage" required>
            <input type="number" placeholder="2025" value={q.vintage} onChange={(e) => setQ({ ...q, vintage: e.target.value })} required />
          </Field>
          <Field label="Số sê-ri" required>
            <input type="number" placeholder="150" value={q.serial} onChange={(e) => setQ({ ...q, serial: e.target.value })} required />
          </Field>
          <button disabled={busy}>
            {busy ? <span className="spin" /> : <Icon name="search" size={15} />}
            Tra cứu
          </button>
        </div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>
          Ví dụ:{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); setQ({ project_id: "VN-SOLAR-0007", vintage: "2025", serial: "150" }); }}>
            VN-SOLAR-0007 · 2025 · sê-ri 150
          </a>
        </p>
      </form>

      {error && (
        <div style={{ marginTop: 16 }}>
          <Notice tone="warn">{error}</Notice>
        </div>
      )}

      {result && asked && (
        <div className="panel result" style={{ marginTop: 16 }}>
          <div className={`verdict ${retired ? "tone-danger" : "tone-ok"}`}>
            <Icon name={retired ? "ban" : "ok"} size={30} />
            <div>
              <b>{retired ? "ĐÃ HỦY: tín chỉ này đã được dùng để bù trừ" : "CÒN HIỆU LỰC: tín chỉ chưa bị hủy"}</b>
              <span className="sub">
                Sê-ri {fmt(asked.serial)} của dự án {result.registry_project_id}, vintage {asked.vintage}
                {retired ? `, hủy ngày ${date(result.retirement_date)} cho ${result.retirement_beneficiary}.` : "."}
              </span>
            </div>
          </div>
          <div className="result-body">
            <dl className="kv-grid">
              <div>
                <dt>Dự án</dt>
                <dd>
                  <Link href={`/projects/${result.project_pk}`}>{result.registry_project_id}</Link>
                  <span className="cell-sub">{result.project_name}</span>
                </dd>
              </div>
              <div>
                <dt>Lô NFT</dt>
                <dd>#{result.token_id}</dd>
              </div>
              <div>
                <dt>Khối sê-ri chứa số này</dt>
                <dd className="mono">
                  {fmt(result.unit_block_start)}–{fmt(result.unit_block_end)} ({fmt(result.unit_count)} tCO₂e)
                </dd>
              </div>
              <div>
                <dt>Trạng thái</dt>
                <dd>
                  <Badge status={retired ? "Retired" : result.in_pool ? "Pool" : "Held"} />
                </dd>
              </div>
              {retired ? (
                <>
                  <div>
                    <dt>Người thụ hưởng</dt>
                    <dd className="strong">{result.retirement_beneficiary}</dd>
                  </div>
                  <div>
                    <dt>Chứng nhận hủy</dt>
                    <dd>
                      <Link href={`/certificates/${result.certificate_id}`} className="strong">
                        Xem chứng nhận hủy #{result.certificate_id}
                      </Link>
                    </dd>
                  </div>
                </>
              ) : (
                <div>
                  <dt>{result.in_pool ? "Đang khóa trong pool ERC-20" : "Ví đang giữ"}</dt>
                  <dd>
                    <Addr value={result.unit_owner} />
                  </dd>
                </div>
              )}
              <div>
                <dt>Giao dịch phát hành</dt>
                <dd>
                  <Hash value={result.issuance_tx} tx />
                </dd>
              </div>
            </dl>
            <LotRange blocks={blocks} serial={asked.serial} />
          </div>
        </div>
      )}
    </>
  );
}
