"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useLoad, fmt, Stat, Badge, Meter, Notice, Field, Icon, ROLE_LABEL } from "@/components/ui";
import { useWallet } from "@/components/WalletProvider";
import RoleGuide, { FlowSteps } from "@/components/RoleGuide";
import HeroBackdrop from "@/components/HeroBackdrop";
import { POLICY_LINKS } from "@/components/siteInfo";

// Trang làm việc chính của từng vai trò, để nhắc người dùng vừa đăng nhập nên vào đâu.
const ROLE_HOME = {
  ADMIN: ["/admin", "Quản trị", "phát hành các yêu cầu đã được VVB duyệt và phân quyền tài khoản"],
  VERIFIER: ["/verifier", "Thẩm định", "xem và phê duyệt các yêu cầu cấp tín chỉ"],
  PROJECT_OWNER: ["/owner", "Dự án của tôi", "đăng ký dự án và gửi yêu cầu cấp tín chỉ"],
  BUYER: ["/wallet", "Ví tín chỉ", "nhận, chuyển token PCC và hủy tín chỉ để bù trừ phát thải"],
};

const POLICY_ICONS = {
  issuance: "shield",
  retirement: "fileText",
  privacy: "book",
  terms: "scale",
};

export default function Home() {
  const router = useRouter();
  const { user, ready } = useWallet();
  const stats = useLoad(() => api("/stats"));
  const projects = useLoad(() => api("/projects"));
  const [q, setQ] = useState("");
  const [lookup, setLookup] = useState({ project_id: "", vintage: "", serial: "" });

  const s = stats.data;
  const list = (projects.data || []).filter((p) =>
    `${p.project_id} ${p.project_name} ${p.program || ""}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const home = user && ROLE_HOME[user.role];

  function submitLookup(e) {
    e.preventDefault();
    const qs = new URLSearchParams(lookup).toString();
    router.push(`/lookup?${qs}`);
  }

  return (
    <div className="home-page">
      {/* Đầu trang phủ ngang toàn màn hình với video nền thiên nhiên */}
      <section className="hero-banner">
        <HeroBackdrop />
        <div className="hero-banner-inner">
          <div className="hero-copy">
            <div className="hero-banner-eyebrow">Công khai · sổ đăng ký tín chỉ các-bon</div>
            <h1>Hệ thống quản lý tín chỉ các-bon</h1>
            <p className="hero-banner-desc">
              Mỗi lô tín chỉ là một NFT ERC-721 mang dãy sê-ri duy nhất; một số sê-ri chỉ được dùng một lần và ai cũng
              tự kiểm tra được trạng thái phát hành, lưu hành hoặc đã hủy trên blockchain.
            </p>
            <div className="hero-actions">
              <Link href="/lookup" className="button hero-btn-primary">
                <Icon name="search" size={16} />
                Tra cứu sê-ri
              </Link>
              <a href="#du-an" className="button hero-btn-outline">
                Xem danh sách dự án
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Biểu mẫu tra cứu nhanh nằm đè lên mép dưới của video */}
      <div className="hero-lookup-wrap">
        <div className="container">
          <form className="quick-lookup-card" onSubmit={submitLookup} aria-label="Tra cứu nhanh theo số sê-ri">
            <div className="quick-lookup-head">
              <span className="quick-lookup-title">Tra cứu nhanh một số sê-ri</span>
              <span className="small muted">
                Ví dụ:{" "}
                <Link href="/lookup?project_id=VN-SOLAR-0007&vintage=2025&serial=150">
                  VN-SOLAR-0007 · 2025 · sê-ri 150
                </Link>
              </span>
            </div>
            <div className="form-row form-row-lookup">
              <Field label="Mã dự án" required>
                <input
                  placeholder="VD: VN-SOLAR-0007"
                  value={lookup.project_id}
                  onChange={(e) => setLookup({ ...lookup, project_id: e.target.value })}
                  required
                />
              </Field>
              <Field label="Vintage" required>
                <input
                  type="number"
                  placeholder="2025"
                  value={lookup.vintage}
                  onChange={(e) => setLookup({ ...lookup, vintage: e.target.value })}
                  required
                />
              </Field>
              <Field label="Số sê-ri" required>
                <input
                  type="number"
                  placeholder="150"
                  value={lookup.serial}
                  onChange={(e) => setLookup({ ...lookup, serial: e.target.value })}
                  required
                />
              </Field>
              <div className="form-row-submit">
                <button type="submit">
                  <Icon name="search" size={16} />
                  Tra cứu
                </button>
              </div>
            </div>
          </form>

          {home && (
            <div className="mt-4">
              <Notice tone="ok">
                Bạn đang đăng nhập với vai trò <b>{ROLE_LABEL[user.role]}</b>. Vào trang{" "}
                <Link href={home[0]}>{home[1]}</Link> để {home[2]}.
              </Notice>
            </div>
          )}
        </div>
      </div>

      {/* Khối 1: Bốn số liệu tổng từ API */}
      <section className="home-band band-surface" aria-label="Số liệu tổng quan">
        <div className="container">
          {stats.loading && (
            <div className="stats home-stats" aria-busy="true" aria-label="Đang tải số liệu">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="stat">
                  <div className="skeleton skeleton-line sm" />
                  <div className="skeleton skeleton-num" />
                  <div className="skeleton skeleton-line" />
                </div>
              ))}
            </div>
          )}
          {stats.error && (
            <Notice tone="danger">
              <div className="retry-row">
                <span>{stats.error}</span>
                <button type="button" className="ghost sm" onClick={stats.reload}>
                  <Icon name="refresh" size={14} />
                  Thử lại
                </button>
              </div>
            </Notice>
          )}
          {s && (
            <div className="stats home-stats">
              <Stat label="Dự án đã đăng ký" value={fmt(s.projects)} hint="Theo mô hình dữ liệu CAD Trust" />
              <Stat
                label="Lô tín chỉ đã phát hành"
                value={fmt(s.batches)}
                unit="lô NFT"
                hint="Mỗi lô là một token ERC-721"
                tone="info"
              />
              <Stat
                label="Tổng tín chỉ đã phát hành"
                value={fmt(s.issued_tco2e)}
                unit="tCO₂e"
                hint="1 tín chỉ = 1 tấn CO₂ tương đương"
                tone="ok"
              />
              <Stat
                label="Đã hủy để bù trừ"
                value={fmt(s.retired_tco2e)}
                unit="tCO₂e"
                hint={`Còn lưu hành ${fmt(s.issued_tco2e - s.retired_tco2e)} tCO₂e`}
                tone="danger"
              />
            </div>
          )}
        </div>
      </section>

      {/* Khối 2: Vòng đời sáu bước */}
      <section className="home-band band-muted">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Vòng đời của một tín chỉ</h2>
              <p className="desc">
                Sáu bước từ khi đăng ký dự án tới khi tín chỉ bị hủy; ba bước đầu lưu ở CSDL, ba bước cuối ghi trên
                blockchain.
              </p>
            </div>
          </div>
          <FlowSteps />
        </div>
      </section>

      {/* Khối 3: Hướng dẫn theo vai trò */}
      {ready && !user && (
        <section className="home-band band-surface">
          <div className="container">
            <RoleGuide />
          </div>
        </section>
      )}

      {/* Khối 4: Danh sách dự án (gắn id="du-an") */}
      <section className={`home-band ${ready && !user ? "band-muted" : "band-surface"}`} id="du-an">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>
                Danh sách dự án
                {projects.data?.length !== undefined && <span className="count">{projects.data.length}</span>}
              </h2>
              <p className="desc">Bấm mã dự án để xem hồ sơ thẩm định, các lô tín chỉ và dải sê-ri.</p>
            </div>
            <input
              className="filter-input"
              placeholder="Lọc theo mã, tên, chương trình…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Lọc dự án"
            />
          </div>

          {projects.loading && (
            <div className="table-wrap" aria-busy="true">
              <div className="table-skeleton">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton skeleton-row" />
                ))}
              </div>
            </div>
          )}
          {projects.error && (
            <Notice tone="danger">
              <div className="retry-row">
                <span>{projects.error}</span>
                <button type="button" className="ghost sm" onClick={projects.reload}>
                  <Icon name="refresh" size={14} />
                  Thử lại
                </button>
              </div>
            </Notice>
          )}
          {projects.data && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã dự án</th>
                    <th className="col-text">Tên dự án</th>
                    <th>Chương trình</th>
                    <th>Trạng thái</th>
                    <th className="num">Đã phát hành</th>
                    <th className="num">Đã hủy</th>
                    <th className="col-ratio">Tỷ lệ đã hủy</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((p) => {
                    const pct = Number(p.issued) ? Math.round((p.retired / p.issued) * 100) : 0;
                    return (
                      <tr key={p.id}>
                        <td className="nowrap">
                          <Link href={`/projects/${p.id}`} className="strong mono">
                            {p.project_id}
                          </Link>
                        </td>
                        <td>{p.project_name}</td>
                        <td>{p.program || "—"}</td>
                        <td>
                          <Badge status={p.project_status} />
                        </td>
                        <td className="num">{fmt(p.issued)}</td>
                        <td className="num">{fmt(p.retired)}</td>
                        <td>
                          <div className="row-nowrap">
                            <div className="w-fill">
                              <Meter value={Number(p.retired)} max={Number(p.issued)} tone="danger" />
                            </div>
                            <span className="small muted num ratio-pct">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!list.length && (
                    <tr>
                      <td colSpan={7} className="empty">
                        {projects.data.length ? "Không có dự án khớp bộ lọc." : "Chưa có dự án nào được đăng ký."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Khối 5: Dải dẫn tới bốn trang chính sách */}
      <section className={`home-band ${ready && !user ? "band-surface" : "band-muted"}`}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Chính sách và nguyên tắc vận hành</h2>
              <p className="desc">
                Quy định về phát hành, hủy vĩnh viễn tín chỉ, quyền riêng tư dữ liệu và phạm vi sử dụng thử nghiệm của
                hệ thống.
              </p>
            </div>
          </div>
          <div className="policy-strip">
            {POLICY_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="policy-card">
                <span className="policy-card-icon" aria-hidden="true">
                  <Icon name={POLICY_ICONS[item.slug] || "fileText"} size={20} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <span className="policy-card-more">
                  Xem chi tiết <Icon name="arrowRight" size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
