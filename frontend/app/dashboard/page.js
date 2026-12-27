"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, fmt, sum, PageHeader, Section, Stat, Empty, Field, Notice, Icon,
} from "@/components/ui";

/** So sánh tín chỉ đã hủy với phần phát thải vượt hạn ngạch theo từng năm (dữ liệu khai báo mô phỏng). */
export default function DashboardPage() {
  const { user, ready } = useWallet();
  const d = useLoad(() => (user ? api("/dashboard/me") : Promise.resolve(null)), [user?.wallet_address]);
  const [f, setF] = useState({ year: new Date().getFullYear(), emissions_tco2e: "", allowance_tco2e: "" });
  const [msg, setMsg] = useState(null);

  if (!ready) return <Status loading />;
  if (!user) return <Empty title="Chưa kết nối ví">Bấm &ldquo;Kết nối MetaMask&rdquo; để xem dashboard bù trừ phát thải.</Empty>;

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
      <Status {...d} onRetry={d.reload} />
      {d.data && (
        <>
          <div className="stats">
            <Stat
              label="Đang giữ dưới dạng lô NFT"
              value={fmt(d.data.held_tco2e)}
              unit="tCO₂e"
              tone="ok"
              hint={`${fmt(d.data.held_units?.length)} lô có thể hủy để bù trừ`}
            />
            <Stat label="Đã hủy (mọi năm)" value={fmt(totalRetired)} unit="tCO₂e" tone="danger" />
            <Stat
              label="Còn phải bù trừ"
              value={fmt(totalGap)}
              unit="tCO₂e"
              tone={totalGap ? "warn" : "ok"}
              hint={totalGap ? `${missing.length} năm chưa bù đủ` : "Mọi năm đã bù đủ"}
            />
            <Stat label="Số năm đã khai báo" value={fmt(years.length)} unit="năm" />
          </div>

          {totalGap > 0 && (
            <div className="mt-3">
              <Notice tone="warn">
                Còn thiếu {fmt(totalGap)} tCO₂e ({missing.map((y) => y.year).join(", ")}). Vào{" "}
                <Link href="/wallet">Ví tín chỉ</Link> để hủy thêm tín chỉ.
              </Notice>
            </div>
          )}

          <Section
            title="Theo năm"
            count={years.length}
            desc="Vượt hạn ngạch = phát thải − hạn ngạch (không âm). Thanh màu: xanh lá là phần đã bù, đỏ có sọc là phần còn thiếu."
          >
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
                    <th className="col-ratio-lg">Mức bù trừ</th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((y) => {
                    const excess = Number(y.excess_tco2e || 0);
                    const retired = Number(y.retired_tco2e || 0);
                    const gap = Number(y.remaining_to_offset || 0);
                    const retiredPct = excess > 0 ? Math.min(100, Math.round((retired / excess) * 100)) : 100;
                    const gapPct = excess > 0 ? Math.max(0, 100 - retiredPct) : 0;
                    return (
                      <tr key={y.year}>
                        <td className="strong tabular">{y.year}</td>
                        <td className="num">{fmt(y.emissions_tco2e)}</td>
                        <td className="num">{fmt(y.allowance_tco2e)}</td>
                        <td className="num strong">{fmt(excess)}</td>
                        <td className="num ok">{fmt(retired)}</td>
                        <td className={`num ${gap ? "error strong" : "muted"}`}>{fmt(gap)}</td>
                        <td>
                          <div
                            className="offset-bar"
                            role="img"
                            aria-label={`Đã bù ${retiredPct}%, còn thiếu ${gapPct}%`}
                          >
                            <span className="offset-retired" style={{ width: `${retiredPct}%` }} />
                            {gapPct > 0 && <span className="offset-gap" style={{ width: `${gapPct}%` }} />}
                          </div>
                          <div className="offset-meta">
                            <span className="muted tabular">
                              Vượt {fmt(excess)} · Bù {fmt(retired)}
                            </span>
                            <span className={`offset-status ${y.compliant ? "ok" : "error"}`}>
                              <Icon name={y.compliant ? "check" : "alert"} size={12} />
                              {y.compliant ? "Đã bù đủ" : `Thiếu ${fmt(gap)}`}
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

      <Section
        title="Khai báo phát thải và hạn ngạch"
        desc="Khai báo lại cùng một năm sẽ ghi đè số liệu cũ. Số liệu này là dữ liệu mô phỏng, không ghi lên blockchain."
      >
        <form className="panel" onSubmit={save}>
          <div className="form-row form-row-emissions">
            <Field label="Năm" required>
              <input
                type="number"
                value={f.year}
                onChange={(e) => setF({ ...f, year: e.target.value })}
                required
              />
            </Field>
            <Field label="Phát thải (tCO₂e)" required>
              <input
                type="number"
                min="0"
                value={f.emissions_tco2e}
                onChange={(e) => setF({ ...f, emissions_tco2e: e.target.value })}
                required
              />
            </Field>
            <Field label="Hạn ngạch được phân bổ (tCO₂e)">
              <input
                type="number"
                min="0"
                value={f.allowance_tco2e}
                onChange={(e) => setF({ ...f, allowance_tco2e: e.target.value })}
              />
            </Field>
            <div className="form-row-submit">
              <button type="submit">Lưu</button>
            </div>
          </div>
          {msg && (
            <div className="mt-3">
              <Notice tone={msg.ok ? "ok" : "danger"}>{msg.text}</Notice>
            </div>
          )}
        </form>
      </Section>
    </>
  );
}
