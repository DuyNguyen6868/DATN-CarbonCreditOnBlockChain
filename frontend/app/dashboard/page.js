"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, fmt, sum, PageHeader, Section, Stat, Empty, Field, Meter, Notice, Icon,
} from "@/components/ui";

/** So sánh tín chỉ đã hủy với phần phát thải vượt hạn ngạch theo từng năm (dữ liệu khai báo mô phỏng). */
export default function DashboardPage() {
  const { user } = useWallet();
  const d = useLoad(() => (user ? api("/dashboard/me") : Promise.resolve(null)), [user?.wallet_address]);
  const [f, setF] = useState({ year: new Date().getFullYear(), emissions_tco2e: "", allowance_tco2e: "" });
  const [msg, setMsg] = useState(null);

  if (!user) return <Empty title="Chưa kết nối ví">Bấm "Kết nối MetaMask" để xem dashboard bù trừ phát thải.</Empty>;

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    try {
      await api("/dashboard/emissions", { method: "PUT", body: f });
      setMsg({ ok: true, text: `Đã lưu số liệu năm ${f.year}` });
      d.reload();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
  }

  const years = d.data?.by_year || [];
  const missing = years.filter((y) => !y.compliant);
  const totalRetired = sum(years, "retired_tco2e");
  const totalGap = sum(years, "remaining_to_offset");

  return (
    <>
      <PageHeader
        eyebrow="Doanh nghiệp"
        title="Dashboard bù trừ phát thải"
        desc="Doanh nghiệp khai báo phát thải và hạn ngạch theo năm; hệ thống so sánh phần vượt hạn ngạch với số tín chỉ ví này đã hủy trong năm đó."
      />
      <Status {...d} />
      {d.data && (
        <>
          <div className="stats">
            <Stat label="Đang giữ dưới dạng lô NFT" value={fmt(d.data.held_tco2e)} unit="tCO₂e" tone="ok" hint={`${fmt(d.data.held_units?.length)} lô có thể hủy để bù trừ`} />
            <Stat label="Đã hủy (mọi năm)" value={fmt(totalRetired)} unit="tCO₂e" tone="info" />
            <Stat label="Còn phải bù trừ" value={fmt(totalGap)} unit="tCO₂e" tone={totalGap ? "danger" : "ok"} hint={totalGap ? `${missing.length} năm chưa bù đủ` : "Mọi năm đã bù đủ"} />
            <Stat label="Số năm đã khai báo" value={fmt(years.length)} unit="năm" />
          </div>

          {totalGap > 0 && (
            <div style={{ marginTop: 14 }}>
              <Notice tone="warn">
                Còn thiếu {fmt(totalGap)} tCO₂e ({missing.map((y) => y.year).join(", ")}). Vào <Link href="/wallet">Ví tín chỉ</Link> để
                hủy thêm tín chỉ.
              </Notice>
            </div>
          )}

          <Section title="Theo năm" count={years.length} desc="Vượt hạn ngạch = phát thải − hạn ngạch (không âm). Đã bù đủ khi số đã hủy trong năm ≥ phần vượt.">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Năm</th>
                    <th className="num">Phát thải</th>
                    <th className="num">Hạn ngạch</th>
                    <th className="num">Vượt hạn ngạch</th>
                    <th className="num">Đã hủy (bù trừ)</th>
                    <th className="num">Còn thiếu</th>
                    <th style={{ width: 230 }}>Mức bù trừ</th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((y) => {
                    const pct = y.excess_tco2e > 0 ? Math.min(100, Math.round((y.retired_tco2e / y.excess_tco2e) * 100)) : 100;
                    return (
                      <tr key={y.year}>
                        <td className="strong">{y.year}</td>
                        <td className="num">{fmt(y.emissions_tco2e)}</td>
                        <td className="num">{fmt(y.allowance_tco2e)}</td>
                        <td className="num">{fmt(y.excess_tco2e)}</td>
                        <td className="num">{fmt(y.retired_tco2e)}</td>
                        <td className={`num ${y.remaining_to_offset ? "error strong" : ""}`}>{fmt(y.remaining_to_offset)}</td>
                        <td>
                          <div className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
                            <div style={{ flex: 1 }}>
                              <Meter value={pct} max={100} tone={y.compliant ? undefined : "warn"} />
                            </div>
                            <span className={`small strong nowrap ${y.compliant ? "ok" : "error"}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <Icon name={y.compliant ? "check" : "alert"} size={13} />
                              {y.compliant ? "Đã bù đủ" : `Chưa đủ (${pct}%)`}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!years.length && (
                    <tr>
                      <td colSpan={7} className="empty">
                        Chưa có số liệu. Khai báo phát thải ở biểu mẫu bên dưới.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Section>
        </>
      )}

      <Section title="Khai báo phát thải và hạn ngạch" desc="Khai báo lại cùng một năm sẽ ghi đè số liệu cũ. Số liệu này là dữ liệu mô phỏng, không ghi lên blockchain.">
        <form className="panel" onSubmit={save}>
          <div className="form-row" style={{ gridTemplateColumns: "120px 1fr 1fr auto" }}>
            <Field label="Năm" required>
              <input type="number" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} required />
            </Field>
            <Field label="Phát thải (tCO₂e)" required>
              <input type="number" min="0" value={f.emissions_tco2e} onChange={(e) => setF({ ...f, emissions_tco2e: e.target.value })} required />
            </Field>
            <Field label="Hạn ngạch được phân bổ (tCO₂e)">
              <input type="number" min="0" value={f.allowance_tco2e} onChange={(e) => setF({ ...f, allowance_tco2e: e.target.value })} />
            </Field>
            <button>Lưu</button>
          </div>
          {msg && (
            <div style={{ marginTop: 12 }}>
              <Notice tone={msg.ok ? "ok" : "danger"}>{msg.text}</Notice>
            </div>
          )}
        </form>
      </Section>
    </>
  );
}
