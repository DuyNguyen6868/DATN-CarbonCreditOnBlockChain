"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useLoad, Status, fmt, PageHeader, Section, Stat, Badge, Meter, Notice, ROLE_LABEL } from "@/components/ui";
import { useWallet } from "@/components/WalletProvider";
import RoleGuide, { FlowSteps } from "@/components/RoleGuide";

// Trang làm việc chính của từng vai trò, để nhắc người dùng vừa đăng nhập nên vào đâu.
const ROLE_HOME = {
  ADMIN: ["/admin", "Quản trị", "phát hành các yêu cầu đã được VVB duyệt và phân quyền tài khoản"],
  VERIFIER: ["/verifier", "Thẩm định", "xem và phê duyệt các yêu cầu cấp tín chỉ"],
  PROJECT_OWNER: ["/owner", "Dự án của tôi", "đăng ký dự án và gửi yêu cầu cấp tín chỉ"],
  BUYER: ["/wallet", "Ví tín chỉ", "nhận, chuyển token PCC và hủy tín chỉ để bù trừ phát thải"],
};

export default function Home() {
  const { user, ready } = useWallet();
  const stats = useLoad(() => api("/stats"));
  const projects = useLoad(() => api("/projects"));
  const [q, setQ] = useState("");

  const s = stats.data;
  const list = (projects.data || []).filter((p) =>
    `${p.project_id} ${p.project_name} ${p.program || ""}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const home = user && ROLE_HOME[user.role];

  return (
    <>
      <PageHeader
        eyebrow="Công khai"
        title="Hệ thống quản lý tín chỉ các-bon"
        desc="Mỗi lô tín chỉ là một NFT trên blockchain với dãy sê-ri riêng; mọi lần phát hành, chuyển và hủy đều kiểm chứng được. Trang này liệt kê các dự án và tổng số tín chỉ trên toàn hệ thống."
        actions={
          <Link href="/lookup" className="button ghost">
            Tra cứu số sê-ri
          </Link>
        }
      />

      {home && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="ok">
            Bạn đang đăng nhập với vai trò <b>{ROLE_LABEL[user.role]}</b>. Vào trang{" "}
            <Link href={home[0]}>{home[1]}</Link> để {home[2]}.
          </Notice>
        </div>
      )}

      <Status {...stats} />
      {s && (
        <div className="stats">
          <Stat label="Dự án đã đăng ký" value={fmt(s.projects)} hint="Theo mô hình dữ liệu CAD Trust" />
          <Stat label="Lô tín chỉ đã phát hành" value={fmt(s.batches)} unit="lô NFT" hint="Mỗi lô là một token ERC-721" tone="info" />
          <Stat label="Tổng tín chỉ đã phát hành" value={fmt(s.issued_tco2e)} unit="tCO₂e" hint="1 tín chỉ = 1 tấn CO₂ tương đương" tone="ok" />
          <Stat
            label="Đã hủy để bù trừ"
            value={fmt(s.retired_tco2e)}
            unit="tCO₂e"
            hint={`Còn lưu hành ${fmt(s.issued_tco2e - s.retired_tco2e)} tCO₂e`}
            tone="danger"
          />
        </div>
      )}

      <Section title="Vòng đời của một tín chỉ" desc="Sáu bước từ khi đăng ký dự án tới khi tín chỉ bị hủy; ba bước cuối được ghi trên blockchain.">
        <FlowSteps />
      </Section>

      {ready && !user && <RoleGuide />}

      <Section
        title="Danh sách dự án"
        count={projects.data?.length}
        desc="Bấm mã dự án để xem hồ sơ thẩm định, các lô tín chỉ và trạng thái từng khối sê-ri."
        actions={
          <input
            placeholder="Lọc theo mã, tên, chương trình…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ width: 280 }}
            aria-label="Lọc dự án"
          />
        }
      >
        <Status {...projects} />
        {projects.data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã dự án</th>
                  <th>Tên dự án</th>
                  <th>Chương trình</th>
                  <th>Trạng thái</th>
                  <th className="num">Đã phát hành</th>
                  <th className="num">Đã hủy</th>
                  <th style={{ width: 150 }}>Tỷ lệ đã hủy</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="nowrap">
                      <Link href={`/projects/${p.id}`} className="strong">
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
                      <div className="row" style={{ flexWrap: "nowrap" }}>
                        <div style={{ flex: 1 }}>
                          <Meter value={Number(p.retired)} max={Number(p.issued)} tone="danger" />
                        </div>
                        <span className="small muted num" style={{ width: 36 }}>
                          {Number(p.issued) ? Math.round((p.retired / p.issued) * 100) : 0}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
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
      </Section>
    </>
  );
}
