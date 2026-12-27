"use client";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { fmt, date, PageHeader, Field, Notice, Badge, Addr, Hash, Icon, Empty } from "@/components/ui";
import SerialStrip from "@/components/SerialStrip";

/** Tra cứu công khai: một số sê-ri đã được cấp chưa, đang do ai giữ hay đã hủy cho ai. */
function LookupContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState({ project_id: "", vintage: "", serial: "" });
  const [result, setResult] = useState(null);
  const [blocks, setBlocks] = useState(null);
  const [asked, setAsked] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const didAutoSearch = useRef(false);

  const runSearch = useCallback(async (params) => {
    setError("");
    setResult(null);
    setBlocks(null);
    setBusy(true);
    try {
      const r = await api(`/units/lookup?${new URLSearchParams(params)}`);
      setResult(r);
      setAsked({ ...params });
      api(`/units?token_id=${r.token_id}`)
        .then(setBlocks)
        .catch(() => setBlocks(null));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (didAutoSearch.current) return;
    const project_id = searchParams.get("project_id") || "";
    const vintage = searchParams.get("vintage") || "";
    const serial = searchParams.get("serial") || "";
    if (project_id && vintage && serial) {
      didAutoSearch.current = true;
      const next = { project_id, vintage, serial };
      setQ(next);
      runSearch(next);
    }
  }, [searchParams, runSearch]);

  function search(e) {
    e?.preventDefault();
    runSearch(q);
  }

  function fillExample(e) {
    e.preventDefault();
    const example = { project_id: "VN-SOLAR-0007", vintage: "2025", serial: "150" };
    setQ(example);
  }

  const retired = result?.unit_status === "Retired";

  return (
    <>
      <PageHeader
        eyebrow="Công khai · không cần đăng nhập"
        title="Tra cứu tín chỉ theo số sê-ri"
        desc="Nhập mã dự án, năm giảm phát thải và một số sê-ri để kiểm tra ngay tín chỉ còn hiệu lực hay đã bị hủy. Một số sê-ri đã hủy không thể được dùng lại."
      />

      <form className="panel" onSubmit={search}>
        <div className="form-row form-row-lookup">
          <Field label="Mã dự án" required>
            <input
              placeholder="VD: VN-SOLAR-0007"
              value={q.project_id}
              onChange={(e) => setQ({ ...q, project_id: e.target.value })}
              required
            />
          </Field>
          <Field label="Vintage" required>
            <input
              type="number"
              placeholder="2025"
              value={q.vintage}
              onChange={(e) => setQ({ ...q, vintage: e.target.value })}
              required
            />
          </Field>
          <Field label="Số sê-ri" required>
            <input
              type="number"
              placeholder="150"
              value={q.serial}
              onChange={(e) => setQ({ ...q, serial: e.target.value })}
              required
            />
          </Field>
          <div className="form-row-submit">
            <button type="submit" disabled={busy}>
              {busy ? <span className="spin" /> : <Icon name="search" size={15} />}
              Tra cứu
            </button>
          </div>
        </div>
        <p className="xs muted mt-3 m-0">
          Ví dụ:{" "}
          <a href="#vi-du" onClick={fillExample}>
            VN-SOLAR-0007 · 2025 · sê-ri 150
          </a>
        </p>
      </form>

      {busy && (
        <div className="loading mt-4" role="status" aria-live="polite">
          <span className="spin" /> Đang tra cứu số sê-ri…
        </div>
      )}

      {error && (
        <div className="mt-4">
          <Notice tone="warn">{error}</Notice>
        </div>
      )}

      {!busy && !error && !result && (
        <div className="mt-4">
          <Empty title="Chưa có kết quả tra cứu">
            Nhập mã dự án, năm giảm phát thải (vintage) và số sê-ri ở biểu mẫu trên, hoặc bấm liên kết ví dụ để thử ngay.
          </Empty>
        </div>
      )}

      {result && asked && (
        <article className="panel result mt-4" aria-live="polite">
          <div className={`verdict ${retired ? "tone-danger" : "tone-ok"}`}>
            <Icon name={retired ? "ban" : "ok"} size={32} />
            <div>
              <b>{retired ? "ĐÃ HỦY: tín chỉ này đã được dùng để bù trừ" : "CÒN HIỆU LỰC: tín chỉ chưa bị hủy"}</b>
              <span className="sub">
                Sê-ri <span className="mono strong">{fmt(asked.serial)}</span> · dự án{" "}
                <span className="mono strong">{result.registry_project_id}</span> · vintage {asked.vintage}
                {retired ? ` · hủy ngày ${date(result.retirement_date)} cho ${result.retirement_beneficiary}.` : "."}
              </span>
            </div>
          </div>

          <div className="result-body stack-lg">
            <SerialStrip
              blocks={blocks}
              serial={asked.serial}
              title={`Vị trí sê-ri ${fmt(asked.serial)} trên dải sê-ri lô #${result.token_id}`}
            />

            <hr className="divider m-0" />

            <dl className="kv-grid">
              <div>
                <dt>Dự án</dt>
                <dd>
                  <Link href={`/projects/${result.project_pk}`} className="mono strong">
                    {result.registry_project_id}
                  </Link>
                  <span className="cell-sub">{result.project_name}</span>
                </dd>
              </div>
              <div>
                <dt>Lô NFT</dt>
                <dd className="tabular">#{result.token_id}</dd>
              </div>
              <div>
                <dt>Khối sê-ri chứa số này</dt>
                <dd className="mono tabular">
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
          </div>
        </article>
      )}
    </>
  );
}

export default function LookupPage() {
  return (
    <Suspense
      fallback={
        <div className="loading" role="status" aria-live="polite">
          <span className="spin" /> Đang tải dữ liệu…
        </div>
      }
    >
      <LookupContent />
    </Suspense>
  );
}
